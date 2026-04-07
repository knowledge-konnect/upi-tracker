import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import type { Transaction } from "@/contexts/TransactionContext";
import { useColors } from "@/hooks/useColors";

interface TransactionCardProps {
  transaction: Transaction;
  compact?: boolean;
}

function formatAmount(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${Math.floor(diffHours)}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function getMerchantIcon(merchant: string): { name: string; lib: "Feather" } {
  const lower = merchant.toLowerCase();
  if (lower.includes("swiggy") || lower.includes("zomato") || lower.includes("food"))
    return { name: "coffee", lib: "Feather" };
  if (lower.includes("amazon") || lower.includes("flipkart") || lower.includes("shop"))
    return { name: "shopping-bag", lib: "Feather" };
  if (lower.includes("ola") || lower.includes("uber") || lower.includes("rapido"))
    return { name: "navigation", lib: "Feather" };
  if (lower.includes("jio") || lower.includes("airtel") || lower.includes("bsnl"))
    return { name: "smartphone", lib: "Feather" };
  if (lower.includes("atm") || lower.includes("withdrawal"))
    return { name: "credit-card", lib: "Feather" };
  if (lower.includes("netflix") || lower.includes("hotstar") || lower.includes("spotify"))
    return { name: "play-circle", lib: "Feather" };
  if (lower.includes("irctc") || lower.includes("train") || lower.includes("rail"))
    return { name: "map", lib: "Feather" };
  if (lower.includes("bigbasket") || lower.includes("grofer") || lower.includes("grocery"))
    return { name: "package", lib: "Feather" };
  return { name: "arrow-up-right", lib: "Feather" };
}

export function TransactionCard({ transaction, compact = false }: TransactionCardProps) {
  const colors = useColors();
  const icon = getMerchantIcon(transaction.merchant);
  const isDebit = transaction.type === "debit";

  const initials = transaction.merchant
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderRadius: compact ? 12 : colors.radius,
          borderColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: isDebit ? "#FEF2F2" : "#ECFDF5",
            borderRadius: 12,
          },
        ]}
      >
        <Text style={[styles.initials, { color: isDebit ? "#EF4444" : colors.primary }]}>
          {initials}
        </Text>
      </View>

      <View style={styles.info}>
        <Text
          style={[styles.merchant, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {transaction.merchant}
        </Text>
        <View style={styles.metaRow}>
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
            {formatDate(transaction.date)}
          </Text>
          <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
            {transaction.source}
          </Text>
        </View>
      </View>

      <View style={styles.amountContainer}>
        <Text
          style={[
            styles.amount,
            { color: isDebit ? "#EF4444" : colors.primary },
          ]}
        >
          {isDebit ? "-" : "+"}{formatAmount(transaction.amount)}
        </Text>
        <View style={[styles.typeBadge, { backgroundColor: isDebit ? "#FEF2F2" : "#ECFDF5" }]}>
          <Feather
            name={isDebit ? "arrow-up-right" : "arrow-down-left"}
            size={10}
            color={isDebit ? "#EF4444" : colors.primary}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  initials: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  info: {
    flex: 1,
    gap: 3,
  },
  merchant: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  meta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  amountContainer: {
    alignItems: "flex-end",
    gap: 4,
  },
  amount: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  typeBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-end",
  },
});
