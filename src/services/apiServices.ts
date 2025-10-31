// Organization-level API services
export const getOrgStats = async (orgId: string, date: string) => {
  try {
    const response = await axiosInstance.get(`/org/${orgId}/stats`, {
      params: { date }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching org stats:', error);
    throw error;
  }
};

export const getOrgAllRepos = async (orgId: string, date: string) => {
  try {
    const response = await axiosInstance.get(`/org/${orgId}/all/repos`, {
      params: { date }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching org all repos:', error);
    throw error;
  }
};

export const getOrgRepoStats = async (orgId: string, repoFullName: string, date: string, repoUrl: string) => {
  try {
    const response = await axiosInstance.get(`/org/${orgId}/repo/stats`, {
      params: {
        repo_full_name: repoFullName,
        date,
        repo_url: repoUrl
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching org repo stats:', error);
    throw error;
  }
};
// Invite User API
export const inviteUser = async (invite: { name: string; email: string }) => {
  return axiosInstance.post('/invite/user', invite);
};
// Feedback API
export const submitFeedback = async (feedback: {
  name: string;
  email: string;
  feedback_type: string;
  subject: string;
  message: string;
}) => {
  return axiosInstance.post('/feedback', feedback);
};
import axiosInstance from './axiosInstance';

// API Services for backend integration
// Connect Org PAT API
export const connectOrgPAT = async (pat: string, orgName: string) => {
  try {
    const response = await axiosInstance.post('/org/connect', { pat, org_name: orgName });
    return response;
  } catch (error) {
    return error.response || error;
  }
};

export interface DateRangeParams {
  date: string; // YYYY-MM-DD format
  userId?: string;
  repoId?: string;
}

// Real API functions for FastAPI backend
export const getUserStats = async (userId: string, date: string) => {
  try {
    const response = await axiosInstance.get('/user/stats', {
      params: { user_id: userId, date }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching user stats:', error);
    throw error;
  }
};

export const getRepoStats = async (userId: string, repoFullName: string, date: string, repoUrl: string) => {
  try {
    const response = await axiosInstance.get('/repo/stats', {
      params: { 
        user_id: userId, 
        repo_full_name: repoFullName, 
        date, 
        repo_url: repoUrl 
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching repo stats:', error);
    throw error;
  }
};
export const getAllRepos = async (userId: string, date: string) => {
  try {
    const response = await axiosInstance.get('/all/repos', {
      params: { 
        user_id: userId,
        date
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching all repo stats:', error);
    throw error;
  }
};

export interface DeveloperStatsResponse {
  commits: number;
  additions: number;
  deletions: number;
  filesModified: number;
  prsOpened: number;
  prsMerged: number;
  activeCodingTime: number;
}

export interface TeamStatsResponse {
  totalCommits: number;
  activeMembers: number;
  totalAdditions: number;
  totalDeletions: number;
  avgMergeTime: number;
  teamProductivity: number;
}

export interface ActivityDataPoint {
  time: string;
  commits: number;
  additions: number;
  deletions: number;
}

export interface RepoStatsResponse {
  repoId: string;
  name: string;
  description: string;
  language: string;
  stats: DeveloperStatsResponse;
  activity: ActivityDataPoint[];
}

export interface AIInsightResponse {
  summary: string;
  suggestions: string[];
  productivity_score: number;
  focus_areas: string[];
  tomorrow_recommendations: string[];
}

// Developer API Services
export const developerAPI = {
  // Get developer stats for a specific date
  getStatsForDate: async (params: DateRangeParams): Promise<DeveloperStatsResponse> => {
    // TODO: Implement API call
    // return await api.get(`/user/stats?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get activity timeline for a specific date
  getActivityForDate: async (params: DateRangeParams): Promise<ActivityDataPoint[]> => {
    // TODO: Implement API call
    // return await api.get(`/user/activity?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get AI-generated insights for a specific date
  getAIInsights: async (params: DateRangeParams): Promise<AIInsightResponse> => {
    // TODO: Implement API call
    // return await api.get(`/user/ai-insights?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get repository-specific stats for a date
  getRepoStats: async (params: DateRangeParams & { repoId: string }): Promise<RepoStatsResponse> => {
    // TODO: Implement API call
    // return await api.get(`/user/repos/${params.repoId}/stats?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get all repositories for a date
  getAllReposStats: async (params: DateRangeParams): Promise<RepoStatsResponse[]> => {
    // TODO: Implement API call
    // return await api.get(`/user/repos/stats?date=${params.date}`);
    throw new Error("API not implemented yet");
  }
};

// Team API Services
export const teamAPI = {
  // Get team stats for a specific date
  getTeamStatsForDate: async (params: DateRangeParams): Promise<TeamStatsResponse> => {
    // TODO: Implement API call
    // return await api.get(`/team/stats?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get team activity heatmap data
  getTeamHeatmapData: async (params: DateRangeParams) => {
    // TODO: Implement API call
    // return await api.get(`/team/heatmap?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get team member contributions for a date
  getTeamMemberContributions: async (params: DateRangeParams) => {
    // TODO: Implement API call
    // return await api.get(`/team/members/contributions?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get team AI insights
  getTeamAIInsights: async (params: DateRangeParams): Promise<AIInsightResponse> => {
    // TODO: Implement API call
    // return await api.get(`/team/ai-insights?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get team repository overview for a date
  getTeamRepoOverview: async (params: DateRangeParams) => {
    // TODO: Implement API call
    // return await api.get(`/team/repos/overview?date=${params.date}`);
    throw new Error("API not implemented yet");
  }
};

// Repository API Services
export const repositoryAPI = {
  // Get detailed repository analytics for a date
  getRepoAnalytics: async (params: DateRangeParams & { repoId: string }) => {
    // TODO: Implement API call
    // return await api.get(`/repos/${params.repoId}/analytics?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get commit history for a repository and date
  getRepoCommitHistory: async (params: DateRangeParams & { repoId: string }) => {
    // TODO: Implement API call
    // return await api.get(`/repos/${params.repoId}/commits?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get pull request analytics for a repository
  getRepoPRAnalytics: async (params: DateRangeParams & { repoId: string }) => {
    // TODO: Implement API call
    // return await api.get(`/repos/${params.repoId}/prs?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get contributor activity for a repository
  getRepoContributorActivity: async (params: DateRangeParams & { repoId: string }) => {
    // TODO: Implement API call
    // return await api.get(`/repos/${params.repoId}/contributors?date=${params.date}`);
    throw new Error("API not implemented yet");
  }
};

// Analytics API Services
export const analyticsAPI = {
  // Get productivity trends over time
  getProductivityTrends: async (startDate: string, endDate: string) => {
    // TODO: Implement API call
    // return await api.get(`/analytics/productivity?start=${startDate}&end=${endDate}`);
    throw new Error("API not implemented yet");
  },

  // Get code quality metrics
  getCodeQualityMetrics: async (params: DateRangeParams) => {
    // TODO: Implement API call
    // return await api.get(`/analytics/quality?date=${params.date}`);
    throw new Error("API not implemented yet");
  },

  // Get collaboration insights
  getCollaborationInsights: async (params: DateRangeParams) => {
    // TODO: Implement API call
    // return await api.get(`/analytics/collaboration?date=${params.date}`);
    throw new Error("API not implemented yet");
  }
};

// Utility function to format date for API calls
export const formatDateForAPI = (date: Date): string => {
  return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
};

// Utility function to handle API calls with date
export const callAPIWithDate = async <T>(
  apiFunction: (params: DateRangeParams) => Promise<T>,
  date: Date,
  additionalParams: Partial<DateRangeParams> = {}
): Promise<T> => {
  return apiFunction({
    date: formatDateForAPI(date),
    ...additionalParams
  });
};
export const getUserSummaryRange = async (startDate: string, endDate: string) => {
  try {
    const response = await axiosInstance.get('/user/summary-range', {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching user summary range:', error);
    throw error;
  }
};

export const getOrgSummaryRange = async (orgId: string, startDate: string, endDate: string) => {
  try {
    const response = await axiosInstance.get(`/org/${orgId}/summary-range`, {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching org summary range:', error);
    throw error;
  }
};