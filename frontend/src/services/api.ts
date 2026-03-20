import axios from 'axios';
import {
  ApiResponse,
  User,
  Signal,
  CreateSignalInput,
  UpdateSignalInput,
  LoginInput,
  RegisterInput,
  AuthResponse,
  UserStats,
  PlatformStats,
  PaginationMeta,
} from '@/types';

// Create axios instance
const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - could redirect to login
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/auth')) {
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============================================
// Auth API
// ============================================

export const authApi = {
  login: async (data: LoginInput): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return response.data.data!;
  },

  register: async (data: RegisterInput): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data.data!;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  getMe: async (): Promise<User> => {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data.data!;
  },

  checkAuth: async (): Promise<{ isAuthenticated: boolean; user: User | null }> => {
    const response = await api.get<ApiResponse<{ isAuthenticated: boolean; user: User | null }>>('/auth/check');
    return response.data.data!;
  },
};

// ============================================
// Signals API
// ============================================

export interface SignalsResponse {
  signals: Signal[];
  meta: PaginationMeta;
}

export interface SignalFilters {
  page?: number;
  limit?: number;
  asset?: string;
  signalType?: string;
  riskLevel?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export const signalsApi = {
  getAll: async (filters?: SignalFilters): Promise<SignalsResponse> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const response = await api.get<ApiResponse<Signal[]> & { meta: PaginationMeta }>(
      `/signals?${params.toString()}`
    );
    return {
      signals: response.data.data || [],
      meta: response.data.meta!,
    };
  },

  getMySignals: async (filters?: SignalFilters): Promise<SignalsResponse> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const response = await api.get<ApiResponse<Signal[]> & { meta: PaginationMeta }>(
      `/signals/my?${params.toString()}`
    );
    return {
      signals: response.data.data || [],
      meta: response.data.meta!,
    };
  },

  getById: async (id: string): Promise<Signal> => {
    const response = await api.get<ApiResponse<Signal>>(`/signals/${id}`);
    return response.data.data!;
  },

  create: async (data: CreateSignalInput): Promise<Signal> => {
    const response = await api.post<ApiResponse<Signal>>('/signals', data);
    return response.data.data!;
  },

  update: async (id: string, data: UpdateSignalInput): Promise<Signal> => {
    const response = await api.put<ApiResponse<Signal>>(`/signals/${id}`, data);
    return response.data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/signals/${id}`);
  },

  getStats: async (): Promise<UserStats> => {
    const response = await api.get<ApiResponse<UserStats>>('/signals/stats');
    return response.data.data!;
  },
};

// ============================================
// Admin API
// ============================================

export const adminApi = {
  getStats: async (): Promise<PlatformStats> => {
    const response = await api.get<ApiResponse<PlatformStats>>('/admin/stats');
    return response.data.data!;
  },

  getAllUsers: async (filters?: { page?: number; limit?: number; search?: string; role?: string }) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const response = await api.get<ApiResponse<User[]> & { meta: PaginationMeta }>(
      `/users?${params.toString()}`
    );
    return {
      users: response.data.data || [],
      meta: response.data.meta!,
    };
  },

  updateUserRole: async (userId: string, role: 'USER' | 'ADMIN'): Promise<User> => {
    const response = await api.patch<ApiResponse<User>>(`/users/${userId}/role`, { role });
    return response.data.data!;
  },

  toggleUserStatus: async (userId: string, isActive: boolean): Promise<User> => {
    const response = await api.patch<ApiResponse<User>>(`/users/${userId}/status`, { isActive });
    return response.data.data!;
  },

  deleteUser: async (userId: string): Promise<void> => {
    await api.delete(`/users/${userId}`);
  },

  getAllSignals: async (filters?: SignalFilters): Promise<SignalsResponse> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const response = await api.get<ApiResponse<Signal[]> & { meta: PaginationMeta }>(
      `/signals/admin/all?${params.toString()}`
    );
    return {
      signals: response.data.data || [],
      meta: response.data.meta!,
    };
  },

  getPlatformStats: async (): Promise<PlatformStats> => {
    const response = await api.get<ApiResponse<PlatformStats>>('/signals/admin/platform-stats');
    return response.data.data!;
  },
};

export default api;
