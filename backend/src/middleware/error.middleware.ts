/**
 * SignalVault - Error Handling Middleware
 */

import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { logger } from '../utils/logger.js';

/**
 * Custom API Error class
 */
export class ApiError extends Error {
  statusCode: number;
  isOperational: boolean;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode: number = 500,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.errors = errors;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Not Found handler - catches undefined routes
 */
export function notFoundHandler(
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  res.status(404).json({
    success: false,
    message: 'Resource not found',
    error: `Cannot ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Global error handler
 */
export function errorHandler(
  err: Error | ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log error
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    name: err.name,
  });

  // Handle Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    handlePrismaError(err, res);
    return;
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({
      success: false,
      message: 'Validation error',
      error: 'Invalid data provided',
    });
    return;
  }

  // Handle custom API errors
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err.message,
      errors: err.errors,
    });
    return;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      error: 'Authentication failed',
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Token expired',
      error: 'Please login again',
    });
    return;
  }

  // Default server error
  const statusCode = 500;
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message;

  res.status(statusCode).json({
    success: false,
    message: 'Server error',
    error: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}

/**
 * Handle Prisma-specific errors
 */
function handlePrismaError(
  err: Prisma.PrismaClientKnownRequestError,
  res: Response
): void {
  switch (err.code) {
    case 'P2002': {
      // Unique constraint violation
      const target = (err.meta?.target as string[]) || ['field'];
      res.status(409).json({
        success: false,
        message: 'Duplicate entry',
        error: `A record with this ${target.join(', ')} already exists`,
        errors: { [target[0]]: [`This ${target[0]} is already taken`] },
      });
      break;
    }

    case 'P2025': {
      // Record not found
      res.status(404).json({
        success: false,
        message: 'Not found',
        error: 'The requested resource does not exist',
      });
      break;
    }

    case 'P2003': {
      // Foreign key constraint failure
      res.status(400).json({
        success: false,
        message: 'Invalid reference',
        error: 'Referenced record does not exist',
      });
      break;
    }

    case 'P2014': {
      // Relation violation
      res.status(400).json({
        success: false,
        message: 'Relation error',
        error: 'Operation violates relation constraints',
      });
      break;
    }

    default: {
      res.status(500).json({
        success: false,
        message: 'Database error',
        error:
          process.env.NODE_ENV === 'production'
            ? 'An unexpected database error occurred'
            : err.message,
      });
    }
  }
}

/**
 * Async handler wrapper to catch errors
 */
export function asyncHandler<T>(
  fn: (
    req: Request,
    res: Response,
    next: NextFunction
  ) => Promise<T>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
