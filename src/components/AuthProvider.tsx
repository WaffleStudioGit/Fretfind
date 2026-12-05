"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  fetchAuthStatus,
  loginAccount,
  logoutAccount,
  registerAccount,
  type AuthUser,
} from "@/lib/auth-api";
import { migrateLocalSavesToCloud } from "@/lib/saves";
import { pullPracticeCloud, syncPracticeCloud } from "@/lib/practice-store";

type AuthContextValue = {
  ready: boolean;
  dbAvailable: boolean;
  user: AuthUser | null;
  refresh: () => Promise<void>;
  login: (login: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; message?: string }>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [dbAvailable, setDbAvailable] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  const refresh = useCallback(async () => {
    const status = await fetchAuthStatus();
    setDbAvailable(status.db);
    setUser(status.user);
    setReady(true);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (loginName: string, password: string) => {
    const res = await loginAccount({ login: loginName, password });
    if (!res.ok || !res.user) {
      return { ok: false, message: res.message || "Login failed." };
    }
    setUser(res.user);
    setDbAvailable(true);
    await migrateLocalSavesToCloud();
    await pullPracticeCloud(true);
    await syncPracticeCloud(true);
    return { ok: true };
  }, []);

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      const res = await registerAccount({ username, email, password });
      if (!res.ok || !res.user) {
        return { ok: false, message: res.message || "Could not create account." };
      }
      setUser(res.user);
      setDbAvailable(true);
      await migrateLocalSavesToCloud();
      await pullPracticeCloud(true);
      await syncPracticeCloud(true);
      return { ok: true };
    },
    [],
  );

  const logout = useCallback(async () => {
    await logoutAccount();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ ready, dbAvailable, user, refresh, login, register, logout }),
    [ready, dbAvailable, user, refresh, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
