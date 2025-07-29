import axios from "axios";
import { API_BASE_URL, USE_AXIOS_MOCK } from "../../const";
import AxiosMockAdapter from "axios-mock-adapter";

const axiosLiveInstance = axios.create({
  baseURL: API_BASE_URL || 'http://localhost:8000',
});

axiosLiveInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("chronix-auth-token");
  if (token && !config.headers.has("Authorization")) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

const axiosMockInstance = axios.create({
  baseURL: API_BASE_URL || 'http://localhost:8000',
});

export const axiosMockAdapterInstance = new AxiosMockAdapter(
  axiosMockInstance,
  { delayResponse: 2000 },
);

const axiosInstance = USE_AXIOS_MOCK ? axiosMockInstance : axiosLiveInstance;

export default axiosInstance;
