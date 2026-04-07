import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryBreakdown } from "@/components/CategoryBreakdown";
import { EmptyState } from "@/components/EmptyState";
import { StatCard } from "@/components/StatCard";
import { TransactionCard } from "@/components/TransactionCard";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { useTransactions } from "@/contexts/TransactionContext";
import { useColors } from "@/hooks/useColors";

function getMonthName(): string {
  return new Date().toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    totalMonthly,
    totalToday,
    totalWeekly,
    recentTransactions,
    categoryBreakdown,
  } = useTransactions();
  const { hasSmsPermission } = useOnboarding();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding =
    Math.max(insets.bottom, Platform.OS === "web" ? 34 : 0) + 90;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPadding }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topPadding + 12 }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {getGreeting()}
          </Text>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Your Spending
          </Text>
        </View>
        {!hasSmsPermission && (
          <TouchableOpacity
            style={[
              styles.smsAlert,
              {
                backgroundColor: colors.emeraldSurface,
                borderRadius: 12,
              },
            ]}
            onPress={() => router.push("/permission")}
          >
            <Feather name="alert-circle" size={14} color={colors.primary} />
            <Text style={[styles.smsAlertText, { color: colors.primary }]}>
              Enable SMS
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <Animated.View
        entering={FadeInDown.duration(500).springify()}
        style={[
          styles.mainCard,
          { backgroundColor: colors.primary, borderRadius: colors.radius },
        ]}
      >
        <Text style={styles.mainCardLabel}>Monthly Total</Text>
        <Text style={styles.mainCardMonth}>{getMonthName()}</Text>
        <Text style={styles.mainCardAmount}>
          ₹
          {totalMonthly.toLocaleString("en-IN", {
            maximumFractionDigits: 0,
          })}
        </Text>
        <View style={styles.mainCardBadge}>
          <Feather
            name="trending-up"
            size={12}
            color="rgba(255,255,255,0.8)"
          />
          <Text style={styles.mainCardBadgeText}>Tracked automatically</Text>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.duration(500).delay(100).springify()}
        style={styles.statsRow}
      >
        <StatCard label="Today" amount={totalToday} subtitle="Expenses today" />
        <StatCard
          label="This Week"
          amount={totalWeekly}
          subtitle="Last 7 days"
        />
      </Animated.View>

      {categoryBreakdown.length > 0 && (
        <Animated.View
          entering={FadeInDown.duration(500).delay(150).springify()}
          style={styles.section}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Spending by Category
          </Text>
          <View
            style={[
              styles.categoryCard,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius,
                borderColor: colors.border,
              },
            ]}
          >
            <CategoryBreakdown
              breakdown={categoryBreakdown}
              totalMonthly={totalMonthly}
            />
          </View>
        </Animated.View>
      )}

      <Animated.View
        entering={FadeInDown.duration(500).delay(200).springify()}
        style={styles.sectionHeader}
      >
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Recent Transactions
        </Text>
        {recentTransactions.length > 0 && (
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/transactions")}
          >
            <Text style={[styles.seeAll, { color: colors.primary }]}>
              See all
            </Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      <Animated.View
        entering={FadeInDown.duration(500).delay(300).springify()}
        style={styles.transactionList}
      >
        {recentTransactions.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No transactions yet"
            description={
              hasSmsPermission
                ? "New bank and UPI SMS will automatically appear here"
                : "Enable SMS access to automatically track your expenses"
            }
          />
        ) : (
          recentTransactions.map((tx) => (
            <TransactionCard key={tx.id} transaction={tx} compact />
          ))
        )}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  smsAlert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  smsAlertText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  mainCard: {
    marginHorizontal: 20,
    padding: 22,
    marginBottom: 12,
    gap: 4,
  },
  mainCardLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.7)",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  mainCardMonth: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.6)",
    marginBottom: 4,
  },
  mainCardAmount: {
    fontSize: 40,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  mainCardBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
  },
  mainCardBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
  },
  statsRow: {
    flexDirection: "row",
    marginHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 20,
    gap: 10,
  },
  categoryCard: {
    padding: 16,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  seeAll: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  transactionList: {
    paddingHorizontal: 20,
  },
});
