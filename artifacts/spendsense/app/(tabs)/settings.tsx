import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useTransactions } from "@/contexts/TransactionContext";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { parseSampleSmsMessages } from "@/utils/smsParser";

interface SettingRowProps {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  destructive?: boolean;
  isLast?: boolean;
}

function SettingRow({ icon, label, value, onPress, rightElement, destructive, isLast }: SettingRowProps) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[
        styles.row,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
      onPress={onPress}
      disabled={!onPress && !rightElement}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.rowIcon,
          {
            backgroundColor: destructive ? "#FEF2F2" : colors.emeraldSurface,
            borderRadius: 8,
          },
        ]}
      >
        <Feather
          name={icon as any}
          size={16}
          color={destructive ? "#EF4444" : colors.primary}
        />
      </View>
      <Text
        style={[
          styles.rowLabel,
          { color: destructive ? "#EF4444" : colors.foreground },
        ]}
      >
        {label}
      </Text>
      {value && (
        <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>
          {value}
        </Text>
      )}
      {rightElement && <View style={styles.rowRight}>{rightElement}</View>}
      {onPress && !rightElement && (
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      )}
    </TouchableOpacity>
  );
}

function SettingGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.group}>
      <Text style={[styles.groupTitle, { color: colors.mutedForeground }]}>
        {title}
      </Text>
      <View
        style={[
          styles.groupCard,
          {
            backgroundColor: colors.card,
            borderRadius: colors.radius,
            borderColor: colors.border,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { clearAll, addTransactions, transactions } = useTransactions();
  const { hasSmsPermission, setSmsPermissionGranted } = useOnboarding();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Math.max(insets.bottom, Platform.OS === "web" ? 34 : 0) + 90;

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all your tracked transactions. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear Data",
          style: "destructive",
          onPress: async () => {
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            }
            await clearAll();
          },
        },
      ]
    );
  };

  const handleToggleSms = async (val: boolean) => {
    await setSmsPermissionGranted(val);
    if (val) {
      const sampleTxs = parseSampleSmsMessages();
      addTransactions(sampleTxs);
    }
  };

  const privacyPolicy = `UPI Tracker Privacy Policy

UPI Tracker reads transaction SMS messages to detect expenses. We:

• Only access SMS from bank senders (HDFC, SBI, ICICI, etc.)
• Extract only: amount, merchant, and date
• NEVER store full SMS content
• NEVER upload data to any server
• Store all data locally on your device only
• Do not share data with any third party

Your financial data is yours and stays on your device.`;

  const handlePrivacyPolicy = () => {
    Alert.alert("Privacy Policy", privacyPolicy, [{ text: "Close" }]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPadding }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topPadding + 12 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
      </View>

      <View
        style={[
          styles.statsCard,
          {
            backgroundColor: colors.primary,
            borderRadius: colors.radius,
            marginHorizontal: 20,
            marginBottom: 20,
          },
        ]}
      >
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{transactions.length}</Text>
            <Text style={styles.statLabel}>Transactions</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: "rgba(255,255,255,0.2)" }]} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              ₹{transactions
                .filter((t) => t.type === "debit")
                .reduce((s, t) => s + t.amount, 0)
                .toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </Text>
            <Text style={styles.statLabel}>Total Tracked</Text>
          </View>
        </View>
      </View>

      <SettingGroup title="SMS Access">
        <SettingRow
          icon="message-square"
          label="Auto-track from SMS"
          rightElement={
            <Switch
              value={!!hasSmsPermission}
              onValueChange={handleToggleSms}
              trackColor={{ false: colors.border, true: colors.emeraldLight }}
              thumbColor={hasSmsPermission ? colors.primary : colors.mutedForeground}
            />
          }
          isLast
        />
      </SettingGroup>

      <SettingGroup title="Privacy">
        <SettingRow
          icon="file-text"
          label="Privacy Policy"
          onPress={handlePrivacyPolicy}
        />
        <SettingRow
          icon="trash-2"
          label="Clear All Data"
          onPress={handleClearData}
          destructive
          isLast
        />
      </SettingGroup>

      <SettingGroup title="About">
        <SettingRow icon="info" label="Version" value="1.0.0" isLast={false} />
        <SettingRow icon="shield" label="Data stored" value="On-device only" isLast={false} />
        <SettingRow icon="server" label="Backend" value="None" isLast />
      </SettingGroup>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
          UPI Tracker — Privacy-first expense tracking
        </Text>
        <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
          No account required. No data uploaded.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  statsCard: {
    padding: 20,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
  },
  statDivider: {
    width: 1,
    height: 36,
  },
  group: {
    marginHorizontal: 20,
    marginBottom: 20,
    gap: 8,
  },
  groupTitle: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    paddingLeft: 4,
  },
  groupCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  rowIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  rowLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  rowValue: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  rowRight: {
    flexShrink: 0,
  },
  footer: {
    alignItems: "center",
    paddingVertical: 12,
    gap: 4,
  },
  footerText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
