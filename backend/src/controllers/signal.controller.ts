/**
 * SignalVault - Signal Controller
 */

import { Response } from 'express';
import { AuthenticatedRequest } from '../types/index.js';
import * as signalService from '../services/signal.service.js';

/**
 * @swagger
 * /signals:
 *   post:
 *     summary: Create a new signal
 *     tags: [Signal Cards]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSignalInput'
 *     responses:
 *       201:
 *         description: Signal created successfully
 *       401:
 *         description: Authentication required
 */
export async function createSignal(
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

  const signal = await signalService.createSignal(req.body, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Signal created successfully',
    data: signal,
  });
}

/**
 * @swagger
 * /signals:
 *   get:
 *     summary: Get all signals with filters
 *     tags: [Signal Cards]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: asset
 *         schema:
 *           type: string
 *       - in: query
 *         name: signalType
 *         schema:
 *           type: string
 *           enum: [BUY, SELL, HOLD, WATCH]
 *       - in: query
 *         name: riskLevel
 *         schema:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, EXTREME]
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, ARCHIVED, EXPIRED]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Signals retrieved successfully
 */
export async function getSignals(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const currentUserId = req.user?.id;
  const isAdmin = req.user?.role === 'ADMIN';

  const { signals, meta } = await signalService.getSignals(
    req.query as unknown as Parameters<typeof signalService.getSignals>[0],
    currentUserId,
    isAdmin
  );

  res.status(200).json({
    success: true,
    message: 'Signals retrieved',
    data: signals,
    meta,
  });
}

/**
 * @swagger
 * /signals/{id}:
 *   get:
 *     summary: Get signal by ID
 *     tags: [Signal Cards]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Signal retrieved successfully
 *       404:
 *         description: Signal not found
 */
export async function getSignalById(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const currentUserId = req.user?.id;
  const isAdmin = req.user?.role === 'ADMIN';

  const signal = await signalService.getSignalById(
    req.params.id,
    currentUserId,
    isAdmin
  );

  res.status(200).json({
    success: true,
    message: 'Signal retrieved',
    data: signal,
  });
}

/**
 * @swagger
 * /signals/{id}:
 *   put:
 *     summary: Update a signal
 *     tags: [Signal Cards]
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
 *     responses:
 *       200:
 *         description: Signal updated successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Signal not found
 */
export async function updateSignal(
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

  const signal = await signalService.updateSignal(
    req.params.id,
    req.body,
    req.user.id,
    isAdmin
  );

  res.status(200).json({
    success: true,
    message: 'Signal updated successfully',
    data: signal,
  });
}

/**
 * @swagger
 * /signals/{id}:
 *   delete:
 *     summary: Delete a signal
 *     tags: [Signal Cards]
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
 *         description: Signal deleted successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Signal not found
 */
export async function deleteSignal(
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

  await signalService.deleteSignal(req.params.id, req.user.id, isAdmin);

  res.status(200).json({
    success: true,
    message: 'Signal deleted successfully',
  });
}

/**
 * @swagger
 * /signals/my:
 *   get:
 *     summary: Get current user's signals
 *     tags: [Signal Cards]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: User's signals retrieved
 *       401:
 *         description: Authentication required
 */
export async function getMySignals(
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

  const { signals, meta } = await signalService.getMySignals(
    req.user.id,
    req.query as unknown as Parameters<typeof signalService.getMySignals>[1]
  );

  res.status(200).json({
    success: true,
    message: 'Your signals retrieved',
    data: signals,
    meta,
  });
}

/**
 * @swagger
 * /signals/stats:
 *   get:
 *     summary: Get signal statistics for current user
 *     tags: [Signal Cards]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved
 *       401:
 *         description: Authentication required
 */
export async function getMyStats(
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

  const stats = await signalService.getSignalStats(req.user.id);

  res.status(200).json({
    success: true,
    message: 'Statistics retrieved',
    data: stats,
  });
}

/**
 * @swagger
 * /admin/signals:
 *   get:
 *     summary: Admin - Get all signals
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: All signals retrieved
 *       403:
 *         description: Admin access required
 */
export async function adminGetAllSignals(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const { signals, meta } = await signalService.getAllSignals(
    req.query as unknown as Parameters<typeof signalService.getAllSignals>[0]
  );

  res.status(200).json({
    success: true,
    message: 'All signals retrieved',
    data: signals,
    meta,
  });
}

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     summary: Admin - Get platform statistics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Platform statistics retrieved
 *       403:
 *         description: Admin access required
 */
export async function adminGetPlatformStats(
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const stats = await signalService.getPlatformStats();

  res.status(200).json({
    success: true,
    message: 'Platform statistics retrieved',
    data: stats,
  });
}
