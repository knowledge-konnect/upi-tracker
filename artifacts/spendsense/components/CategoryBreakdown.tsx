import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { CATEGORIES } from "@/constants/categories";
import type { Category } from "@/constants/categories";
import { useColors } from "@/hooks/useColors";

interface CategoryTotal {
  category: Category;
  amount: number;
  count: number;
}

interface CategoryBreakdownProps {
  breakdown: CategoryTotal[];
  totalMonthly: number;
}

function formatAmount(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

export function CategoryBreakdown({
  breakdown,
  totalMonthly,
}: CategoryBreakdownProps) {
  const colors = useColors();

  if (breakdown.length === 0) return null;

  const top = breakdown.slice(0, 5);

  return (
    <View style={styles.container}>
      <View style={styles.barRow}>
        {top.map((item) => {
          const pct = totalMonthly > 0 ? item.amount / totalMonthly : 0;
          const cat = CATEGORIES[item.category];
          return (
            <View
              key={item.category}
              style={[
                styles.barSegment,
                {
                  flex: Math.max(pct, 0.04),
                  backgroundColor: cat.color,
                },
              ]}
            />
          );
        })}
      </View>

      <View style={styles.list}>
        {top.map((item) => {
          const cat = CATEGORIES[item.category];
          const pct =
            totalMonthly > 0 ? ((item.amount / totalMonthly) * 100).toFixed(0) : "0";

          return (
            <View key={item.category} style={styles.row}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: cat.bg, borderRadius: 8 },
                ]}
              >
                <Feather name={cat.icon as any} size={13} color={cat.color} />
              </View>
              <Text
                style={[styles.label, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {cat.label}
              </Text>
              <View style={styles.right}>
                <Text style={[styles.amount, { color: colors.foreground }]}>
                  {formatAmount(item.amount)}
                </Text>
                <Text style={[styles.pct, { color: colors.mutedForeground }]}>
                  {pct}%
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  barRow: {
    flexDirection: "row",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    gap: 2,
  },
  barSegment: {
    borderRadius: 4,
  },
  list: {
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  label: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  amount: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  pct: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    minWidth: 30,
    textAlign: "right",
  },
});
