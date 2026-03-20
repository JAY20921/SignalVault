import { z } from 'zod';

// Define enums as string literals since SQLite doesn't support enums
const SignalType = ['BUY', 'SELL', 'HOLD', 'WATCH'] as const;
const RiskLevel = ['LOW', 'MEDIUM', 'HIGH', 'EXTREME'] as const;
const SignalStatus = ['ACTIVE', 'ARCHIVED', 'EXPIRED'] as const;

// Create signal schema
export const createSignalSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title must be less than 100 characters')
      .trim(),
    description: z
      .string()
      .min(10, 'Description must be at least 10 characters')
      .max(2000, 'Description must be less than 2000 characters')
      .trim(),
    asset: z
      .string()
      .min(1, 'Asset is required')
      .max(20, 'Asset must be less than 20 characters')
      .transform((val) => val.toUpperCase().trim()),
    signalType: z.enum(SignalType, {
      errorMap: () => ({ message: 'Invalid signal type. Must be BUY, SELL, HOLD, or WATCH' }),
    }),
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
      .int()
      .min(0, 'Confidence must be at least 0')
      .max(100, 'Confidence must be at most 100')
      .default(50),
    riskLevel: z
      .enum(RiskLevel, {
        errorMap: () => ({ message: 'Invalid risk level. Must be LOW, MEDIUM, HIGH, or EXTREME' }),
      })
      .default('MEDIUM'),
    reasoning: z
      .string()
      .max(5000, 'Reasoning must be less than 5000 characters')
      .optional()
      .nullable(),
    tags: z
      .array(z.string().max(30))
      .max(10, 'Maximum 10 tags allowed')
      .default([]),
    expiresAt: z
      .string()
      .datetime()
      .optional()
      .nullable()
      .transform((val) => (val ? new Date(val) : null)),
    isPublic: z.boolean().default(false),
  }),
});

// Update signal schema (all fields optional)
export const updateSignalSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title must be less than 100 characters')
      .trim()
      .optional(),
    description: z
      .string()
      .min(10, 'Description must be at least 10 characters')
      .max(2000, 'Description must be less than 2000 characters')
      .trim()
      .optional(),
    asset: z
      .string()
      .min(1, 'Asset is required')
      .max(20, 'Asset must be less than 20 characters')
      .transform((val) => val.toUpperCase().trim())
      .optional(),
    signalType: z
      .enum(SignalType, {
        errorMap: () => ({ message: 'Invalid signal type' }),
      })
      .optional(),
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
      .int()
      .min(0)
      .max(100)
      .optional(),
    riskLevel: z.enum(RiskLevel).optional(),
    status: z.enum(SignalStatus).optional(),
    reasoning: z
      .string()
      .max(5000)
      .optional()
      .nullable(),
    tags: z
      .array(z.string().max(30))
      .max(10)
      .optional(),
    expiresAt: z
      .string()
      .datetime()
      .optional()
      .nullable()
      .transform((val) => (val ? new Date(val) : null)),
    isPublic: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().cuid('Invalid signal ID'),
  }),
});

// Query params schema for listing
export const listSignalsSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .default('1')
      .transform((val) => Math.max(1, parseInt(val, 10) || 1)),
    limit: z
      .string()
      .optional()
      .default('10')
      .transform((val) => Math.min(100, Math.max(1, parseInt(val, 10) || 10))),
    sortBy: z
      .enum(['createdAt', 'updatedAt', 'confidence', 'asset', 'title'])
      .optional()
      .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    search: z.string().max(100).optional(),
    asset: z.string().max(20).optional(),
    signalType: z.enum(SignalType).optional(),
    riskLevel: z.enum(RiskLevel).optional(),
    status: z.enum(SignalStatus).optional(),
    isPublic: z
      .string()
      .optional()
      .transform((val) => (val === 'true' ? true : val === 'false' ? false : undefined)),
  }),
});

// ID param schema
export const idParamSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid signal ID'),
  }),
});

// Type exports
export type CreateSignalInput = z.infer<typeof createSignalSchema>['body'];
export type UpdateSignalInput = z.infer<typeof updateSignalSchema>['body'];
export type ListSignalsQuery = z.infer<typeof listSignalsSchema>['query'];