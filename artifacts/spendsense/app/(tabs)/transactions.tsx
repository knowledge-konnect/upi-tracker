import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TransactionCard } from "@/components/TransactionCard";
import { EmptyState } from "@/components/EmptyState";
import { useColors } from "@/hooks/useColors";
import { useTransactions } from "@/contexts/TransactionContext";
import type { Transaction } from "@/contexts/TransactionContext";

type FilterType = "all" | "today" | "week" | "month";

const FILTER_OPTIONS: { label: string; value: FilterType }[] = [
  { label: "All", value: "all" },
  { label: "Today", value: "today" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
];

function getFilteredTransactions(
  transactions: Transaction[],
  filter: FilterType
): Transaction[] {
  const now = new Date();
  if (filter === "all") return transactions;

  const cutoff = new Date();
  if (filter === "today") {
    cutoff.setHours(0, 0, 0, 0);
  } else if (filter === "week") {
    cutoff.setDate(now.getDate() - 7);
  } else if (filter === "month") {
    cutoff.setDate(1);
    cutoff.setHours(0, 0, 0, 0);
  }
  return transactions.filter((t) => new Date(t.date) >= cutoff);
}

export default function TransactionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactions } = useTransactions();
  const [filter, setFilter] = useState<FilterType>("all");

  const filtered = getFilteredTransactions(transactions, filter);
  const totalFiltered = filtered
    .filter((t) => t.type === "debit")
    .reduce((sum, t) => sum + t.amount, 0);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Math.max(insets.bottom, Platform.OS === "web" ? 34 : 0) + 90;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPadding + 12 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Transactions
        </Text>
        {filtered.length > 0 && (
          <View style={[styles.totalBadge, { backgroundColor: colors.emeraldSurface, borderRadius: 8 }]}>
            <Text style={[styles.totalText, { color: colors.primary }]}>
              ₹{totalFiltered.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </Text>
            <Text style={[styles.totalLabel, { color: colors.primary }]}>spent</Text>
          </View>
        )}
      </View>

      <View style={[styles.filterBar]}>
        {FILTER_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  filter === opt.value ? colors.primary : colors.card,
                borderRadius: 20,
                borderColor:
                  filter === opt.value ? colors.primary : colors.border,
                borderWidth: 1,
              },
            ]}
            onPress={() => setFilter(opt.value)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.filterChipText,
                {
                  color:
                    filter === opt.value
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TransactionCard transaction={item} />}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPadding },
          filtered.length === 0 && { flex: 1 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="credit-card"
            title="No transactions"
            description={
              filter === "all"
                ? "Enable SMS access on the Home screen to start tracking expenses"
                : `No transactions found for the selected period`
            }
          />
        }
        ListHeaderComponent={
          filtered.length > 0 ? (
            <Text style={[styles.countLabel, { color: colors.mutedForeground }]}>
              {filtered.length} transaction{filtered.length !== 1 ? "s" : ""}
            </Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  totalBadge: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 3,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  totalText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  totalLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  filterBar: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  list: {
    paddingHorizontal: 20,
  },
  countLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 8,
  },
});
