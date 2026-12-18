import axios from "axios";

const TOKEN_STORAGE_KEY = "taskflow_auth_token";

const rawBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api")
  .trim()
  .replace(/\/+$/, "");

// Normalize so VITE_API_URL works whether set to .../api or .../api/tasks
const API_BASE_URL = rawBaseUrl.endsWith("/tasks")
  ? rawBaseUrl.slice(0, -"/tasks".length)
  : rawBaseUrl;

let unauthorizedHandler = null;

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (e.g., restricted browser privacy mode)
  }
}

export function clearStoredToken() {
  setStoredToken(null);
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the JWT token to every outgoing API request
apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired/invalid tokens returned from protected endpoints
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || "";
    const isAuthCredentialEndpoint =
      requestUrl.includes("/auth/login") || requestUrl.includes("/auth/register");

    if (status === 401 && !isAuthCredentialEndpoint && unauthorizedHandler) {
      const message =
        error?.response?.data?.message || "Your session has expired. Please log in again.";
      unauthorizedHandler(message);
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(
  error,
  fallback = "Something went wrong. Please try again."
) {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === "ECONNABORTED") {
    return "Request timed out. Please check if the server is running.";
  }
  if (error?.request && !error?.response) {
    return "Unable to reach the TaskFlow API server. Please ensure the backend is running.";
  }
  return error?.message || fallback;
}
