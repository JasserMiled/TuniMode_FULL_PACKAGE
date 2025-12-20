"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { User } from "@/src/models/User";
import { authClient } from "@/src/services/authClient";

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (payload: {
    fullName?: string;
    name?: string;
    profileName?: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: "seller" | "client";
    phone: string;
    address?: string;
    businessName?: string;
    dateOfBirth?: string;
  }) => Promise<{ ok: boolean; message?: string }>;
  logout: () => void;
  refreshUser: (user: User | null) => void;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(authClient.user ?? null);
  const [token, setToken] = useState<string | null>(authClient.token ?? null);
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    const ok = await authClient.login({ email, password });
    setUser(authClient.user ?? null);
    setToken(authClient.token ?? null);
    setLoading(false);
    return ok;
  }, []);

  const register = useCallback(async (payload: {
    fullName?: string;
    name?: string;
    profileName?: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: "seller" | "client";
    phone: string;
    address?: string;
    businessName?: string;
    dateOfBirth?: string;
  }) => {
    setLoading(true);
    const result = await authClient.register(payload);
    setLoading(false);
    return result;
  }, []);

  const logout = useCallback(() => {
    authClient.logout();
    setUser(null);
    setToken(null);
  }, []);

  const refreshUser = useCallback((updated: User | null) => {
    setUser(updated);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, logout, register, refreshUser }),
    [user, token, loading, login, logout, register, refreshUser]
  );

  useEffect(() => {
    if (token && user) {
      authClient.setAuth(token, user);
    }
  }, [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
