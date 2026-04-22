import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/AppButton";
import { ScreenContainer } from "@/components/ScreenContainer";
import { SoftCard } from "@/components/SoftCard";
import { useColors } from "@/hooks/useColors";

type MoodKey = "cansado" | "neutro" | "bem" | "motivado";

interface Mood {
  key: MoodKey;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  bg: string;
  fg: string;
}

export default function InicioScreen() {
  const colors = useColors();
  const router = useRouter();
  const [selectedMood, setSelectedMood] = useState<MoodKey>("bem");

  const moods: Mood[] = [
    { key: "cansado", label: "Cansado", icon: "moon", bg: colors.lilac, fg: "#5C4F7A" },
    { key: "neutro", label: "Neutro", icon: "meh", bg: colors.cream, fg: "#7A6A2E" },
    { key: "bem", label: "Bem", icon: "smile", bg: colors.mint, fg: "#3F7765" },
    { key: "motivado", label: "Motivado", icon: "sun", bg: colors.softYellow, fg: "#7A6420" },
  ];

  return (
    <ScreenContainer>
      <View style={styles.greetingRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.hello, { color: colors.foreground }]}>
            Bom dia, Maria
          </Text>
          <Text style={[styles.helloSub, { color: colors.mutedForeground }]}>
            Como você está se sentindo hoje?
          </Text>
        </View>
        <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
          <Feather name="user" size={22} color={colors.softPurple} />
        </View>
      </View>

      <View style={styles.moodGrid}>
        {moods.map((m) => {
          const active = selectedMood === m.key;
          return (
            <Pressable
              key={m.key}
              onPress={() => setSelectedMood(m.key)}
              style={({ pressed }) => [
                styles.moodChip,
                {
                  backgroundColor: m.bg,
                  borderColor: active ? m.fg : "transparent",
                  opacity: pressed ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <Feather name={m.icon} size={22} color={m.fg} />
              <Text style={[styles.moodLabel, { color: m.fg }]}>{m.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <SoftCard style={styles.cardSpacing}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>
          Seu dia
        </Text>
        <DayItem
          icon="check-circle"
          color={colors.softPurple}
          text="3 tarefas pendentes"
        />
        <DayItem icon="target" color={colors.primary} text="Meta: ler por 10 minutos" />
        <DayItem icon="droplet" color="#7BB8C7" text="Lembrete: beber água" />
      </SoftCard>

      <SoftCard style={styles.cardSpacing}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>
          Seu progresso
        </Text>
        <DayItem
          icon="trending-up"
          color="#D49A6A"
          text="3 dias registrando emoções"
        />
        <DayItem
          icon="bar-chart-2"
          color={colors.softPurple}
          text="Humor médio da semana: positivo"
        />
      </SoftCard>

      <View style={{ marginTop: 24 }}>
        <AppButton
          label="Respirar por 2 minutos"
          variant="gradient"
          iconLeft={<Feather name="wind" size={18} color="#fff" />}
          onPress={() => router.push("/respirar")}
        />
      </View>
    </ScreenContainer>
  );
}

function DayItem({
  icon,
  color,
  text,
}: {
  icon: keyof typeof Feather.glyphMap;
  color: string;
  text: string;
}) {
  const colors = useColors();
  return (
    <View style={styles.dayItem}>
      <View style={[styles.dayIcon, { backgroundColor: color + "22" }]}>
        <Feather name={icon} size={16} color={color} />
      </View>
      <Text style={[styles.dayText, { color: colors.foreground }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  hello: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.4,
  },
  helloSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  moodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 8,
  },
  moodChip: {
    flexBasis: "47%",
    flexGrow: 1,
    borderRadius: 22,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
  },
  moodLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  cardSpacing: {
    marginTop: 18,
  },
  cardTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 14,
  },
  dayItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  dayIcon: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
});
