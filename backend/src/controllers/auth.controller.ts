/**
 * SignalVault - Authentication Controller
 */

import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types/index.js';
import * as authService from '../services/auth.service.js';

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, username, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               username:
 *                 type: string
 *                 minLength: 3
 *               password:
 *                 type: string
 *                 minLength: 8
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *     responses:
 *       201:
 *         description: User registered successfully
 *       409:
 *         description: Email or username already exists
 */
export async function register(req: Request, res: Response): Promise<void> {
  const { user, token } = await authService.registerUser(req.body);

  // Set JWT cookie
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { user, token },
  });
}

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
export async function login(req: Request, res: Response): Promise<void> {
  const ipAddress = req.ip || req.socket.remoteAddress;
  const userAgent = req.get('User-Agent');

  const { user, token } = await authService.loginUser(
    req.body,
    ipAddress,
    userAgent
  );

  // Set JWT cookie
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user, token },
  });
}

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 */
export async function logout(req: AuthenticatedRequest, res: Response): Promise<void> {
  const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];

  if (req.user && token) {
    await authService.logoutUser(req.user.id, token);
  }

  // Clear cookie
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logout successful',
  });
}

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved
 *       401:
 *         description: Authentication required
 */
export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
    return;
  }

  const user = await authService.getCurrentUser(req.user.id);

  res.status(200).json({
    success: true,
    message: 'Profile retrieved',
    data: user,
  });
}

/**
 * @swagger
 * /auth/check:
 *   get:
 *     summary: Check authentication status
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: Authentication status
 */
export async function checkAuth(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (req.user) {
    const user = await authService.getCurrentUser(req.user.id);
    res.status(200).json({
      success: true,
      message: 'Authenticated',
      data: {
        isAuthenticated: true,
        user,
      },
    });
  } else {
    res.status(200).json({
      success: true,
      message: 'Not authenticated',
      data: {
        isAuthenticated: false,
        user: null,
      },
    });
  }
}

/**
 * Helper to set auth cookie
 */
function setAuthCookie(res: Response, token: string): void {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  });
}
