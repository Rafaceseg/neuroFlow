import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { WaveBackground } from "@/components/WaveBackground";
import { useColors } from "@/hooks/useColors";
import { supabase } from "@/lib/supabase";
import type { TipoUsuario } from "@/types";

const TIPOS: { key: TipoUsuario; label: string; desc: string }[] = [
  { key: "Paciente", label: "Paciente", desc: "Acompanho minha saúde mental" },
  { key: "Responsavel", label: "Responsável", desc: "Cuido de alguém com TDAH" },
  { key: "Clinico", label: "Clínico", desc: "Profissional de saúde" },
];

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [tipoUsuario, setTipoUsuario] = useState<TipoUsuario>("Paciente");
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [confirmarVisivel, setConfirmarVisivel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  const handleRegister = async () => {
    const trimmedNome = nome.trim();
    const trimmedEmail = email.trim();

    if (!trimmedNome || !trimmedEmail || !senha || !confirmarSenha) {
      setError("Preencha todos os campos.");
      return;
    }
    if (senha.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (senha !== confirmarSenha) {
      setError("As senhas não coincidem.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: senha,
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      const userId = data.session?.user.id ?? data.user?.id;
      if (!userId) {
        setEmailSent(true);
        return;
      }

      const { error: insertError } = await supabase.from("usuarios").insert({
        id: userId,
        nome: trimmedNome,
        tipo_usuario: tipoUsuario,
      });

      if (insertError) {
        setError("Conta criada mas perfil falhou. Tente fazer login.");
        return;
      }

      if (tipoUsuario === "Paciente") {
        await supabase.from("paciente").insert({ id: userId });
      } else if (tipoUsuario === "Responsavel") {
        await supabase.from("responsavel").insert({ id: userId });
      } else if (tipoUsuario === "Clinico") {
        await supabase.from("clinico").insert({ id: userId });
      }

      if (data.session) {
        router.replace("/(tabs)/inicio");
      } else {
        setEmailSent(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <WaveBackground />
        <View style={[styles.emailSentBox, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}>
          <View style={[styles.emailIcon, { backgroundColor: colors.mint }]}>
            <Text style={styles.emailIconText}>✉️</Text>
          </View>
          <Text style={[styles.emailSentTitle, { color: colors.foreground }]}>
            Verifique seu e-mail
          </Text>
          <Text style={[styles.emailSentSub, { color: colors.mutedForeground }]}>
            Enviamos um link de confirmação para{"\n"}
            <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>
              {email}
            </Text>
          </Text>
          <Pressable
            onPress={() => router.replace("/login")}
            style={({ pressed }) => [
              styles.backToLoginBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={styles.backToLoginText}>Ir para o Login</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <WaveBackground />

      <View style={[styles.headerRow, { paddingTop: insets.top + 12, paddingHorizontal: 24 }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={({ pressed }) => [styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
        >
          <ArrowLeft size={18} color={colors.foreground} strokeWidth={2} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Criar conta</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Comece sua jornada de autocuidado
        </Text>

        <View style={styles.fields}>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              placeholder="Nome completo"
              placeholderTextColor={colors.mutedForeground}
              value={nome}
              onChangeText={(v) => { setNome(v); setError(null); }}
              autoCapitalize="words"
              style={[styles.input, { color: colors.foreground }]}
            />
          </View>

          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              placeholder="E-mail"
              placeholderTextColor={colors.mutedForeground}
              value={email}
              onChangeText={(v) => { setEmail(v); setError(null); }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={[styles.input, { color: colors.foreground }]}
            />
          </View>

          <View style={[styles.inputWrapper, styles.inputRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              placeholder="Senha"
              placeholderTextColor={colors.mutedForeground}
              value={senha}
              onChangeText={(v) => { setSenha(v); setError(null); }}
              secureTextEntry={!senhaVisivel}
              style={[styles.input, styles.inputFlex, { color: colors.foreground }]}
            />
            <Pressable onPress={() => setSenhaVisivel(!senhaVisivel)} hitSlop={8}>
              {senhaVisivel
                ? <EyeOff size={18} color={colors.mutedForeground} strokeWidth={1.8} />
                : <Eye size={18} color={colors.mutedForeground} strokeWidth={1.8} />}
            </Pressable>
          </View>

          <View style={[styles.inputWrapper, styles.inputRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              placeholder="Confirmar senha"
              placeholderTextColor={colors.mutedForeground}
              value={confirmarSenha}
              onChangeText={(v) => { setConfirmarSenha(v); setError(null); }}
              secureTextEntry={!confirmarVisivel}
              style={[styles.input, styles.inputFlex, { color: colors.foreground }]}
            />
            <Pressable onPress={() => setConfirmarVisivel(!confirmarVisivel)} hitSlop={8}>
              {confirmarVisivel
                ? <EyeOff size={18} color={colors.mutedForeground} strokeWidth={1.8} />
                : <Eye size={18} color={colors.mutedForeground} strokeWidth={1.8} />}
            </Pressable>
          </View>
        </View>

        <Text style={[styles.tipoLabel, { color: colors.foreground }]}>
          Perfil de acesso
        </Text>
        <View style={styles.tipoGrid}>
          {TIPOS.map((t) => {
            const active = tipoUsuario === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTipoUsuario(t.key)}
                style={({ pressed }) => [
                  styles.tipoCard,
                  {
                    backgroundColor: active ? colors.secondary : colors.card,
                    borderColor: active ? colors.softPurple : colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={[styles.tipoTitle, { color: active ? colors.softPurple : colors.foreground }]}>
                  {t.label}
                </Text>
                <Text style={[styles.tipoDesc, { color: colors.mutedForeground }]}>
                  {t.desc}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {error && (
          <View style={[styles.errorBox, { backgroundColor: "#FFF0F0", borderColor: "#FFCCCC" }]}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Pressable
          onPress={handleRegister}
          disabled={loading}
          style={({ pressed }) => [styles.submitBtn, { opacity: pressed || loading ? 0.85 : 1 }]}
        >
          <LinearGradient
            colors={["#9ED0C9", "#C5B4E3"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.submitGradient}
          >
            {loading
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={styles.submitLabel}>Criar conta</Text>}
          </LinearGradient>
        </Pressable>

        <View style={styles.footerRow}>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            Já tem conta?{" "}
          </Text>
          <Pressable onPress={() => router.replace("/login")}>
            <Text style={[styles.footerLink, { color: colors.primary }]}>Entrar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 8 },
  backBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  scroll: { paddingHorizontal: 28, paddingTop: 16, gap: 16 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", marginBottom: 8 },
  fields: { gap: 12 },
  inputWrapper: { borderRadius: 16, borderWidth: 1.5, paddingHorizontal: 18, height: 56, justifyContent: "center" },
  inputRow: { flexDirection: "row", alignItems: "center" },
  input: { fontSize: 15, fontFamily: "Inter_400Regular" },
  inputFlex: { flex: 1 },
  tipoLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  tipoGrid: { gap: 10 },
  tipoCard: { borderRadius: 16, borderWidth: 1.5, paddingHorizontal: 18, paddingVertical: 14, gap: 2 },
  tipoTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  tipoDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  errorBox: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 10 },
  errorText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#C0392B", textAlign: "center" },
  submitBtn: { borderRadius: 999, overflow: "hidden", marginTop: 8 },
  submitGradient: { height: 56, alignItems: "center", justifyContent: "center" },
  submitLabel: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  footerRow: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  footerText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  footerLink: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  emailSentBox: { flex: 1, paddingHorizontal: 28, alignItems: "center", justifyContent: "center", gap: 20 },
  emailIcon: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  emailIconText: { fontSize: 36 },
  emailSentTitle: { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  emailSentSub: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  backToLoginBtn: { borderRadius: 999, paddingHorizontal: 32, paddingVertical: 16, marginTop: 8 },
  backToLoginText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
