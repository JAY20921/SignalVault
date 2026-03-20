/**
 * SignalVault - Validation Middleware using Zod
 */

import { Request, Response, NextFunction } from 'express';
import { z, ZodError, ZodSchema } from 'zod';
import { ApiError } from './error.middleware.js';

/**
 * Schema configuration for validation
 */
interface ValidationSchemaConfig {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

/**
 * Validation middleware factory
 * Creates middleware that validates request against provided Zod schemas
 */
export function validate(schema: ValidationSchemaConfig) {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // Build combined schema
      const combinedSchema = z.object({
        body: schema.body || z.object({}).passthrough(),
        query: schema.query || z.object({}).passthrough(),
        params: schema.params || z.object({}).passthrough(),
      });

      // Validate request
      const validated = await combinedSchema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      // Replace request data with validated data
      req.body = validated.body;
      req.query = validated.query;
      req.params = validated.params;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = formatZodErrors(error);
        const firstError = error.errors[0]?.message || 'Validation failed';

        next(new ApiError(firstError, 400, errors));
        return;
      }
      next(error);
    }
  };
}

/**
 * Format Zod errors into a user-friendly structure
 */
function formatZodErrors(error: ZodError): Record<string, string[]> {
  const errors: Record<string, string[]> = {};

  for (const issue of error.errors) {
    // Build field path, skipping the first element if it's 'body', 'query', or 'params'
    const pathParts = issue.path.map(String);
    const fieldPath =
      pathParts[0] === 'body' || pathParts[0] === 'query' || pathParts[0] === 'params'
        ? pathParts.slice(1).join('.')
        : pathParts.join('.');

    const field = fieldPath || 'general';

    if (!errors[field]) {
      errors[field] = [];
    }

    errors[field].push(issue.message);
  }

  return errors;
}

// ============================================
// Validation Schemas
// ============================================

// Auth Schemas
export const registerSchema = {
  body: z.object({
    email: z
      .string({ required_error: 'Email is required' })
      .email('Invalid email format')
      .max(255, 'Email too long')
      .transform((v) => v.toLowerCase().trim()),
    username: z
      .string({ required_error: 'Username is required' })
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username too long')
      .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
      .transform((v) => v.toLowerCase().trim()),
    password: z
      .string({ required_error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password too long')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain uppercase, lowercase, and number'
      ),
    firstName: z
      .string()
      .min(1, 'First name is required')
      .max(50, 'First name too long')
      .optional(),
    lastName: z
      .string()
      .min(1, 'Last name is required')
      .max(50, 'Last name too long')
      .optional(),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z
      .string({ required_error: 'Email is required' })
      .email('Invalid email format')
      .transform((v) => v.toLowerCase().trim()),
    password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
  }),
};

// Signal Schemas
const signalTypeEnum = z.enum(['BUY', 'SELL', 'HOLD', 'WATCH']);
const riskLevelEnum = z.enum(['LOW', 'MEDIUM', 'HIGH', 'EXTREME']);
const signalStatusEnum = z.enum(['ACTIVE', 'ARCHIVED', 'EXPIRED']);

export const createSignalSchema = {
  body: z.object({
    title: z
      .string({ required_error: 'Title is required' })
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title too long'),
    description: z
      .string({ required_error: 'Description is required' })
      .min(10, 'Description must be at least 10 characters')
      .max(1000, 'Description too long'),
    asset: z
      .string({ required_error: 'Asset is required' })
      .min(1, 'Asset is required')
      .max(20, 'Asset symbol too long')
      .transform((v) => v.toUpperCase().trim()),
    signalType: signalTypeEnum,
    entryPrice: z
      .number()
      .positive('Entry price must be positive')
      .optional()
      .nullable(),
    targetPrice: z
      .number()
      .positive('Target price must be positive')
      .optional()
      .nullable(),
    stopLoss: z
      .number()
      .positive('Stop loss must be positive')
      .optional()
      .nullable(),
    confidence: z
      .number()
      .int('Confidence must be an integer')
      .min(0, 'Confidence must be 0-100')
      .max(100, 'Confidence must be 0-100')
      .default(50),
    riskLevel: riskLevelEnum.default('MEDIUM'),
    reasoning: z.string().max(5000, 'Reasoning too long').optional().nullable(),
    tags: z
      .array(z.string().max(30, 'Tag too long'))
      .max(10, 'Maximum 10 tags allowed')
      .default([])
      .transform((tags) => tags.map((t) => t.toLowerCase().trim())),
    isPublic: z.boolean().default(false),
    expiresAt: z.coerce.date().optional().nullable(),
  }),
};

export const updateSignalSchema = {
  body: z.object({
    title: z.string().min(3).max(100).optional(),
    description: z.string().min(10).max(1000).optional(),
    asset: z
      .string()
      .min(1)
      .max(20)
      .transform((v) => v.toUpperCase().trim())
      .optional(),
    signalType: signalTypeEnum.optional(),
    entryPrice: z.number().positive().optional().nullable(),
    targetPrice: z.number().positive().optional().nullable(),
    stopLoss: z.number().positive().optional().nullable(),
    confidence: z.number().int().min(0).max(100).optional(),
    riskLevel: riskLevelEnum.optional(),
    status: signalStatusEnum.optional(),
    reasoning: z.string().max(5000).optional().nullable(),
    tags: z
      .array(z.string().max(30))
      .max(10)
      .transform((tags) => tags.map((t) => t.toLowerCase().trim()))
      .optional(),
    isPublic: z.boolean().optional(),
    expiresAt: z.coerce.date().optional().nullable(),
  }),
  params: z.object({
    id: z.string().cuid('Invalid signal ID'),
  }),
};

export const signalIdSchema = {
  params: z.object({
    id: z.string().cuid('Invalid signal ID'),
  }),
};

export const signalQuerySchema = {
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    asset: z.string().optional(),
    signalType: signalTypeEnum.optional(),
    riskLevel: riskLevelEnum.optional(),
    status: signalStatusEnum.optional(),
    sortBy: z
      .enum(['createdAt', 'updatedAt', 'confidence', 'viewCount'])
      .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    search: z.string().max(100).optional(),
    authorId: z.string().cuid().optional(),
    isPublic: z.coerce.boolean().optional(),
  }),
};

// User Schemas
export const updateUserSchema = {
  body: z.object({
    firstName: z.string().min(1).max(50).optional(),
    lastName: z.string().min(1).max(50).optional(),
  }),
};

export const userIdSchema = {
  params: z.object({
    id: z.string().cuid('Invalid user ID'),
  }),
};

export const updateUserRoleSchema = {
  body: z.object({
    role: z.enum(['USER', 'ADMIN']),
  }),
  params: z.object({
    id: z.string().cuid('Invalid user ID'),
  }),
};

// Type exports
export type RegisterInput = z.infer<typeof registerSchema.body>;
export type LoginInput = z.infer<typeof loginSchema.body>;
export type CreateSignalInput = z.infer<typeof createSignalSchema.body>;
export type UpdateSignalInput = z.infer<typeof updateSignalSchema.body>;
export type SignalQueryInput = z.infer<typeof signalQuerySchema.query>;
