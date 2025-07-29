import axiosInstance from "./axiosInstance";
import { User, AuthResponse } from "@/types";

// Auth endpoints
export const authAPI = {
  // Get GitHub OAuth URL
  getGitHubAuthUrl: () => {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/auth/login`;
  },

  // Handle OAuth callback (this will be handled by the backend redirect)
  handleOAuthCallback: async (code: string): Promise<AuthResponse> => {
    const response = await axiosInstance.get(`/auth/callback?code=${code}`);
    return response.data;
  },

  // Login with Personal Access Token
  loginWithPAT: async (pat: string): Promise<AuthResponse> => {
    const response = await axiosInstance.post('/auth/pat-login', {}, {
      headers: {
        'Authorization': pat
      }
    });
    return response.data;
  },

  // Get current user profile
  getCurrentUser: async (): Promise<User> => {
    const response = await axiosInstance.get('/user/profile');
    return response.data;
  }
};

// User/Developer endpoints
export const userAPI = {
  getProfile: async (): Promise<User> => {
    const response = await axiosInstance.get('/user/profile');
    return response.data;
  },

  getRepos: async () => {
    const response = await axiosInstance.get('/user/repos');
    return response.data;
  },

  getSummary: async () => {
    const response = await axiosInstance.get('/user/summary');
    return response.data;
  },

  getDailyStats: async () => {
    const response = await axiosInstance.get('/user/daily-stats');
    return response.data;
  }
};

// Organization endpoints (future feature)
export const orgAPI = {
  getSummary: async () => {
    const response = await axiosInstance.get('/org/summary');
    return response.data;
  },

  getTeamStats: async () => {
    const response = await axiosInstance.get('/org/team-stats');
    return response.data;
  }
};