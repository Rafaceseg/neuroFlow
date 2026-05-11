import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

import type { LoginResponse } from "@/lib/api";

const AUTH_KEY = "neuroflow_auth";

interface AuthState {
  token: string;
  usuario: LoginResponse["usuario"];
}

interface AuthContextValue {
  auth: AuthState | null;
  loading: boolean;
  login: (data: LoginResponse) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  auth: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(AUTH_KEY)
      .then((raw) => {
        if (raw) setAuth(JSON.parse(raw) as AuthState);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (data: LoginResponse) => {
    const state: AuthState = { token: data.token, usuario: data.usuario };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(state));
    setAuth(state);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ auth, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
