import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "gradient";
  size?: "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  iconLeft?: React.ReactNode;
}

export function AppButton({
  label,
  onPress,
  variant = "primary",
  size = "lg",
  loading,
  disabled,
  style,
  iconLeft,
}: AppButtonProps) {
  const colors = useColors();

  const heights = { md: 48, lg: 58 };
  const height = heights[size];

  const variantStyle = (() => {
    switch (variant) {
      case "secondary":
        return {
          backgroundColor: colors.secondary,
          color: colors.secondaryForeground,
          border: "transparent",
        };
      case "ghost":
        return {
          backgroundColor: "transparent",
          color: colors.primary,
          border: colors.border,
        };
      case "gradient":
        return {
          backgroundColor: colors.softPurple,
          color: "#FFFFFF",
          border: "transparent",
        };
      default:
        return {
          backgroundColor: colors.primary,
          color: colors.primaryForeground,
          border: "transparent",
        };
    }
  })();

  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [
        styles.button,
        {
          height,
          backgroundColor: variantStyle.backgroundColor,
          borderColor: variantStyle.border,
          borderWidth: variant === "ghost" ? 1.5 : 0,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        variant !== "ghost" && styles.shadow,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.color} />
      ) : (
        <View style={styles.row}>
          {iconLeft}
          <Text style={[styles.label, { color: variantStyle.color }]}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  label: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.2,
  },
  shadow: {
    shadowColor: "#7C6AAE",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
});
