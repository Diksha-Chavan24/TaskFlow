import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContextInstance";
import {
  clearStoredToken,
  getApiErrorMessage,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from "../services/apiClient";
import {
  getCurrentUserApi,
  loginApi,
  logoutApi,
  registerApi,
} from "../services/authApi";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(() => Boolean(getStoredToken()));
  const [sessionMessage, setSessionMessage] = useState("");

  const clearSession = useCallback((message = "") => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setSessionMessage(message);
  }, []);

  // Register global 401 handler so expired/invalid tokens log the user out cleanly
  useEffect(() => {
    setUnauthorizedHandler((message) => {
      clearSession(message);
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearSession]);

  // Restore session safely on refresh if a token is stored in localStorage
  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      return;
    }

    let active = true;

    getCurrentUserApi()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setSessionMessage("");
      })
      .catch((error) => {
        if (!active) return;
        clearStoredToken();
        setToken(null);
        setUser(null);
        if (error?.response?.status === 401) {
          setSessionMessage(
            error?.response?.data?.message || "Your session has expired. Please log in again."
          );
        } else {
          setSessionMessage(
            getApiErrorMessage(error, "Unable to verify your session. Please log in again.")
          );
        }
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginApi(credentials);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setSessionMessage("");
    return data;
  }, []);

  const register = useCallback(async (details) => {
    const data = await registerApi(details);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setSessionMessage("");
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await logoutApi();
      }
    } catch {
      // Clear local session even if the backend logout request fails
    } finally {
      clearSession("");
    }
  }, [clearSession]);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage("");
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      initializing,
      sessionMessage,
      login,
      register,
      logout,
      clearSessionMessage,
    }),
    [user, token, initializing, sessionMessage, login, register, logout, clearSessionMessage]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
