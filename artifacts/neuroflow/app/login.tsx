import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { WaveBackground } from "@/components/WaveBackground";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";
import { apiLogin } from "@/lib/api";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !senha) {
      setError("Preencha e-mail e senha.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await apiLogin(trimmedEmail, senha);
      await login(data);
      router.replace("/(tabs)/inicio");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <WaveBackground />

      <View
        style={[
          styles.container,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View style={styles.logoArea}>
          <Image
            source={require("@/assets/images/neuroflow-logo.png")}
            resizeMode="contain"
            style={styles.logo}
          />
          <View style={styles.titleRow}>
            <Text style={[styles.titleNeuro, { color: colors.foreground }]}>Neuro</Text>
            <Text style={[styles.titleFlow, { color: colors.primary }]}>Flow</Text>
          </View>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            Seu fluxo mental, no seu ritmo.
          </Text>
        </View>

        <View style={styles.formArea}>
          <Text style={[styles.welcome, { color: colors.foreground }]}>
            Bem-vindo de volta
          </Text>

          <View style={styles.fields}>
            <View
              style={[
                styles.inputWrapper,
                { backgroundColor: colors.card, borderColor: error && !email ? "#E57373" : colors.border },
                Platform.OS === "web" && webInputShadow,
              ]}
            >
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

            <View
              style={[
                styles.inputWrapper,
                styles.inputRow,
                { backgroundColor: colors.card, borderColor: error && !senha ? "#E57373" : colors.border },
                Platform.OS === "web" && webInputShadow,
              ]}
            >
              <TextInput
                placeholder="Senha"
                placeholderTextColor={colors.mutedForeground}
                value={senha}
                onChangeText={(v) => { setSenha(v); setError(null); }}
                secureTextEntry={!senhaVisivel}
                style={[styles.input, styles.inputFlex, { color: colors.foreground }]}
              />
              <Pressable onPress={() => setSenhaVisivel(!senhaVisivel)} hitSlop={8}>
                {senhaVisivel ? (
                  <EyeOff size={18} color={colors.mutedForeground} strokeWidth={1.8} />
                ) : (
                  <Eye size={18} color={colors.mutedForeground} strokeWidth={1.8} />
                )}
              </Pressable>
            </View>

            {error ? (
              <View style={[styles.errorBox, { backgroundColor: "#FFF0F0", borderColor: "#FFCCCC" }]}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable style={styles.forgotRow}>
              <Text style={[styles.forgotText, { color: colors.primary }]}>
                Esqueceu a senha?
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleLogin}
            disabled={loading}
            style={({ pressed }) => [
              styles.enterBtn,
              { opacity: pressed || loading ? 0.85 : 1 },
            ]}
          >
            <LinearGradient
              colors={["#9ED0C9", "#C5B4E3"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.enterGradient}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.enterLabel}>Entrar</Text>
              )}
            </LinearGradient>
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>ou</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.googleBtn,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.88 : 1 },
              Platform.OS === "web" && webInputShadow,
            ]}
          >
            <View style={styles.googleInner}>
              <LinearGradient
                colors={["#4285F4", "#EA4335"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.googleIconBg}
              >
                <Text style={styles.googleLetter}>G</Text>
              </LinearGradient>
              <Text style={[styles.googleText, { color: colors.foreground }]}>
                Entrar com o Google
              </Text>
            </View>
          </Pressable>

          <View style={styles.footerRow}>
            <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
              Ainda não tem conta?{" "}
            </Text>
            <Pressable>
              <Text style={[styles.footerLink, { color: colors.primary }]}>Criar conta</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const webInputShadow = {
  boxShadow: "0 1px 2px rgba(124,106,174,0.04), 0 4px 12px rgba(124,106,174,0.07)",
} as unknown as object;

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 28, justifyContent: "space-between" },
  logoArea: { alignItems: "center", gap: 4 },
  logo: { width: 120, height: 120 },
  titleRow: { flexDirection: "row", marginTop: 4 },
  titleNeuro: { fontSize: 30, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  titleFlow: { fontSize: 30, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  tagline: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20, marginTop: 2 },
  formArea: { gap: 16 },
  welcome: { fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 4 },
  fields: { gap: 12 },
  inputWrapper: { borderRadius: 16, borderWidth: 1.5, paddingHorizontal: 18, height: 56, justifyContent: "center" },
  inputRow: { flexDirection: "row", alignItems: "center" },
  input: { fontSize: 15, fontFamily: "Inter_400Regular" },
  inputFlex: { flex: 1 },
  errorBox: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 10 },
  errorText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#C0392B", textAlign: "center" },
  forgotRow: { alignItems: "flex-end" },
  forgotText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  enterBtn: { borderRadius: 999, overflow: "hidden" },
  enterGradient: { height: 56, alignItems: "center", justifyContent: "center" },
  enterLabel: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  googleBtn: { borderRadius: 16, borderWidth: 1.5, height: 56, justifyContent: "center", alignItems: "center" },
  googleInner: { flexDirection: "row", alignItems: "center", gap: 12 },
  googleIconBg: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  googleLetter: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 14 },
  googleText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  footerRow: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  footerText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  footerLink: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
