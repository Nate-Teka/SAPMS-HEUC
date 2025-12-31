// src/lib/api/client.ts
import axios from "axios";
import API_CONFIG from "@/lib/api/config";
import { tokenService } from "./token.service"; 

const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: API_CONFIG.HEADERS,
  timeout: API_CONFIG.TIMEOUT,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = tokenService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== "undefined") {
      const status = error.response?.status;

      if (status === 401) {
        tokenService.clearToken(); 
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }

      if (status === 503) {
        if (window.location.pathname !== "/maintenance") {
          window.location.href = "/maintenance";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;