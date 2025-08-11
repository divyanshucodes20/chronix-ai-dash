import axiosInstance from "./axiosInstance";
import { User, AuthResponse } from "@/types";
import { API_BASE_URL } from "../../const";

export const authAPI = {

  handleGitHubLogin: () => {
    window.location.href = `${API_BASE_URL || 'https://chronix-aacrgbaccefsaxgw.centralindia-01.azurewebsites.net'
}/login`;
  },

   loginWithPAT: async (pat: string): Promise<AuthResponse> => {
    const response = await axiosInstance.post(
      "/pat-login",
      {},
      {
        headers: {
          Authorization: pat,
        },
        withCredentials: true,
      }
    );
    return response.data;
  },
  getCurrentUser: async (): Promise<User> => {
    const response = await axiosInstance.get('/user/profile');
    return response.data;
  },
  logout: async () => {
    await axiosInstance.post("/logout", {}, { withCredentials: true });
  },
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