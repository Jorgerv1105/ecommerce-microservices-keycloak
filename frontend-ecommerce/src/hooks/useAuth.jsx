import React, { createContext, useContext, useMemo, useState } from "react";
import { clearToken, getToken, setToken } from "../services/api.js";
import { loginPrueba } from "../services/authService.js";

const USER_KEY = "auth_user";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken());
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const login = async (username, password) => {
    const res = await loginPrueba(username, password);
    setToken(res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user || null));
    setTokenState(res.token);
    setUser(res.user || null);
    return res;
  };

  const logout = () => {
    clearToken();
    localStorage.removeItem(USER_KEY);
    setTokenState(null);
    setUser(null);
  };

  const value = useMemo(() => ({ token, user, login, logout }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
