import axios from 'axios';
import type {
  ApiResponse,
  AuthResponse,
  LoginInput,
  RegisterInput,
  User,
  Signal,
  CreateSignalInput,
  UpdateSignalInput,
  UserStats,
  PlatformStats,
  PaginationMeta,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

// Auth API
export const authApi = {
  register: async (data: RegisterInput): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data.data!;
  },

  login: async (data: LoginInput): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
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

// Signals API
export const signalsApi = {
  list: async (params?: Record<string, string | number | boolean>): Promise<{
    signals: Signal[];
    meta: PaginationMeta;
  }> => {
    const response = await api.get<ApiResponse<Signal[]> & { meta: PaginationMeta }>('/signals', { params });
    return { signals: response.data.data || [], meta: response.data.meta! };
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

  getMySignals: async (params?: Record<string, string | number>): Promise<{
    signals: Signal[];
    meta: PaginationMeta;
  }> => {
    const response = await api.get<ApiResponse<Signal[]> & { meta: PaginationMeta }>('/signals/my', { params });
    return { signals: response.data.data || [], meta: response.data.meta! };
  },

  getMyStats: async (): Promise<UserStats> => {
    const response = await api.get<ApiResponse<UserStats>>('/signals/stats');
    return response.data.data!;
  },

  // Admin endpoints
  adminGetAll: async (params?: Record<string, string | number | boolean>): Promise<{
    signals: Signal[];
    meta: PaginationMeta;
  }> => {
    const response = await api.get<ApiResponse<Signal[]> & { meta: PaginationMeta }>('/signals/admin/all', { params });
    return { signals: response.data.data || [], meta: response.data.meta! };
  },

  adminGetPlatformStats: async (): Promise<PlatformStats> => {
    const response = await api.get<ApiResponse<PlatformStats>>('/signals/admin/platform-stats');
    return response.data.data!;
  },
};

export default api;
