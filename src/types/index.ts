export interface User {
  id: string;
  name: string;
  avatar_url: string;
  username: string;
  email: string;
  followers: number;
  auth_mode: 'oauth' | 'pat' | 'github_app';
  no_of_repos: number;
  created_at?: string;
}

export interface UserReducerInitialState {
  user: User | null;
  loading: boolean;
}

export interface AuthResponse {
  message: string;
  token: string;
}