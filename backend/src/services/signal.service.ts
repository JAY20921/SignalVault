import { Prisma } from '@prisma/client';
import prisma from '../utils/prisma.js';
import { NotFoundError, ForbiddenError } from '../utils/errors.js';
import { CreateSignalInput, UpdateSignalInput, ListSignalsQuery } from '../validators/signal.validator.js';
import { PaginationMeta, SignalStatus } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { createAuditLog } from './audit.service.js';

/**
 * Create a new signal
 */
export async function createSignal(data: CreateSignalInput, authorId: string) {
  const signal = await prisma.signal.create({
    data: {
      title: data.title,
      description: data.description,
      asset: data.asset,
      signalType: data.signalType,
      entryPrice: data.entryPrice,
      targetPrice: data.targetPrice,
      stopLoss: data.stopLoss,
      confidence: data.confidence,
      riskLevel: data.riskLevel,
      reasoning: data.reasoning,
      tags: data.tags?.join(',') || null, // Convert array to comma-separated string
      isPublic: data.isPublic,
      expiresAt: data.expiresAt,
      authorId,
    },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  await createAuditLog({
    userId: authorId,
    action: 'SIGNAL_CREATED',
    entityType: 'Signal',
    entityId: signal.id,
  });

  logger.info(`Signal created: ${signal.id} by ${authorId}`);

  return signal;
}

/**
 * Get signals with filtering and pagination
 */
export async function getSignals(
  query: ListSignalsQuery,
  currentUserId?: string,
  isAdmin = false
) {
  const {
    page = 1,
    limit = 10,
    asset,
    signalType,
    riskLevel,
    status,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    search,
    isPublic,
  } = query;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: Prisma.SignalWhereInput = {};

  // Visibility rules
  if (!isAdmin) {
    if (currentUserId) {
      // Logged in user: show public signals OR own signals
      where.OR = [
        { isPublic: true },
        { authorId: currentUserId },
      ];
    } else {
      // Not logged in: only public
      where.isPublic = true;
    }
  }

  // Apply isPublic filter if explicitly set (admin only)
  if (typeof isPublic === 'boolean' && isAdmin) {
    where.isPublic = isPublic;
  }

  // Apply other filters
  if (asset) {
    where.asset = { contains: asset, mode: 'insensitive' };
  }
  if (signalType) {
    where.signalType = signalType;
  }
  if (riskLevel) {
    where.riskLevel = riskLevel;
  }
  if (status) {
    where.status = status;
  }

  // Search in title, description, and asset
  if (search) {
    const searchCondition = {
      OR: [
        { title: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } },
        { asset: { contains: search, mode: 'insensitive' as const } },
      ],
    };

    if (where.OR) {
      where.AND = [{ OR: where.OR }, searchCondition];
      delete where.OR;
    } else {
      where.AND = [searchCondition];
    }
  }

  // Execute queries
  const [signals, total] = await Promise.all([
    prisma.signal.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    }),
    prisma.signal.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);
  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
  };

  return { signals, meta };
}

/**
 * Get a single signal by ID
 */
export async function getSignalById(
  id: string,
  currentUserId?: string,
  isAdmin = false
) {
  const signal = await prisma.signal.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  if (!signal) {
    throw new NotFoundError('Signal not found');
  }

  // Check visibility
  const isOwner = signal.authorId === currentUserId;
  if (!isAdmin && !isOwner && !signal.isPublic) {
    throw new NotFoundError('Signal not found');
  }

  // Increment view count (don't increment for owner)
  if (!isOwner) {
    await prisma.signal.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
  }

  return signal;
}

/**
 * Update a signal
 */
export async function updateSignal(
  id: string,
  data: UpdateSignalInput,
  currentUserId: string,
  isAdmin = false
) {
  // Find signal
  const existing = await prisma.signal.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError('Signal not found');
  }

  // Check ownership
  if (!isAdmin && existing.authorId !== currentUserId) {
    throw new ForbiddenError('Not authorized to update this signal');
  }

  // Update signal
  const signal = await prisma.signal.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.asset !== undefined && { asset: data.asset }),
      ...(data.signalType !== undefined && { signalType: data.signalType }),
      ...(data.entryPrice !== undefined && { entryPrice: data.entryPrice }),
      ...(data.targetPrice !== undefined && { targetPrice: data.targetPrice }),
      ...(data.stopLoss !== undefined && { stopLoss: data.stopLoss }),
      ...(data.confidence !== undefined && { confidence: data.confidence }),
      ...(data.riskLevel !== undefined && { riskLevel: data.riskLevel }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.reasoning !== undefined && { reasoning: data.reasoning }),
      ...(data.tags !== undefined && { tags: data.tags?.join(',') || null }),
      ...(data.isPublic !== undefined && { isPublic: data.isPublic }),
      ...(data.expiresAt !== undefined && { expiresAt: data.expiresAt }),
    },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  await createAuditLog({
    userId: currentUserId,
    action: 'SIGNAL_UPDATED',
    entityType: 'Signal',
    entityId: id,
  });

  logger.info(`Signal updated: ${id} by ${currentUserId}`);

  return signal;
}

