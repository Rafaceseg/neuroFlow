import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { ScreenContainer } from "@/components/ScreenContainer";
import { SoftCard } from "@/components/SoftCard";
import { useColors } from "@/hooks/useColors";

interface Professional {
  id: string;
  name: string;
  specialty: string;
  description: string;
  rating: number;
  price: string;
  social?: boolean;
  availability: string;
  initials: string;
  avatarColor: string;
  tags: string[];
}

const PROS: Professional[] = [
  {
    id: "1",
    name: "Dra. Camila Rocha",
    specialty: "Psicóloga",
    description:
      "Acolhimento gentil para adultos em processos de ansiedade e TDAH.",
    rating: 4.9,
    price: "R$ 180",
    social: true,
    availability: "Disponível hoje",
    initials: "CR",
    avatarColor: "#DDD0F0",
    tags: ["Psicólogo", "Adulto", "Online"],
  },
  {
    id: "2",
    name: "Dr. Felipe Martins",
    specialty: "Psiquiatra",
    description:
      "Avaliação cuidadosa e tratamento medicamentoso quando necessário.",
    rating: 4.8,
    price: "R$ 320",
    availability: "Próx: amanhã 14h",
    initials: "FM",
    avatarColor: "#BFE3E8",
    tags: ["Psiquiatra", "Adulto"],
  },
  {
    id: "3",
    name: "Dra. Juliana Prado",
    specialty: "Neurologista",
    description:
      "Especialista em neurodivergência, TDAH e funcionamento executivo.",
    rating: 5.0,
    price: "R$ 280",
    availability: "Disponível hoje",
    initials: "JP",
    avatarColor: "#C9E8DC",
    tags: ["Neurologista", "Adolescente", "Adulto"],
  },
  {
    id: "4",
    name: "Dra. Renata Lima",
    specialty: "Psicóloga Infantil",
    description:
      "Terapia lúdica para crianças com afeto e respeito ao seu tempo.",
    rating: 4.9,
    price: "Valor social",
    social: true,
    availability: "Próx: sex 10h",
    initials: "RL",
    avatarColor: "#F5DC8A",
    tags: ["Psicólogo", "Infantil"],
  },
];

const FILTERS = [
  "Todos",
  "Psicólogo",
  "Psiquiatra",
  "Neurologista",
  "Infantil",
  "Adolescente",
  "Adulto",
  "Online",
];

export default function ProfissionaisScreen() {
  const colors = useColors();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todos");

  const filtered = useMemo(() => {
    return PROS.filter((p) => {
      const matchFilter = filter === "Todos" || p.tags.includes(filter);
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.specialty.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });
  }, [query, filter]);

  return (
    <ScreenContainer>
      <Text style={[styles.title, { color: colors.foreground }]}>
        Profissionais disponíveis
      </Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Encontre apoio com acolhimento e praticidade.
      </Text>

      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <Feather name="search" size={18} color={colors.mutedForeground} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar profissional"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.searchInput, { color: colors.foreground }]}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginTop: 14 }}
        contentContainerStyle={styles.chipRow}
      >
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={({ pressed }) => [
                styles.filterChip,
                {
                  backgroundColor: active ? colors.softPurple : colors.card,
                  borderColor: active ? colors.softPurple : colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? "#fff" : colors.mutedForeground },
                ]}
              >
                {f}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ marginTop: 18 }}>
        {filtered.map((p) => (
          <SoftCard key={p.id} style={{ marginBottom: 14 }}>
            <View style={styles.cardHead}>
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: p.avatarColor },
                ]}
              >
                <Text style={styles.avatarText}>{p.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: colors.foreground }]}>
                  {p.name}
                </Text>
                <Text style={[styles.specialty, { color: colors.softPurple }]}>
                  {p.specialty}
                </Text>
              </View>
              <View style={styles.ratingBox}>
                <Feather name="star" size={14} color="#E8B86A" />
                <Text style={[styles.ratingText, { color: colors.foreground }]}>
                  {p.rating.toFixed(1)}
                </Text>
              </View>
            </View>

            <Text
              style={[styles.description, { color: colors.mutedForeground }]}
            >
              {p.description}
            </Text>

            <View style={styles.metaRow}>
              <View
                style={[
                  styles.availBadge,
                  {
                    backgroundColor: p.availability.includes("hoje")
                      ? colors.mint
                      : colors.secondary,
                  },
                ]}
              >
                <View
                  style={[
                    styles.availDot,
                    {
                      backgroundColor: p.availability.includes("hoje")
                        ? "#3F7765"
                        : colors.softPurple,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.availText,
                    {
                      color: p.availability.includes("hoje")
                        ? "#234A3D"
                        : colors.softPurple,
                    },
                  ]}
                >
                  {p.availability}
                </Text>
              </View>
              <Text style={[styles.price, { color: colors.foreground }]}>
                {p.price}
              </Text>
            </View>

            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/agendar",
                  params: {
                    name: p.name,
                    specialty: p.specialty,
                    initials: p.initials,
                  },
                })
              }
              style={({ pressed }) => [
                styles.bookBtn,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={styles.bookText}>Agendar</Text>
              <Feather name="arrow-right" size={16} color="#fff" />
            </Pressable>
          </SoftCard>
        ))}

        {filtered.length === 0 && (
          <SoftCard>
            <Text
              style={{
                color: colors.mutedForeground,
                textAlign: "center",
                fontFamily: "Inter_400Regular",
                paddingVertical: 16,
              }}
            >
              Nenhum profissional encontrado.
            </Text>
          </SoftCard>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.4 },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
    marginBottom: 22,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 18,
    height: 50,
    borderRadius: 999,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  chipRow: {
    gap: 8,
    paddingRight: 22,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "Inter_600SemiBold",
    color: "#4A4660",
    fontSize: 14,
  },
  name: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  specialty: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 2 },
  ratingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  description: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
  },
  availBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  availDot: { width: 6, height: 6, borderRadius: 999 },
  availText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  price: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 999,
    marginTop: 16,
  },
  bookText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
});
