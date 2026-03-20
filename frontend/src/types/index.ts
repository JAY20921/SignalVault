// User types
export interface User {
  id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  role: 'USER' | 'ADMIN';
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt?: string;
  signalCount?: number;
}

// Signal types
export type SignalType = 'BUY' | 'SELL' | 'HOLD' | 'WATCH';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
export type SignalStatus = 'ACTIVE' | 'ARCHIVED' | 'EXPIRED';

export interface Signal {
  id: string;
  title: string;
  description: string;
  asset: string;
  signalType: SignalType;
  entryPrice?: number;
  targetPrice?: number;
  stopLoss?: number;
  confidence: number;
  riskLevel: RiskLevel;
  status: SignalStatus;
  reasoning?: string;
  tags: string[];
  isPublic: boolean;
  viewCount: number;
  expiresAt?: string;
  authorId: string;
  author?: {
    id: string;
    username: string;
    firstName?: string;
    lastName?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateSignalInput {
  title: string;
  description: string;
  asset: string;
  signalType: SignalType;
  entryPrice?: number;
  targetPrice?: number;
  stopLoss?: number;
  confidence?: number;
  riskLevel?: RiskLevel;
  reasoning?: string;
  tags?: string[];
  isPublic?: boolean;
  expiresAt?: string;
}

export interface UpdateSignalInput extends Partial<CreateSignalInput> {
  status?: SignalStatus;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

// Auth types
export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  username: string;
  firstName?: string;
  lastName?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Stats types
export interface UserStats {
  totalSignals: number;
  activeSignals: number;
  archivedSignals: number;
  publicSignals: number;
  privateSignals: number;
  avgConfidence: number;
  totalViews: number;
  byType: Record<string, number>;
  byRisk: Record<string, number>;
}

export interface PlatformStats {
  totalUsers: number;
  totalSignals: number;
  activeSignals: number;
  publicSignals: number;
  recentSignals: number;
  topAssets: { asset: string; count: number }[];
}
