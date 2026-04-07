import { Feather } from "@expo/vector-icons";
import React, { useState, useMemo } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TransactionCard } from "@/components/TransactionCard";
import { EmptyState } from "@/components/EmptyState";
import { useColors } from "@/hooks/useColors";
import { useTransactions } from "@/contexts/TransactionContext";
import type { Transaction } from "@/contexts/TransactionContext";
import type { Category } from "@/constants/categories";
import { CATEGORIES } from "@/constants/categories";

type FilterType = "all" | "today" | "week" | "month";

const DATE_FILTER_OPTIONS: { label: string; value: FilterType }[] = [
  { label: "All", value: "all" },
  { label: "Today", value: "today" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
];

function getDateFiltered(txs: Transaction[], filter: FilterType): Transaction[] {
  if (filter === "all") return txs;
  const now = new Date();
  const cutoff = new Date();
  if (filter === "today") {
    cutoff.setHours(0, 0, 0, 0);
  } else if (filter === "week") {
    cutoff.setDate(now.getDate() - 7);
  } else if (filter === "month") {
    cutoff.setDate(1);
    cutoff.setHours(0, 0, 0, 0);
  }
  return txs.filter((t) => new Date(t.date) >= cutoff);
}

export default function TransactionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactions } = useTransactions();
  const [dateFilter, setDateFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const filtered = useMemo(() => {
    let result = getDateFiltered(transactions, dateFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.merchant.toLowerCase().includes(q) ||
          t.source.toLowerCase().includes(q) ||
          t.amount.toString().includes(q) ||
          (t.category && t.category.toLowerCase().includes(q))
      );
    }
    return result;
  }, [transactions, dateFilter, searchQuery]);

  const totalFiltered = filtered
    .filter((t) => t.type === "debit")
    .reduce((sum, t) => sum + t.amount, 0);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding =
    Math.max(insets.bottom, Platform.OS === "web" ? 34 : 0) + 90;

  const hasSearch = searchQuery.trim().length > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPadding + 12 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Transactions
        </Text>
        {filtered.length > 0 && !hasSearch && (
          <View
            style={[
              styles.totalBadge,
              { backgroundColor: colors.emeraldSurface, borderRadius: 8 },
            ]}
          >
            <Text style={[styles.totalText, { color: colors.primary }]}>
              ₹{totalFiltered.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </Text>
            <Text style={[styles.totalLabel, { color: colors.primary }]}>
              spent
            </Text>
          </View>
        )}
      </View>

      <View
        style={[
          styles.searchRow,
          {
            backgroundColor: searchFocused ? colors.card : colors.muted,
            borderRadius: 12,
            borderColor: searchFocused ? colors.primary : "transparent",
            borderWidth: 1.5,
          },
        ]}
      >
        <Feather
          name="search"
          size={16}
          color={searchFocused ? colors.primary : colors.mutedForeground}
        />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Search by merchant, amount..."
          placeholderTextColor={colors.mutedForeground}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {hasSearch && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Feather name="x" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterBar}>
        {DATE_FILTER_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  dateFilter === opt.value ? colors.primary : colors.card,
                borderRadius: 20,
                borderColor:
                  dateFilter === opt.value ? colors.primary : colors.border,
                borderWidth: 1,
              },
            ]}
            onPress={() => setDateFilter(opt.value)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.filterChipText,
                {
                  color:
                    dateFilter === opt.value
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
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <EmptyState
            icon={hasSearch ? "search" : "credit-card"}
            title={hasSearch ? "No results found" : "No transactions"}
            description={
              hasSearch
                ? `No transactions match "${searchQuery}"`
                : dateFilter === "all"
                ? "Enable SMS access on the Home screen to start tracking"
                : "No transactions in this period"
            }
          />
        }
        ListHeaderComponent={
          filtered.length > 0 ? (
            <Text
              style={[styles.countLabel, { color: colors.mutedForeground }]}
            >
              {filtered.length} transaction
              {filtered.length !== 1 ? "s" : ""}
              {hasSearch ? ` for "${searchQuery}"` : ""}
            </Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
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
