/**
 * SignalVault - User Service
 */

import { Prisma } from '@prisma/client';
import { prisma } from '../config/database.js';
import { ApiError } from '../middleware/error.middleware.js';
import { PaginationMeta, Role } from '../types/index.js';
import { logger } from '../utils/logger.js';

/**
 * Get all users (admin only)
 */
export async function getAllUsers(query: {
  page?: number;
  limit?: number;
  search?: string;
  role?: Role;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const {
    page = 1,
    limit = 10,
    search,
    role,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = query;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: Prisma.UserWhereInput = {};

  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { username: { contains: search, mode: 'insensitive' } },
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (role) {
    where.role = role;
  }

  // Execute queries
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        _count: {
          select: { signals: true },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);
  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
  };

  // Format response
  const formattedUsers = users.map((user) => ({
    ...user,
    signalCount: user._count.signals,
    _count: undefined,
  }));

  return { users: formattedUsers, meta };
}

/**
 * Get user by ID
 */
export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: { signals: true },
      },
    },
  });

  if (!user) {
    throw new ApiError('User not found', 404);
  }

  return {
    ...user,
    signalCount: user._count.signals,
    _count: undefined,
  };
}

/**
 * Update user profile
 */
export async function updateUser(
  id: string,
  data: { firstName?: string; lastName?: string },
  currentUserId: string,
  isAdmin = false
) {
  // Check authorization
  if (!isAdmin && id !== currentUserId) {
    throw new ApiError('Not authorized to update this user', 403);
  }

  // Update user
  const user = await prisma.user.update({
    where: { id },
    data: {
      ...(data.firstName !== undefined && { firstName: data.firstName }),
      ...(data.lastName !== undefined && { lastName: data.lastName }),
    },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Log audit
  await logAudit(currentUserId, 'USER_UPDATED', 'User', id);

  logger.info(`User updated: ${id} by ${currentUserId}`);

  return user;
}

/**
 * Update user role (admin only)
 */
export async function updateUserRole(
  id: string,
  role: Role,
  adminId: string
) {
  // Prevent admin from demoting themselves
  if (id === adminId && role !== 'ADMIN') {
    throw new ApiError('Cannot demote yourself', 400);
  }

  // Update role
  const user = await prisma.user.update({
    where: { id },
    data: { role },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  // Log audit
  await logAudit(adminId, 'USER_ROLE_CHANGED', 'User', id, { newRole: role });

  logger.info(`User role changed: ${id} to ${role} by ${adminId}`);

  return user;
}

/**
 * Toggle user active status (admin only)
 */
export async function toggleUserStatus(
  id: string,
  isActive: boolean,
  adminId: string
) {
  // Prevent admin from deactivating themselves
  if (id === adminId && !isActive) {
    throw new ApiError('Cannot deactivate yourself', 400);
  }

  // Update status
  const user = await prisma.user.update({
    where: { id },
    data: { isActive },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  // Log audit
  await logAudit(adminId, isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED', 'User', id);

  logger.info(`User ${isActive ? 'activated' : 'deactivated'}: ${id} by ${adminId}`);

  return user;
}

/**
 * Delete user (admin only)
 */
export async function deleteUser(id: string, adminId: string) {
  // Prevent admin from deleting themselves
  if (id === adminId) {
    throw new ApiError('Cannot delete yourself', 400);
  }

  // Verify user exists
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new ApiError('User not found', 404);
  }

  // Delete user (cascades to signals and sessions)
  await prisma.user.delete({ where: { id } });

  // Log audit
  await logAudit(adminId, 'USER_DELETED', 'User', id, { email: user.email });

  logger.info(`User deleted: ${id} by ${adminId}`);
}

/**
 * Get admin dashboard statistics
 */
export async function getAdminStats() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    activeUsers,
    newUsersThisMonth,
    totalSignals,
    activeSignals,
    signalsByType,
    recentActivity,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({
      where: { createdAt: { gte: thirtyDaysAgo } },
    }),
    prisma.signal.count(),
    prisma.signal.count({ where: { status: 'ACTIVE' } }),
    prisma.signal.groupBy({
      by: ['signalType'],
      _count: true,
    }),
    prisma.auditLog.groupBy({
      by: ['action'],
      where: { createdAt: { gte: thirtyDaysAgo } },
      _count: true,
      orderBy: { _count: { action: 'desc' } },
      take: 5,
    }),
  ]);

  return {
    users: {
      total: totalUsers,
      active: activeUsers,
      inactive: totalUsers - activeUsers,
      newThisMonth: newUsersThisMonth,
    },
    signals: {
      total: totalSignals,
      active: activeSignals,
      byType: signalsByType.reduce(
        (acc, { signalType, _count }) => ({ ...acc, [signalType]: _count }),
        {} as Record<string, number>
      ),
    },
    recentActivity: recentActivity.map(({ action, _count }) => ({
      action,
      count: _count,
    })),
  };
}

/**
 * Helper to log audit actions
 */
async function logAudit(
  userId: string,
  action: string,
  entityType?: string,
  entityId?: string,
  metadata?: Record<string, unknown>
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined,
      },
    });
  } catch (error) {
    logger.error('Failed to create audit log:', error);
  }
}
