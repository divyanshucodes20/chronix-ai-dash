export interface User {
  user_id: string;
  github_id: number;
  name: string;
  avatar_url: string;
  username: string;
  email: string;
  followers: number;
  auth_mode: 'oauth' | 'pat' | 'github_app';
  no_of_repos: number;
  created_at?: string;
  org_id?: string;
  org_name?: string;
  org_created_at?: string;
}

// API Response Types
export interface UserStatsResponse {
  user_id: string;
  date: string;
  total_commits: number;
  lines_added: number;
  lines_deleted: number;
  files_modified: number;
  files_added: number;
  files_deleted: number;
  files_changed: number;
  summary: string | null;
  highlights: string[] | null;
  suggestions: Record<string, any> | null;
  tomorrow_suggestions: string[] | null;
}

export interface RepoStatsResponse {
  user_id: string;
  repo_name: string;
  repo_full_name: string;
  repo_url: string;
  date: string;
  commits: number;
  lines_added: number;
  lines_deleted: number;
  files_changed: number;
  files_added: number;
  files_deleted: number;
  summary_text: string | null;
  highlights: string[] | null;
}

export interface AllReposResponse {
  repo_name: string;
  repo_full_name: string;
  repo_url: string;
  commits: number;
  lines_added: number;
  lines_deleted: number;
  files_changed: number;
  files_added: number;
  files_deleted: number;
}

export interface UserReducerInitialState {
  user: User | null;
  loading: boolean;
}

export interface AuthResponse {
  message: string;
  token: string;
}