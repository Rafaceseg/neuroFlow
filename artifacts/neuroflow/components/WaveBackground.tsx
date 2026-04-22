import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";

export function WaveBackground() {
  const colors = useColors();

  const blobs: {
    colors: [string, string];
    size: number;
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
    opacity: number;
    rotate?: string;
  }[] = [
    {
      colors: [colors.lilac + "00", colors.lilac + "FF"],
      size: 460,
      top: -220,
      right: -180,
      opacity: 0.32,
    },
    {
      colors: [colors.aqua + "00", colors.aqua + "FF"],
      size: 380,
      top: 60,
      left: -200,
      opacity: 0.28,
    },
    {
      colors: [colors.mint + "00", colors.mint + "FF"],
      size: 520,
      bottom: -260,
      right: -180,
      opacity: 0.26,
    },
    {
      colors: [colors.secondary + "00", colors.secondary + "FF"],
      size: 360,
      bottom: 200,
      left: -160,
      opacity: 0.4,
    },
    {
      colors: [colors.softPurple + "00", colors.softPurple + "FF"],
      size: 280,
      top: "40%" as unknown as number,
      right: -140,
      opacity: 0.14,
    },
  ];

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {blobs.map((b, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            top: b.top,
            bottom: b.bottom,
            left: b.left,
            right: b.right,
            opacity: b.opacity,
          }}
        >
          <LinearGradient
            colors={b.colors}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{
              width: b.size,
              height: b.size,
              borderRadius: b.size,
            }}
          />
        </View>
      ))}
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.background, opacity: 0.35 },
        ]}
      />
    </View>
  );
}
