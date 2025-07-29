import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setToken: (token: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => {
        localStorage.setItem('chronix-auth-token', token);
        set({ user, token, isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem('chronix-auth-token');
        set({ user: null, token: null, isAuthenticated: false });
      },
      setToken: (token) => {
        localStorage.setItem('chronix-auth-token', token);
        set({ token });
      },
    }),
    {
      name: 'chronix-auth',
    }
  )
);