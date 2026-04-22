import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AppButton } from "@/components/AppButton";
import { ScreenContainer } from "@/components/ScreenContainer";
import { SoftCard } from "@/components/SoftCard";
import { useColors } from "@/hooks/useColors";

interface Goal {
  id: string;
  label: string;
  done: boolean;
}

const initialGoals: Goal[] = [
  { id: "1", label: "Estudar 2h", done: true },
  { id: "2", label: "Caminhar 30 min", done: true },
  { id: "3", label: "Dormir melhor", done: false },
  { id: "4", label: "Meditar", done: false },
];

const emotions = [
  { key: "feliz", label: "Feliz", icon: "smile" as const, color: "#F5C572" },
  { key: "ansioso", label: "Ansioso", icon: "alert-circle" as const, color: "#D49A6A" },
  { key: "cansado", label: "Cansado", icon: "moon" as const, color: "#B4A3D9" },
  { key: "calmo", label: "Calmo", icon: "cloud" as const, color: "#7BB8C7" },
  { key: "frustrado", label: "Frustrado", icon: "cloud-rain" as const, color: "#A78BBE" },
  { key: "motivado", label: "Motivado", icon: "sun" as const, color: "#E8B86A" },
];

export default function DiarioScreen() {
  const colors = useColors();
  const [goals, setGoals] = useState(initialGoals);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const toggle = (id: string) =>
    setGoals((g) =>
      g.map((x) => (x.id === id ? { ...x, done: !x.done } : x)),
    );

  const register = () => {
    if (!selected) return;
    setConfirmed(true);
    setTimeout(() => {
      setOpen(false);
      setConfirmed(false);
      setSelected(null);
    }, 1400);
  };

  return (
    <ScreenContainer>
      <Text style={[styles.title, { color: colors.foreground }]}>
        Diário emocional
      </Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Organize sua rotina com leveza.
      </Text>

      <SoftCard style={{ marginTop: 24 }}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>
          Metas da semana
        </Text>
        {goals.map((g) => (
          <Pressable
            key={g.id}
            onPress={() => toggle(g.id)}
            style={styles.checklistItem}
          >
            <View
              style={[
                styles.checkbox,
                {
                  backgroundColor: g.done ? colors.primary : "transparent",
                  borderColor: g.done ? colors.primary : colors.border,
                },
              ]}
            >
              {g.done && <Feather name="check" size={14} color="#fff" />}
            </View>
            <Text
              style={[
                styles.checklistText,
                {
                  color: g.done ? colors.mutedForeground : colors.foreground,
                  textDecorationLine: g.done ? "line-through" : "none",
                },
              ]}
            >
              {g.label}
            </Text>
          </Pressable>
        ))}
      </SoftCard>

      <SoftCard
        background={colors.mint}
        style={{ marginTop: 18 }}
      >
        <View style={styles.suggestionHeader}>
          <View style={[styles.tagDot, { backgroundColor: "#3F7765" }]} />
          <Text style={[styles.suggestionTag, { color: "#3F7765" }]}>
            Sugestão NeuroFlow
          </Text>
        </View>
        <Text style={[styles.suggestionText, { color: "#234A3D" }]}>
          Percebemos que você teve alguns dias cansativos. Que tal um momento de
          respiração agora?
        </Text>
      </SoftCard>

      <SoftCard style={{ marginTop: 18 }}>
        <View style={styles.levelRow}>
          <View
            style={[styles.levelBadge, { backgroundColor: colors.secondary }]}
          >
            <Feather name="award" size={20} color={colors.softPurple} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.levelTitle, { color: colors.foreground }]}>
              Iniciante
            </Text>
            <Text style={[styles.levelSub, { color: colors.mutedForeground }]}>
              Registre suas emoções pela primeira vez
            </Text>
          </View>
        </View>
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { backgroundColor: colors.softPurple, width: "30%" },
            ]}
          />
        </View>
      </SoftCard>

      <View style={{ marginTop: 24 }}>
        <AppButton
          label="Registrar emoção"
          variant="primary"
          iconLeft={<Feather name="edit-3" size={18} color="#fff" />}
          onPress={() => setOpen(true)}
        />
      </View>

      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setOpen(false)}
        >
          <Pressable
            style={[styles.sheet, { backgroundColor: colors.background }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.sheetHandle} />
            {confirmed ? (
              <View style={styles.confirmBox}>
                <View
                  style={[
                    styles.confirmIcon,
                    { backgroundColor: colors.mint },
                  ]}
                >
                  <Feather name="check" size={28} color="#3F7765" />
                </View>
                <Text style={[styles.confirmText, { color: colors.foreground }]}>
                  Emoção registrada
                </Text>
              </View>
            ) : (
              <>
                <Text
                  style={[styles.sheetTitle, { color: colors.foreground }]}
                >
                  Como você se sente?
                </Text>
                <Text
                  style={[styles.sheetSub, { color: colors.mutedForeground }]}
                >
                  Escolha uma emoção para registrar agora
                </Text>
                <View style={styles.emotionGrid}>
                  {emotions.map((e) => {
                    const isSel = selected === e.key;
                    return (
                      <Pressable
                        key={e.key}
                        onPress={() => setSelected(e.key)}
                        style={({ pressed }) => [
                          styles.emotionChip,
                          {
                            backgroundColor: isSel
                              ? e.color + "33"
                              : colors.card,
                            borderColor: isSel ? e.color : colors.border,
                            opacity: pressed ? 0.85 : 1,
                          },
                        ]}
                      >
                        <Feather name={e.icon} size={20} color={e.color} />
                        <Text
                          style={[
                            styles.emotionLabel,
                            { color: colors.foreground },
                          ]}
                        >
                          {e.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <View style={{ marginTop: 24 }}>
                  <AppButton
                    label="Salvar"
                    variant="gradient"
                    disabled={!selected}
                    onPress={register}
                  />
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
  },
  cardTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  checklistText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  suggestionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  tagDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  suggestionTag: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  suggestionText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    lineHeight: 22,
  },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 16,
  },
  levelBadge: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  levelTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  levelSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  progressBarTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "#ECE7F5",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 999,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(45,42,61,0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
  },
  sheetHandle: {
    width: 44,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#D6CFE6",
    alignSelf: "center",
    marginBottom: 18,
  },
  sheetTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  sheetSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
    marginBottom: 20,
  },
  emotionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  emotionChip: {
    flexBasis: "30%",
    flexGrow: 1,
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1.5,
  },
  emotionLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  confirmBox: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 18,
  },
  confirmIcon: {
    width: 72,
    height: 72,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
});
