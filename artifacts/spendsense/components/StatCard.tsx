import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";

interface StatCardProps {
  label: string;
  amount: number;
  subtitle?: string;
  highlight?: boolean;
  color?: string;
}

function formatAmount(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

export function StatCard({
  label,
  amount,
  subtitle,
  highlight = false,
  color,
}: StatCardProps) {
  const colors = useColors();
  const cardColor = color || (highlight ? colors.primary : colors.card);
  const textColor = highlight ? colors.primaryForeground : colors.foreground;
  const mutedColor = highlight ? "rgba(255,255,255,0.7)" : colors.mutedForeground;

  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        animStyle,
        styles.card,
        {
          backgroundColor: cardColor,
          borderRadius: colors.radius,
          borderColor: highlight ? "transparent" : colors.border,
          borderWidth: highlight ? 0 : 1,
        },
      ]}
    >
      <Text style={[styles.label, { color: mutedColor }]}>{label}</Text>
      <Text style={[styles.amount, { color: textColor }]}>
        {formatAmount(amount)}
      </Text>
      {subtitle && (
        <Text style={[styles.subtitle, { color: mutedColor }]}>{subtitle}</Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  amount: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
});
