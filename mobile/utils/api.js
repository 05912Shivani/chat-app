// mobile/utils/api.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Dynamically determine the host IP
const debuggerHost = Constants.expoConfig?.hostUri;
const localhost = debuggerHost?.split(":")[0] || "localhost";

export const API_URL = __DEV__
  ? `http://${localhost}:5000`
  : 'https://your-production-api.com';

const API_BASE_URL = `${API_URL}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Token refresh interval (15 minutes = 900000ms)
const TOKEN_REFRESH_INTERVAL = 15 * 60 * 1000;
let refreshTimer = null;

// Start automatic token refresh
export async function startTokenRefresh() {
  if (refreshTimer) clearInterval(refreshTimer);

  refreshTimer = setInterval(async () => {
    try {
      const sessionToken = await AsyncStorage.getItem('sessionToken');
      if (!sessionToken) return;

      const res = await api.post("/auth/refresh", { sessionToken });
      if (res.data.sessionToken) {
        await AsyncStorage.setItem('sessionToken', res.data.sessionToken);
        console.log("Token refreshed successfully");
      }
    } catch (err) {
      console.error("Token refresh failed:", err);
      if (err.response?.status === 401) {
        await AsyncStorage.multiRemove(['sessionToken', 'userId', 'userEmail']);
      }
    }
  }, TOKEN_REFRESH_INTERVAL);
}

// Stop token refresh
export function stopTokenRefresh() {
  if (refreshTimer) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
}

// Request interceptor to add token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('sessionToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const sessionToken = await AsyncStorage.getItem('sessionToken');
        if (!sessionToken) {
          throw new Error("No token to refresh");
        }

        const res = await api.post("/auth/refresh", { sessionToken });
        if (res.data.sessionToken) {
          await AsyncStorage.setItem('sessionToken', res.data.sessionToken);
          originalRequest.headers.Authorization = `Bearer ${res.data.sessionToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        await AsyncStorage.multiRemove(['sessionToken', 'userId', 'userEmail']);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

