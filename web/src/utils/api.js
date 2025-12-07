// web/src/utils/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true
});

// Token refresh interval (15 minutes = 900000ms)
const TOKEN_REFRESH_INTERVAL = 15 * 60 * 1000;
let refreshTimer = null;

// Start automatic token refresh
export function startTokenRefresh() {
  if (refreshTimer) clearInterval(refreshTimer);
  
  refreshTimer = setInterval(async () => {
    try {
      const sessionToken = localStorage.getItem("sessionToken");
      if (!sessionToken) return;

      const res = await api.post("/auth/refresh", { sessionToken });
      if (res.data.sessionToken) {
        localStorage.setItem("sessionToken", res.data.sessionToken);
        console.log("Token refreshed successfully");
      }
    } catch (err) {
      console.error("Token refresh failed:", err);
      // If refresh fails, user might need to login again
      if (err.response?.status === 401) {
        localStorage.removeItem("sessionToken");
        localStorage.removeItem("userId");
        window.location.href = "/login";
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
  (config) => {
    const token = localStorage.getItem("sessionToken");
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
        const sessionToken = localStorage.getItem("sessionToken");
        if (!sessionToken) {
          throw new Error("No token to refresh");
        }

        const res = await api.post("/auth/refresh", { sessionToken });
        if (res.data.sessionToken) {
          localStorage.setItem("sessionToken", res.data.sessionToken);
          originalRequest.headers.Authorization = `Bearer ${res.data.sessionToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem("sessionToken");
        localStorage.removeItem("userId");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
