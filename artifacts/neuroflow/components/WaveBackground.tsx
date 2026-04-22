import React from "react";
import { StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";

export function WaveBackground() {
  const colors = useColors();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View
        style={[
          styles.blob,
          {
            backgroundColor: colors.lilac,
            top: -120,
            right: -100,
            width: 300,
            height: 300,
            opacity: 0.45,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            backgroundColor: colors.aqua,
            top: 80,
            left: -120,
            width: 260,
            height: 260,
            opacity: 0.4,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            backgroundColor: colors.mint,
            bottom: -140,
            right: -90,
            width: 320,
            height: 320,
            opacity: 0.35,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            backgroundColor: colors.secondary,
            bottom: 120,
            left: -100,
            width: 240,
            height: 240,
            opacity: 0.5,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: "absolute",
    borderRadius: 999,
  },
});
