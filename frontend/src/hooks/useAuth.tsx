import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { api } from "../api/client";

interface AuthCtx {
  phone: string | null;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [phone, setPhone] = useState<string | null>(
    () => localStorage.getItem("phone")
  );

  const login = useCallback(async (phone: string, password: string) => {
    const tokens = await api.auth.login(phone, password);
    localStorage.setItem("access_token", tokens.access);
    localStorage.setItem("refresh_token", tokens.refresh);
    localStorage.setItem("phone", tokens.phone);
    setPhone(tokens.phone);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("phone");
    setPhone(null);
  }, []);

  return <Ctx.Provider value={{ phone, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
