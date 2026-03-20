import { Request } from 'express';

// Define string literal types since SQLite doesn't support enums
export type Role = 'USER' | 'ADMIN';
export type SignalType = 'BUY' | 'SELL' | 'HOLD' | 'WATCH';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
export type SignalStatus = 'ACTIVE' | 'ARCHIVED' | 'EXPIRED';

// Extended Express Request with authenticated user
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    username: string;
    role: Role;
  };
}

// Standard API Response format
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
  meta?: PaginationMeta;
}

// Pagination metadata
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

// Query parameters for listing
export interface ListQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

// Signal filter parameters
export interface SignalFilterParams extends ListQueryParams {
  asset?: string;
  signalType?: string;
  riskLevel?: string;
  status?: string;
  authorId?: string;
  isPublic?: boolean;
}

// JWT Payload
export interface JwtPayload {
  id: string;
  email: string;
  username: string;
  role: Role;
  iat?: number;
  exp?: number;
}

// Alias for backward compatibility
export type TokenPayload = JwtPayload;

// Environment variables type
export interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  COOKIE_SECRET: string;
  FRONTEND_URL: string;
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
}
