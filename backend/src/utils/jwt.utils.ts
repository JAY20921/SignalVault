/**
 * SignalVault - JWT Utilities
 */

import jwt from 'jsonwebtoken';
import { Response } from 'express';
import { TokenPayload } from '../types/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'signalvault-dev-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const COOKIE_EXPIRES_DAYS = parseInt(process.env.JWT_COOKIE_EXPIRES_IN || '7', 10);

/**
 * Generate JWT token for a user
 */
export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  } as jwt.SignOptions);
}

/**
 * Verify and decode JWT token
 */
export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}

/**
 * Set JWT token in HttpOnly cookie
 */
export function setTokenCookie(res: Response, token: string): void {
  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie('token', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: COOKIE_EXPIRES_DAYS * 24 * 60 * 60 * 1000, // days to milliseconds
    path: '/',
  });
}

/**
 * Clear JWT token cookie
 */
export function clearTokenCookie(res: Response): void {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
    path: '/',
  });
}

/**
 * Extract token from request (cookie or Authorization header)
 */
export function extractToken(authHeader?: string, cookieToken?: string): string | null {
  // First try cookie
  if (cookieToken) {
    return cookieToken;
  }

  // Then try Authorization header
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }

  return null;
}
