export interface User {
  id: string;
  login: string;
  name: string;
  avatar_url: string;
  email: string;
  followers: number;
  auth_mode: 'oauth' | 'pat' | 'github_app';
  type?: 'User' | 'Organization'; // For backward compatibility
  public_repos?: number; // For backward compatibility
}

export interface UserReducerInitialState {
  user: User | null;
  loading: boolean;
}

export interface AuthResponse {
  message: string;
  token: string;
}