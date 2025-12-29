import { create } from 'zustand';
import apiClient, { setTokens, clearTokens, getAccessToken } from '../api/client';
import type { User, AuthTokens } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  clearError: () => void;
  updateUser: (user: Partial<User>) => void;
}

interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post<AuthTokens & { user: User }>('/auth/login/', {
        email,
        password,
      });

      const { access, refresh, user } = response.data;
      await setTokens(access, refresh);

      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      const message = error.response?.data?.detail ||
                      error.response?.data?.message ||
                      'Login failed. Please check your credentials.';
      set({
        isLoading: false,
        error: message,
        isAuthenticated: false,
        user: null,
      });
      throw new Error(message);
    }
  },

  register: async (data: RegisterData) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post('/auth/register/', data);
      set({ isLoading: false });
      // Note: User needs to verify email before logging in
    } catch (error: any) {
      const message = error.response?.data?.detail ||
                      error.response?.data?.email?.[0] ||
                      'Registration failed. Please try again.';
      set({
        isLoading: false,
        error: message,
      });
      throw new Error(message);
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await apiClient.post('/auth/logout/');
    } catch (error) {
      // Ignore logout errors
    } finally {
      await clearTokens();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  loadUser: async () => {
    set({ isLoading: true });
    try {
      const response = await apiClient.get<User>('/users/me/');
      set({
        user: response.data,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  checkAuth: async () => {
    const token = await getAccessToken();
    if (!token) {
      set({ isAuthenticated: false, isLoading: false });
      return false;
    }

    try {
      await get().loadUser();
      return true;
    } catch {
      return false;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  updateUser: (userData: Partial<User>) => {
    const currentUser = get().user;
    if (currentUser) {
      set({ user: { ...currentUser, ...userData } });
    }
  },
}));
