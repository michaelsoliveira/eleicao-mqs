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
  clearSession,
  getAccessToken,
  getPapel,
  setAccessToken,
  setPapel,
} from "@/lib/auth";
import type { Papel, TokenResponse } from "@/types/api";

interface AuthContextValue {
  token: string | null;
  papel: Papel | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (resposta: TokenResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [papel, setPapelState] = useState<Papel | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setToken(getAccessToken());
    setPapelState(getPapel());
    setIsLoading(false);
  }, []);

  const login = useCallback((resposta: TokenResponse) => {
    setAccessToken(resposta.access_token);
    setPapel(resposta.papel);
    setToken(resposta.access_token);
    setPapelState(resposta.papel);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setPapelState(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      papel,
      isAuthenticated: Boolean(token),
      isLoading,
      login,
      logout,
    }),
    [token, papel, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
}
