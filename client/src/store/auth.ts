import { create } from 'zustand';
import { api } from '../lib/api';
import type { User } from '../lib/types';

type AuthState = {
  user: User | null;
  loading: boolean;
  bootstrap: () => Promise<void>;
  setSession: (token: string, user: User) => void;
  clearSession: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: Boolean(localStorage.getItem('dayline_token')),
  bootstrap: async () => {
    const token = localStorage.getItem('dayline_token');
    if (!token) {
      set({ user: null, loading: false });
      return;
    }
    try {
      const data = await api<{ user: User }>('/auth/me');
      set({ user: data.user, loading: false });
    } catch {
      localStorage.removeItem('dayline_token');
      set({ user: null, loading: false });
    }
  },
  setSession: (token, user) => {
    localStorage.setItem('dayline_token', token);
    set({ user, loading: false });
  },
  clearSession: () => {
    localStorage.removeItem('dayline_token');
    set({ user: null, loading: false });
  },
}));
