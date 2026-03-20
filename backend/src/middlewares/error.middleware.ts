import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';
import { config } from '../config/index.js';
import { ApiResponse } from '../types/index.js';

// Global error handler middleware
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Log error
  logger.error(err.message, { stack: err.stack });

  // Handle known operational errors
  if (err instanceof AppError) {
    const response: ApiResponse = {
      success: false,
      message: err.message,
      error: err.message,
    };

    // Include validation errors if present
    if (err instanceof ValidationError) {
      response.errors = err.errors;
    }

    return res.status(err.statusCode).json(response);
  }

  // Handle Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    const prismaError = err as unknown as { code: string; meta?: { target?: string[] } };

    if (prismaError.code === 'P2002') {
      const field = prismaError.meta?.target?.[0] || 'field';
      return res.status(409).json({
        success: false,
        message: `A record with this ${field} already exists`,
        error: 'Duplicate entry',
      });
    }

    if (prismaError.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
        error: 'Not found',
      });
    }
  }

  // Handle unexpected errors
  const statusCode = 500;
  const message = config.NODE_ENV === 'production'
    ? 'An unexpected error occurred'
    : err.message;

  return res.status(statusCode).json({
    success: false,
    message,
    error: message,
    ...(config.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

// 404 handler
export const notFoundHandler = (_req: Request, res: Response) => {
  return res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    error: 'Not found',
  });
};