/**
 * Delete a signal
 */
export async function deleteSignal(
  id: string,
  currentUserId: string,
  isAdmin = false
) {
  // Find signal
  const existing = await prisma.signal.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError('Signal not found');
  }

  // Check ownership
  if (!isAdmin && existing.authorId !== currentUserId) {
    throw new ForbiddenError('Not authorized to delete this signal');
  }

  // Delete signal
  await prisma.signal.delete({
    where: { id },
  });

  await createAuditLog({
    userId: currentUserId,
    action: 'SIGNAL_DELETED',
    entityType: 'Signal',
    entityId: id,
  });

  logger.info(`Signal deleted: ${id} by ${currentUserId}`);
}

/**
 * Get user's own signals
 */
export async function getMySignals(
  userId: string,
  query: ListSignalsQuery
) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    status,
    signalType,
    search,
  } = query;

  const skip = (page - 1) * limit;

  const where: Prisma.SignalWhereInput = {
    authorId: userId,
    ...(status && { status }),
    ...(signalType && { signalType }),
  };

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { asset: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [signals, total] = await Promise.all([
    prisma.signal.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    }),
    prisma.signal.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    signals,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
  };
}

/**
 * Get signal statistics for dashboard
 */
export async function getSignalStats(userId: string) {
  const [
    totalSignals,
    activeSignals,
    publicSignals,
    byType,
    byRisk,
    avgConfidence,
    totalViews,
  ] = await Promise.all([
    prisma.signal.count({ where: { authorId: userId } }),
    prisma.signal.count({
      where: { authorId: userId, status: 'ACTIVE' },
    }),
    prisma.signal.count({
      where: { authorId: userId, isPublic: true },
    }),
    prisma.signal.groupBy({
      by: ['signalType'],
      where: { authorId: userId },
      _count: true,
    }),
    prisma.signal.groupBy({
      by: ['riskLevel'],
      where: { authorId: userId },
      _count: true,
    }),
    prisma.signal.aggregate({
      where: { authorId: userId },
      _avg: { confidence: true },
    }),
    prisma.signal.aggregate({
      where: { authorId: userId },
      _sum: { viewCount: true },
    }),
  ]);

  return {
    totalSignals,
    activeSignals,
    archivedSignals: totalSignals - activeSignals,
    publicSignals,
    privateSignals: totalSignals - publicSignals,
    avgConfidence: Math.round(avgConfidence._avg.confidence || 0),
    totalViews: totalViews._sum.viewCount || 0,
    byType: byType.reduce(
      (acc, { signalType, _count }) => ({ ...acc, [signalType]: _count }),
      {} as Record<string, number>
    ),
    byRisk: byRisk.reduce(
      (acc, { riskLevel, _count }) => ({ ...acc, [riskLevel]: _count }),
      {} as Record<string, number>
    ),
  };
}

/**
 * Admin: Get all signals
 */
export async function getAllSignals(query: ListSignalsQuery) {
  return getSignals(query, undefined, true);
}

/**
 * Admin: Get platform statistics
 */
export async function getPlatformStats() {
  const [
    totalUsers,
    totalSignals,
    activeSignals,
    publicSignals,
    recentSignals,
    topAssets,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.signal.count(),
    prisma.signal.count({ where: { status: 'ACTIVE' } }),
    prisma.signal.count({ where: { isPublic: true } }),
    prisma.signal.count({
      where: {
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
    prisma.signal.groupBy({
      by: ['asset'],
      _count: true,
      orderBy: { _count: { asset: 'desc' } },
      take: 5,
    }),
  ]);

  return {
    totalUsers,
    totalSignals,
    activeSignals,
    publicSignals,
    recentSignals,
    topAssets: topAssets.map(({ asset, _count }) => ({ asset, count: _count })),
  };
}
