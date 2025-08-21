import axios from "axios";
import { API_BASE_URL, AUTH_TOKEN_KEY } from "../../const";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    // If headers is an AxiosHeaders instance
    if (typeof config.headers?.set === "function") {
      config.headers.set("Authorization", token);
    } else {
      // fallback for plain object
      (config.headers as any)["Authorization"] = token;
    }
  }
  return config;
});

export default axiosInstance;
