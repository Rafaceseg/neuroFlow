import React, { createContext, useContext, useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";
import type { AuthState, TipoUsuario, UsuarioProfile } from "@/types";

interface AuthContextValue {
  auth: AuthState | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  auth: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

async function fetchUsuarioProfile(
  userId: string,
  email: string,
): Promise<UsuarioProfile> {
  const { data: u, error } = await supabase
    .from("usuarios")
    .select("id, nome, data_nascimento, tipo_usuario, foto_url, status")
    .eq("id", userId)
    .single();

  if (error || !u) throw new Error("Perfil não encontrado");
  if ((u as any).status === "pendente") throw new Error("conta_pendente");
  if ((u as any).status === "rejeitado") throw new Error("conta_rejeitada");

  let diagnostico: string | null = null;
  let pontuacaoGame: number | null = null;

  if ((u.tipo_usuario as TipoUsuario) === "Paciente") {
    const { data: p } = await supabase
      .from("paciente")
      .select("diagnostico, pontuacao_game")
      .eq("id", userId)
      .single();
    diagnostico = p?.diagnostico ?? null;
    pontuacaoGame = p?.pontuacao_game ?? null;
  }

  return {
    id: u.id,
    nome: u.nome,
    email,
    dataNascimento: u.data_nascimento ?? null,
    tipoUsuario: u.tipo_usuario as TipoUsuario,
    diagnostico,
    pontuacaoGame,
    fotoUrl: (u as any).foto_url ?? null,
    status: ((u as any).status ?? "ativo") as import("@/types").StatusUsuario,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        try {
          const usuario = await fetchUsuarioProfile(
            session.user.id,
            session.user.email ?? "",
          );
          setAuth({ token: session.access_token, usuario });
        } catch {
          setAuth(null);
        }
      } else {
        setAuth(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(error.message);
  };

  const logout = async () => {
    await supabase.auth.signOut();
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
