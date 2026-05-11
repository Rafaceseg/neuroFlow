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

  if (!res.ok) {
    throw new Error(data?.error ?? "Erro ao fazer login");
  }

  return data as LoginResponse;
}
