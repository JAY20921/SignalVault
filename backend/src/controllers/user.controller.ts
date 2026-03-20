/**
 * SignalVault - User Controller
 */

import { Response } from 'express';
import { AuthenticatedRequest } from '../types/index.js';
import * as userService from '../services/user.service.js';

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [USER, ADMIN]
 *     responses:
 *       200:
 *         description: Users retrieved
 *       403:
 *         description: Admin access required
 */
export async function getAllUsers(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const { users, meta } = await userService.getAllUsers(req.query as {
    page?: number;
    limit?: number;
    search?: string;
    role?: 'USER' | 'ADMIN';
  });

  res.status(200).json({
    success: true,
    message: 'Users retrieved',
    data: users,
    meta,
  });
}

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User retrieved
 *       404:
 *         description: User not found
 */
export async function getUserById(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const user = await userService.getUserById(req.params.id);

  res.status(200).json({
    success: true,
    message: 'User retrieved',
    data: user,
  });
}

/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Update user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated
 *       403:
 *         description: Not authorized
 */
export async function updateUser(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
    return;
  }

  const isAdmin = req.user.role === 'ADMIN';

  const user = await userService.updateUser(
    req.params.id,
    req.body,
    req.user.id,
    isAdmin
  );

  res.status(200).json({
    success: true,
    message: 'User updated',
    data: user,
  });
}

/**
 * @swagger
 * /users/{id}/role:
 *   patch:
 *     summary: Update user role (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [USER, ADMIN]
 *     responses:
 *       200:
 *         description: Role updated
 *       403:
 *         description: Admin access required
 */
export async function updateUserRole(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
    return;
  }

  const user = await userService.updateUserRole(
    req.params.id,
    req.body.role,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: 'User role updated',
    data: user,
  });
}

/**
 * @swagger
 * /users/{id}/status:
 *   patch:
 *     summary: Toggle user active status (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [isActive]
 *             properties:
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Status updated
 *       403:
 *         description: Admin access required
 */
export async function toggleUserStatus(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
    return;
  }

  const user = await userService.toggleUserStatus(
    req.params.id,
    req.body.isActive,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: `User ${req.body.isActive ? 'activated' : 'deactivated'}`,
    data: user,
  });
}

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Delete user (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 *       403:
 *         description: Admin access required
 */
export async function deleteUser(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
    return;
  }

  await userService.deleteUser(req.params.id, req.user.id);

  res.status(200).json({
    success: true,
    message: 'User deleted',
  });
}

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     summary: Get admin dashboard statistics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved
 *       403:
 *         description: Admin access required
 */
export async function getAdminStats(
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const stats = await userService.getAdminStats();

  res.status(200).json({
    success: true,
    message: 'Admin statistics retrieved',
    data: stats,
  });
}
