import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SoftCard } from "@/components/SoftCard";
import { WaveBackground } from "@/components/WaveBackground";
import { useColors } from "@/hooks/useColors";

export default function PerfilScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <WaveBackground />

      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Meu Perfil
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.avatarIconBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
            Platform.OS === "web" && webShadow,
          ]}
        >
          <Feather name="user" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <SoftCard style={styles.mainCard} padding={0}>
          <View style={styles.mainCardInner}>
            <View
              style={[
                styles.avatarCircle,
                { backgroundColor: colors.lilac },
              ]}
            >
              <Feather name="user" size={52} color={colors.primary} />
            </View>

            <Text style={[styles.userName, { color: colors.foreground }]}>
              Arthur Costa
            </Text>

            <View style={styles.tagsRow}>
              <View
                style={[
                  styles.tag,
                  { backgroundColor: "#FFF1DD" },
                ]}
              >
                <Text style={[styles.tagText, { color: "#B07A3A" }]}>
                  Paciente - Menor
                </Text>
              </View>
            </View>

            <View style={styles.tagsRow}>
              <View
                style={[
                  styles.tag,
                  { backgroundColor: colors.aqua },
                ]}
              >
                <Text style={[styles.tagText, { color: colors.tint }]}>
                  8 anos - TDAH
                </Text>
              </View>
            </View>
          </View>
        </SoftCard>

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Trocar de perfil
        </Text>

        <SoftCard style={styles.switchCard} padding={16}>
          <View style={styles.switchCardInner}>
            <View
              style={[
                styles.switchAvatar,
                { backgroundColor: colors.mint },
              ]}
            >
              <Feather name="user" size={28} color={colors.tint} />
            </View>

            <View style={styles.switchInfo}>
              <Text style={[styles.switchName, { color: colors.foreground }]}>
                Beatriz Costa
              </Text>
              <View style={styles.tagsRow}>
                <View
                  style={[
                    styles.tagSmall,
                    { backgroundColor: colors.mint },
                  ]}
                >
                  <Text style={[styles.tagTextSmall, { color: colors.tint }]}>
                    Responsável
                  </Text>
                </View>
              </View>
              <Text
                style={[styles.switchSubtitle, { color: colors.mutedForeground }]}
              >
                Mãe
              </Text>
            </View>

            <Feather
              name="chevron-right"
              size={18}
              color={colors.mutedForeground}
            />
          </View>
        </SoftCard>

        <Pressable
          style={({ pressed }) => [
            styles.addCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.88 : 1,
            },
            Platform.OS === "web" && webShadow,
          ]}
        >
          <View
            style={[
              styles.addIconCircle,
              { backgroundColor: colors.secondary },
            ]}
          >
            <Feather name="plus" size={22} color={colors.primary} />
          </View>
          <View style={styles.addTextArea}>
            <Text style={[styles.addTitle, { color: colors.foreground }]}>
              Adicionar novo perfil
            </Text>
            <Text
              style={[styles.addSubtitle, { color: colors.mutedForeground }]}
            >
              Conecte ou crie outro perfil
            </Text>
          </View>
        </Pressable>
      </ScrollView>

      <View
        style={[
          styles.tabBar,
          {
            bottom: insets.bottom + 20,
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
          Platform.OS === "web" && webTabShadow,
        ]}
      >
        <Pressable
          style={styles.tabItem}
          onPress={() => router.replace("/(tabs)/inicio")}
        >
          <Feather name="home" size={20} color={colors.mutedForeground} />
          <Text style={[styles.tabLabel, { color: colors.mutedForeground }]}>
            Início
          </Text>
        </Pressable>

        <Pressable
          style={styles.tabItem}
          onPress={() => router.replace("/(tabs)/diario")}
        >
          <Feather name="book-open" size={20} color={colors.mutedForeground} />
          <Text style={[styles.tabLabel, { color: colors.mutedForeground }]}>
            Diário
          </Text>
        </Pressable>

        <Pressable
          style={styles.tabItem}
          onPress={() => router.replace("/(tabs)/metas")}
        >
          <Feather name="target" size={20} color={colors.mutedForeground} />
          <Text style={[styles.tabLabel, { color: colors.mutedForeground }]}>
            Metas
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const webShadow = {
  boxShadow:
    "0 1px 2px rgba(124,106,174,0.04), 0 8px 24px rgba(124,106,174,0.07)",
} as unknown as object;

const webTabShadow = {
  boxShadow:
    "0 2px 6px rgba(124,106,174,0.10), 0 12px 28px rgba(124,106,174,0.14)",
} as unknown as object;

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    position: "relative",
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  avatarIconBtn: {
    position: "absolute",
    right: 24,
    bottom: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 16,
  },
  mainCard: {
    alignItems: "center",
    borderRadius: 26,
    overflow: "hidden",
  },
  mainCardInner: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 24,
    gap: 10,
    width: "100%",
  },
  avatarCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  userName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  tagsRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
  },
  tagText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginTop: 8,
  },
  switchCard: {
    borderRadius: 20,
  },
  switchCardInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  switchAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  switchInfo: {
    flex: 1,
    gap: 4,
  },
  switchName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  tagSmall: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  tagTextSmall: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  switchSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  addCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    paddingVertical: 16,
    paddingHorizontal: 18,
    shadowColor: "#7C6AAE",
    shadowOpacity: 0.06,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  addIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  addTextArea: {
    gap: 2,
  },
  addTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  addSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  tabBar: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    borderRadius: 28,
    borderWidth: 1,
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 16,
    justifyContent: "space-around",
    shadowColor: "#7C6AAE",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  tabItem: {
    alignItems: "center",
    gap: 3,
    flex: 1,
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
});
