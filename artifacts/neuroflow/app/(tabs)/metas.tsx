import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/ScreenContainer";
import { SoftCard } from "@/components/SoftCard";
import { useColors } from "@/hooks/useColors";

interface Goal {
  id: string;
  label: string;
  progress: number;
  total: number;
  icon: keyof typeof Feather.glyphMap;
  color: string;
}

const initialGoals: Goal[] = [
  { id: "1", label: "Ler 10 minutos por dia", progress: 4, total: 7, icon: "book", color: "#B4A3D9" },
  { id: "2", label: "Beber 2L de água", progress: 6, total: 7, icon: "droplet", color: "#7BB8C7" },
  { id: "3", label: "Caminhar pela manhã", progress: 3, total: 7, icon: "wind", color: "#85C8A8" },
  { id: "4", label: "Meditar antes de dormir", progress: 2, total: 7, icon: "moon", color: "#D49A6A" },
];

export default function MetasScreen() {
  const colors = useColors();
  const [goals, setGoals] = useState(initialGoals);

  const tick = (id: string) =>
    setGoals((g) =>
      g.map((x) =>
        x.id === id
          ? { ...x, progress: Math.min(x.total, x.progress + 1) }
          : x,
      ),
    );

  return (
    <ScreenContainer>
      <Text style={[styles.title, { color: colors.foreground }]}>Metas</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Pequenos passos, grandes resultados.
      </Text>

      <SoftCard
        background={colors.secondary}
        style={{ marginTop: 24 }}
      >
        <Text style={[styles.summaryLabel, { color: colors.softPurple }]}>
          ESTA SEMANA
        </Text>
        <Text style={[styles.summaryValue, { color: colors.foreground }]}>
          15 de 28 cumpridas
        </Text>
        <View style={styles.summaryBar}>
          <View
            style={[
              styles.summaryFill,
              { backgroundColor: colors.softPurple, width: "53%" },
            ]}
          />
        </View>
        <Text style={[styles.summaryFooter, { color: colors.mutedForeground }]}>
          Continue assim, você está indo muito bem.
        </Text>
      </SoftCard>

      {goals.map((g) => {
        const pct = (g.progress / g.total) * 100;
        return (
          <SoftCard key={g.id} style={{ marginTop: 14 }}>
            <View style={styles.goalRow}>
              <View
                style={[
                  styles.goalIcon,
                  { backgroundColor: g.color + "22" },
                ]}
              >
                <Feather name={g.icon} size={18} color={g.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.goalLabel, { color: colors.foreground }]}>
                  {g.label}
                </Text>
                <Text
                  style={[styles.goalSub, { color: colors.mutedForeground }]}
                >
                  {g.progress} de {g.total} dias
                </Text>
              </View>
              <Pressable
                onPress={() => tick(g.id)}
                style={({ pressed }) => [
                  styles.tickBtn,
                  {
                    backgroundColor:
                      g.progress >= g.total ? colors.mint : colors.muted,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Feather
                  name={g.progress >= g.total ? "check" : "plus"}
                  size={16}
                  color={
                    g.progress >= g.total ? "#3F7765" : colors.mutedForeground
                  }
                />
              </Pressable>
            </View>
            <View style={styles.goalBar}>
              <View
                style={[
                  styles.goalFill,
                  { backgroundColor: g.color, width: `${pct}%` },
                ]}
              />
            </View>
          </SoftCard>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.4 },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
  },
  summaryValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginTop: 6,
  },
  summaryBar: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.6)",
    marginTop: 14,
    overflow: "hidden",
  },
  summaryFill: { height: "100%", borderRadius: 999 },
  summaryFooter: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 12,
  },
  goalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  goalIcon: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  goalLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  goalSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  tickBtn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  goalBar: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "#F1ECF8",
    marginTop: 14,
    overflow: "hidden",
  },
  goalFill: { height: "100%", borderRadius: 999 },
});
