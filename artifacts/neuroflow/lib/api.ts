import Constants from "expo-constants";
import { Platform } from "react-native";

function getApiBase(): string {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const hostname = window.location.hostname.replace(".expo.", ".");
    return `${window.location.protocol}//${hostname}/api`;
  }
  const extra = Constants.expoConfig?.extra as { apiUrl?: string } | undefined;
  return extra?.apiUrl ?? "http://localhost:80/api";
}

export const API_BASE = getApiBase();

export interface LoginResponse {
  token: string;
  usuario: {
    id: number;
    nome: string;
    email: string;
    dataNascimento: string | null;
    tipoUsuario: "Paciente" | "Responsavel" | "Clinico";
    diagnostico: string | null;
    pontuacaoGame: number | null;
  };
}

export async function apiLogin(
  email: string,
  senha: string,
): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? "Erro ao fazer login");
  return data as LoginResponse;
}

export async function apiGet<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? "Erro na requisição");
  return data as T;
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  token: string,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? "Erro na requisição");
  return data as T;
}
