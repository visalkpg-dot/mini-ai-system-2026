
import api from "./api";

// Register
export const register = async (userData) => {
  const response = await api.post("/api/auth/register", userData);
  return response.data;
};

// Login
export const login = async (userData) => {
  const response = await api.post("/api/auth/login", userData);
  return response.data;
};

// Google Login
export const googleLogin = async (credential) => {
  const response = await api.post("/api/auth/google", {
    credential,
  });

  return response.data;
};


// Refresh Token
export const refreshToken = async (token) => {
  const response = await api.post("/api/auth/refresh", {
    refresh_token: token,
  });
  return response.data;
};

// Logout
export const logout = async (token) => {
  const response = await api.post("/api/auth/logout", {
    refresh_token: token,
  });
  return response.data;
};

// Current User
export const getCurrentUser = async (options = {}) => {
  const response = await api.get("/api/auth/me", options);
  return response.data;
};

// Update Profile
export const updateProfile = async (userData) => {
  const response = await api.put("/api/auth/me", userData);
  return response.data;
};

