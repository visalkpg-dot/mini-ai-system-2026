
import axios from "axios";

// Create Axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Prevent multiple refresh requests
let refreshPromise = null;

// Response Interceptor
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // Only handle 401 errors
    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    // Skip refresh for authentication endpoints
    const excludedUrls = [
      "/api/auth/login",
      "/api/auth/register",
      "/api/auth/refresh",
      "/api/auth/logout",
      "/api/auth/google",
    ];

    const isExcluded = excludedUrls.some((url) =>
      originalRequest.url?.includes(url)
    );

    if (isExcluded) {
      return Promise.reject(error);
    }

    // Prevent infinite retry
    originalRequest._retry = true;

    try {
      // Refresh only once, even if multiple requests fail
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${import.meta.env.VITE_API_URL}/api/auth/refresh`,
            {},
            {
              withCredentials: true,
              headers: {
                "Content-Type": "application/json",
              },
            }
          )
          .finally(() => {
            refreshPromise = null;
          });
      }

      // Wait for refresh to finish
      await refreshPromise;

      // Retry original request
      return api(originalRequest);

    } catch (refreshError) {
      // Notify App when session expires
      if (!originalRequest.skipSessionExpiredEvent) {
        window.dispatchEvent(
          new Event("auth:session-expired")
        );
      }

      return Promise.reject(refreshError);
    }
  }
);

export default api;
