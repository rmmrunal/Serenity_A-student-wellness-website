import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api, setAuthToken } from "../lib/api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("serenity_token"));
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  const loadProfile = useCallback(async () => {
    if (!token) {
      setUser(null);
      setReady(true);
      return;
    }
    try {
      const { data } = await api.get("/api/user/profile");
      setUser(data);
    } catch (e) {
      setUser(null);
      localStorage.removeItem("serenity_token");
      setToken(null);
    } finally {
      setReady(true);
    }
  }, [token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const login = useCallback(async ({ email, password }) => {
    const { data } = await api.post("/api/auth/login", { email, password });
    localStorage.setItem("serenity_token", data.token);
    setToken(data.token);
    toast.success("Login successful");
  }, []);

  const register = useCallback(async ({ name, email, password, anonymous }) => {
    const payload = { name, email, password, anonymous };
    const { data } = await api.post("/api/auth/register", payload);
    localStorage.setItem("serenity_token", data.token);
    setToken(data.token);
    toast.success("Account created");
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("serenity_token");
    setToken(null);
    setUser(null);
    toast("Logged out");
  }, []);

  const value = useMemo(
    () => ({ token, user, ready, login, register, logout, isAuthenticated: !!token }),
    [token, user, ready, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

