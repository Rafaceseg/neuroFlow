import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { WaveBackground } from "@/components/WaveBackground";
import { useColors } from "@/hooks/useColors";

export default function SplashScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const fade = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 2800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 2800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [fade, float]);

  const translateY = float.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <WaveBackground />

      <Animated.View
        style={[
          styles.center,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom + 32,
            opacity: fade,
          },
        ]}
      >
        <View style={styles.logoArea}>
          <Animated.View style={{ transform: [{ translateY }] }}>
            <View
              style={[
                styles.brainOuterGlow,
                { backgroundColor: colors.lilac },
              ]}
            />
            <View
              style={[
                styles.brainGlow,
                { backgroundColor: colors.aqua },
              ]}
            />
            <View
              style={[
                styles.brainCircle,
                { backgroundColor: colors.card },
              ]}
            >
              <Feather
                name="cpu"
                size={56}
                color={colors.softPurple}
              />
            </View>
          </Animated.View>

          <View style={styles.titleRow}>
            <Text style={[styles.titleNeuro, { color: colors.foreground }]}>
              Neuro
            </Text>
            <Text style={[styles.titleFlow, { color: colors.primary }]}>
              Flow
            </Text>
          </View>

          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Seu fluxo mental,{"\n"}no seu ritmo.
          </Text>
        </View>

        <View style={styles.buttonArea}>
          <AppButton
            label="Começar"
            onPress={() => router.replace("/inicio")}
            variant="gradient"
          />
          <Text style={[styles.footer, { color: colors.mutedForeground }]}>
            Bem-vindo(a) ao seu espaço de calma
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  brainOuterGlow: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 999,
    opacity: 0.35,
    top: -30,
    left: -30,
  },
  brainGlow: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 999,
    opacity: 0.5,
    top: -10,
    left: -10,
  },
  brainCircle: {
    width: 160,
    height: 160,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7C6AAE",
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  titleRow: {
    flexDirection: "row",
    marginTop: 40,
  },
  titleNeuro: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  titleFlow: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 24,
    marginTop: 4,
  },
  buttonArea: {
    width: "100%",
    alignItems: "center",
    gap: 16,
  },
  footer: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
