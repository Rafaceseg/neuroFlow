import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { WaveBackground } from "@/components/WaveBackground";
import { useColors } from "@/hooks/useColors";

const TOTAL = 120; // seconds

type Phase = "Inspire" | "Segure" | "Expire";

const CYCLE: { phase: Phase; duration: number }[] = [
  { phase: "Inspire", duration: 4 },
  { phase: "Segure", duration: 4 },
  { phase: "Expire", duration: 6 },
];

export default function RespirarScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [running, setRunning] = useState(true);
  const [remaining, setRemaining] = useState(TOTAL);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseTime, setPhaseTime] = useState(CYCLE[0].duration);

  const scale = useRef(new Animated.Value(0.8)).current;
  const glow = useRef(new Animated.Value(0.5)).current;
  const ripple = useRef(new Animated.Value(0)).current;

  const animationRef = useRef<Animated.CompositeAnimation | null>(null);
  const rippleRef = useRef<Animated.CompositeAnimation | null>(null);

  // Idle ripple loop
  useEffect(() => {
    rippleRef.current = Animated.loop(
      Animated.timing(ripple, {
        toValue: 1,
        duration: 4000,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    );
    rippleRef.current.start();
    return () => rippleRef.current?.stop();
  }, [ripple]);

  // Drive breathing animation per phase
  useEffect(() => {
    if (!running) {
      animationRef.current?.stop();
      return;
    }

    const phase = CYCLE[phaseIdx];
    let toScale = 0.8;
    let toGlow = 0.4;
    if (phase.phase === "Inspire") {
      toScale = 1.25;
      toGlow = 0.9;
    } else if (phase.phase === "Segure") {
      toScale = 1.25;
      toGlow = 0.9;
    } else {
      toScale = 0.8;
      toGlow = 0.4;
    }

    animationRef.current = Animated.parallel([
      Animated.timing(scale, {
        toValue: toScale,
        duration: phase.duration * 1000,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(glow, {
        toValue: toGlow,
        duration: phase.duration * 1000,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
    animationRef.current.start();
  }, [phaseIdx, running, scale, glow]);

  // Tick every second
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) return 0;
        return r - 1;
      });
      setPhaseTime((pt) => {
        if (pt <= 1) {
          setPhaseIdx((i) => (i + 1) % CYCLE.length);
          return CYCLE[(phaseIdx + 1) % CYCLE.length].duration;
        }
        return pt - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, phaseIdx]);

  // Stop when finished
  useEffect(() => {
    if (remaining === 0) {
      setRunning(false);
    }
  }, [remaining]);

  const reset = () => {
    setRemaining(TOTAL);
    setPhaseIdx(0);
    setPhaseTime(CYCLE[0].duration);
    setRunning(true);
    scale.setValue(0.8);
    glow.setValue(0.4);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const phase = CYCLE[phaseIdx].phase;
  const progress = ((TOTAL - remaining) / TOTAL) * 100;

  const rippleScale = ripple.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.6],
  });
  const rippleOpacity = ripple.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.4, 0.18, 0],
  });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <WaveBackground />

      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 12, paddingHorizontal: 22 },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.closeBtn,
            {
              backgroundColor: colors.card,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Feather name="x" size={20} color={colors.foreground} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={{ alignItems: "center", paddingHorizontal: 28 }}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Respire por 2 minutos
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Acalme sua mente, antes de começar
          </Text>
        </View>

        <View style={styles.orbWrap}>
          <Animated.View
            style={[
              styles.ripple,
              {
                backgroundColor: colors.lilac,
                transform: [{ scale: rippleScale }],
                opacity: rippleOpacity,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.glow,
              {
                backgroundColor: colors.softPurple,
                opacity: glow,
                transform: [{ scale: scale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.orb,
              {
                backgroundColor: colors.card,
                transform: [{ scale: scale }],
                shadowColor: colors.softPurple,
              },
            ]}
          >
            <Text style={[styles.phaseText, { color: colors.softPurple }]}>
              {phase}
            </Text>
            <Text style={[styles.phaseTime, { color: colors.mutedForeground }]}>
              {phaseTime}s
            </Text>
          </Animated.View>
        </View>

        <View style={styles.bottomArea}>
          <View
            style={[styles.progressTrack, { backgroundColor: colors.muted }]}
          >
            <View
              style={[
                styles.progressFill,
                { backgroundColor: colors.softPurple, width: `${progress}%` },
              ]}
            />
          </View>
          <Text style={[styles.timer, { color: colors.foreground }]}>
            {formatTime(remaining)}
          </Text>

          <View style={styles.controls}>
            <Pressable
              onPress={reset}
              style={({ pressed }) => [
                styles.controlBtn,
                {
                  backgroundColor: colors.card,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Feather name="refresh-cw" size={20} color={colors.foreground} />
            </Pressable>

            <Pressable
              onPress={() => setRunning((r) => !r)}
              style={({ pressed }) => [
                styles.playBtn,
                {
                  backgroundColor: colors.softPurple,
                  opacity: pressed ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <Feather
                name={running ? "pause" : "play"}
                size={26}
                color="#fff"
              />
            </Pressable>

            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.controlBtn,
                {
                  backgroundColor: colors.card,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Feather name="check" size={20} color={colors.foreground} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7C6AAE",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: 60,
    paddingTop: 12,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 6,
  },
  orbWrap: {
    alignItems: "center",
    justifyContent: "center",
    height: 320,
  },
  ripple: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 999,
  },
  glow: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 999,
  },
  orb: {
    width: 200,
    height: 200,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.3,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  phaseText: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.4,
  },
  phaseTime: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    marginTop: 4,
  },
  bottomArea: {
    paddingHorizontal: 32,
    alignItems: "center",
  },
  progressTrack: {
    height: 6,
    width: "100%",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 999 },
  timer: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    marginTop: 14,
    letterSpacing: 1,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    marginTop: 24,
  },
  controlBtn: {
    width: 52,
    height: 52,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7C6AAE",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7C6AAE",
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
});
