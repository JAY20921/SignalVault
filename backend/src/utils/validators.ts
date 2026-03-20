/**
 * SignalVault - Zod Validation Schemas
 */

import { z } from 'zod';

// ============================================
// Auth Validators
// ============================================

export const registerSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email('Invalid email format')
      .max(255, 'Email too long')
      .transform((v) => v.toLowerCase().trim()),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password too long')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
        'Password must contain uppercase, lowercase, number, and special character'
      ),
    firstName: z
      .string()
      .min(1, 'First name is required')
      .max(50, 'First name too long')
      .regex(/^[a-zA-Z\s-']+$/, 'First name contains invalid characters')
      .transform((v) => v.trim()),
    lastName: z
      .string()
      .min(1, 'Last name is required')
      .max(50, 'Last name too long')
      .regex(/^[a-zA-Z\s-']+$/, 'Last name contains invalid characters')
      .transform((v) => v.trim()),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email('Invalid email format')
      .transform((v) => v.toLowerCase().trim()),
    password: z.string().min(1, 'Password is required'),
  }),
});

// ============================================
// User Validators
// ============================================

export const updateUserSchema = z.object({
  body: z.object({
    firstName: z
      .string()
      .min(1, 'First name is required')
      .max(50, 'First name too long')
      .regex(/^[a-zA-Z\s-']+$/, 'First name contains invalid characters')
      .optional(),
    lastName: z
      .string()
      .min(1, 'Last name is required')
      .max(50, 'Last name too long')
      .regex(/^[a-zA-Z\s-']+$/, 'Last name contains invalid characters')
      .optional(),
    avatar: z.string().url('Invalid avatar URL').optional().nullable(),
  }),
});

// ============================================
// Signal Card Validators
// ============================================

const signalTypeEnum = z.enum(['BUY', 'SELL', 'HOLD', 'STRONG_BUY', 'STRONG_SELL']);
const riskLevelEnum = z.enum(['LOW', 'MEDIUM', 'HIGH', 'VERY_HIGH']);
const assetCategoryEnum = z.enum(['CRYPTO', 'STOCKS', 'FOREX', 'COMMODITIES', 'INDICES', 'DEFI', 'NFT']);
const signalStatusEnum = z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED', 'EXPIRED']);

export const createSignalSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title too long')
      .transform((v) => v.trim()),
    description: z
      .string()
      .min(10, 'Description must be at least 10 characters')
      .max(500, 'Description too long')
      .transform((v) => v.trim()),
    asset: z
      .string()
      .min(1, 'Asset is required')
      .max(20, 'Asset symbol too long')
      .transform((v) => v.toUpperCase().trim()),
    assetCategory: assetCategoryEnum.default('CRYPTO'),
    signalType: signalTypeEnum,
    riskLevel: riskLevelEnum,
    confidenceScore: z
      .number()
      .int()
      .min(0, 'Confidence must be 0-100')
      .max(100, 'Confidence must be 0-100')
      .default(50),
    entryPrice: z.number().positive('Entry price must be positive').optional(),
    targetPrice: z.number().positive('Target price must be positive').optional(),
    stopLoss: z.number().positive('Stop loss must be positive').optional(),
    timeframe: z
      .string()
      .max(10, 'Timeframe too long')
      .optional()
      .transform((v) => v?.toUpperCase()),
    analysis: z.string().max(5000, 'Analysis too long').optional(),
    tags: z
      .array(z.string().max(30, 'Tag too long'))
      .max(10, 'Maximum 10 tags allowed')
      .optional()
      .transform((tags) => tags?.map((t) => t.toLowerCase().trim())),
    expiresAt: z.coerce.date().optional(),
  }),
});

export const updateSignalSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title too long')
      .transform((v) => v.trim())
      .optional(),
    description: z
      .string()
      .min(10, 'Description must be at least 10 characters')
      .max(500, 'Description too long')
      .transform((v) => v.trim())
      .optional(),
    asset: z
      .string()
      .min(1, 'Asset is required')
      .max(20, 'Asset symbol too long')
      .transform((v) => v.toUpperCase().trim())
      .optional(),
    assetCategory: assetCategoryEnum.optional(),
    signalType: signalTypeEnum.optional(),
    riskLevel: riskLevelEnum.optional(),
    confidenceScore: z
      .number()
      .int()
      .min(0, 'Confidence must be 0-100')
      .max(100, 'Confidence must be 0-100')
      .optional(),
    entryPrice: z.number().positive().optional().nullable(),
    targetPrice: z.number().positive().optional().nullable(),
    stopLoss: z.number().positive().optional().nullable(),
    timeframe: z.string().max(10).optional().nullable(),
    analysis: z.string().max(5000).optional().nullable(),
    status: signalStatusEnum.optional(),
    isPinned: z.boolean().optional(),
    tags: z
      .array(z.string().max(30))
      .max(10)
      .optional()
      .transform((tags) => tags?.map((t) => t.toLowerCase().trim())),
    expiresAt: z.coerce.date().optional().nullable(),
  }),
  params: z.object({
    id: z.string().cuid('Invalid signal ID'),
  }),
});

export const signalIdSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid signal ID'),
  }),
});

export const signalQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    asset: z.string().optional(),
    assetCategory: assetCategoryEnum.optional(),
    signalType: signalTypeEnum.optional(),
    riskLevel: riskLevelEnum.optional(),
    status: signalStatusEnum.optional(),
    sortBy: z.enum(['createdAt', 'updatedAt', 'confidenceScore', 'viewCount']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    search: z.string().max(100).optional(),
  }),
});

// ============================================
// Admin Validators
// ============================================

export const updateUserRoleSchema = z.object({
  body: z.object({
    role: z.enum(['USER', 'ADMIN']),
  }),
  params: z.object({
    id: z.string().cuid('Invalid user ID'),
  }),
});

export const userIdSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid user ID'),
  }),
});

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
export type CreateSignalInput = z.infer<typeof createSignalSchema>['body'];
export type UpdateSignalInput = z.infer<typeof updateSignalSchema>['body'];
export type SignalQueryInput = z.infer<typeof signalQuerySchema>['query'];
