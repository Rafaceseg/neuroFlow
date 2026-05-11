import { Book, Check, Droplet, Moon, Plus, Wind } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/ScreenContainer";
import { SoftCard } from "@/components/SoftCard";
import { useColors } from "@/hooks/useColors";

interface GoalDef {
  id: string;
  label: string;
  total: number;
  Icon: LucideIcon;
  color: string;
}

interface GoalProgress {
  id: string;
  progress: number;
}

const GOAL_DEFS: GoalDef[] = [
  { id: "1", label: "Ler 10 minutos por dia", total: 7, Icon: Book, color: "#B4A3D9" },
  { id: "2", label: "Beber 2L de água", total: 7, Icon: Droplet, color: "#7BB8C7" },
  { id: "3", label: "Caminhar pela manhã", total: 7, Icon: Wind, color: "#85C8A8" },
  { id: "4", label: "Meditar antes de dormir", total: 7, Icon: Moon, color: "#D49A6A" },
];

const INITIAL_PROGRESS: GoalProgress[] = [
  { id: "1", progress: 4 },
  { id: "2", progress: 6 },
  { id: "3", progress: 3 },
  { id: "4", progress: 2 },
];

export default function MetasScreen() {
  const colors = useColors();
  const [progresses, setProgresses] = useState<GoalProgress[]>(INITIAL_PROGRESS);

  const tick = (id: string) =>
    setProgresses((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const def = GOAL_DEFS.find((d) => d.id === id);
        return { ...p, progress: Math.min(def?.total ?? p.progress, p.progress + 1) };
      }),
    );

  return (
    <ScreenContainer>
      <Text style={[styles.title, { color: colors.foreground }]}>Metas</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Pequenos passos, grandes resultados.
      </Text>

      <SoftCard background={colors.secondary} style={{ marginTop: 24 }}>
        <Text style={[styles.summaryLabel, { color: colors.softPurple }]}>
          ESTA SEMANA
        </Text>
        <Text style={[styles.summaryValue, { color: colors.foreground }]}>
          15 de 28 cumpridas
        </Text>
        <View style={styles.summaryBar}>
          <View style={[styles.summaryFill, { backgroundColor: colors.softPurple, width: "53%" }]} />
        </View>
        <Text style={[styles.summaryFooter, { color: colors.mutedForeground }]}>
          Continue assim, você está indo muito bem.
        </Text>
      </SoftCard>

      {GOAL_DEFS.map((def) => {
        const p = progresses.find((x) => x.id === def.id) ?? { progress: 0 };
        const pct = (p.progress / def.total) * 100;
        const done = p.progress >= def.total;
        const GoalIcon = def.Icon;
        return (
          <SoftCard key={def.id} style={{ marginTop: 14 }}>
            <View style={styles.goalRow}>
              <View style={[styles.goalIcon, { backgroundColor: def.color + "22" }]}>
                <GoalIcon size={18} color={def.color} strokeWidth={1.8} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.goalLabel, { color: colors.foreground }]}>
                  {def.label}
                </Text>
                <Text style={[styles.goalSub, { color: colors.mutedForeground }]}>
                  {p.progress} de {def.total} dias
                </Text>
              </View>
              <Pressable
                onPress={() => tick(def.id)}
                style={({ pressed }) => [
                  styles.tickBtn,
                  { backgroundColor: done ? colors.mint : colors.muted, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                {done ? (
                  <Check size={16} color="#3F7765" strokeWidth={2.5} />
                ) : (
                  <Plus size={16} color={colors.mutedForeground} strokeWidth={2} />
                )}
              </Pressable>
            </View>
            <View style={styles.goalBar}>
              <View style={[styles.goalFill, { backgroundColor: def.color, width: `${pct}%` }]} />
            </View>
          </SoftCard>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.4 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 6 },
  summaryLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1 },
  summaryValue: { fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 6 },
  summaryBar: { height: 8, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.6)", marginTop: 14, overflow: "hidden" },
  summaryFill: { height: "100%", borderRadius: 999 },
  summaryFooter: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 12 },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  goalIcon: { width: 40, height: 40, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  goalLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  goalSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  tickBtn: { width: 36, height: 36, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  goalBar: { height: 6, borderRadius: 999, backgroundColor: "#F1ECF8", marginTop: 14, overflow: "hidden" },
  goalFill: { height: "100%", borderRadius: 999 },
});
