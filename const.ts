export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.chronixai.dev';
export const USE_AXIOS_MOCK = import.meta.env.VITE_USE_AXIOS_MOCK === "true";

// Auth token key for localStorage
export const AUTH_TOKEN_KEY = "chronixai_token";