"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { User } from "@/src/models/User";
import { authClient } from "@/src/services/authClient";
import { API_BASE_URL, fetchCsrfToken } from "@/src/services/httpClient";
import { normalizeUser } from "@/src/services/normalizers";

type AuthState = {
  user: User | null;
  loading: boolean;
  isAuthLoading: boolean;
  login: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<boolean>;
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
  logout: () => Promise<void>;
  refreshUser: (user: User | null) => void;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const login = useCallback(
    async (email: string, password: string, rememberMe?: boolean) => {
      setLoading(true);
      try {
        const result = await authClient.login({ email, password, rememberMe });
        setUser(result.user ?? null);
        return result.ok;
      } finally {
        setLoading(false);
      }
    },
    []
  );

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
    try {
      const result = await authClient.register(payload);
      return result;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await authClient.logout();
    setUser(null);
  }, []);

  const refreshUser = useCallback((updated: User | null) => {
    setUser(updated);
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAuthLoading, login, logout, register, refreshUser }),
    [user, loading, isAuthLoading, login, logout, register, refreshUser]
  );

  useEffect(() => {
    const bootstrap = async () => {
      setIsAuthLoading(true);
      try {
        await fetchCsrfToken();
      } catch (err) {
        console.warn("CSRF bootstrap failed", err);
      }

      try {
        const res = await fetch(`${API_BASE_URL}/auth/me`, { credentials: "include" });
        if (res.ok) {
          const payload = (await res.json()) as { user?: User };
          if (payload.user) {
            const normalized = normalizeUser(payload.user);
            setUser(normalized);
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        console.warn("Session bootstrap failed", err);
        setUser(null);
      } finally {
        setIsAuthLoading(false);
      }
    };

    void bootstrap();
  }, []);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
