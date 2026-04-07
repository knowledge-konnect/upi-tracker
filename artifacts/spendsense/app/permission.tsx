import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { useTransactions } from "@/contexts/TransactionContext";
import { parseSampleSmsMessages } from "@/utils/smsParser";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const privacyPoints = [
  {
    icon: "message-square",
    text: "We read only financial SMS (UPI, bank alerts)",
    positive: true,
  },
  {
    icon: "x-circle",
    text: "We do NOT read personal messages",
    positive: false,
  },
  {
    icon: "database",
    text: "We only store amount, merchant & date — not SMS content",
    positive: true,
  },
  {
    icon: "wifi-off",
    text: "Your data never leaves your device",
    positive: true,
  },
];

export default function PermissionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { setSmsPermissionGranted } = useOnboarding();
  const { addTransactions } = useTransactions();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Math.max(insets.bottom, Platform.OS === "web" ? 34 : 0) + 16;

  const handleAllow = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    await setSmsPermissionGranted(true);

    const sampleTxs = parseSampleSmsMessages();
    addTransactions(sampleTxs);

    router.replace("/(tabs)/");
  };

  const handleSkip = async () => {
    await setSmsPermissionGranted(false);
    router.replace("/(tabs)/");
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: topPadding },
      ]}
    >
      <View style={styles.content}>
        <View style={[styles.mainIcon, { backgroundColor: colors.emeraldSurface, borderRadius: 28 }]}>
          <Feather name="shield" size={44} color={colors.primary} />
        </View>

        <View style={styles.headingBlock}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Your Privacy Matters
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            UPI Tracker needs SMS access to automatically detect your expenses.
            Here's exactly what we do and don't do.
          </Text>
        </View>

        <View
          style={[
            styles.privacyCard,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius,
              borderColor: colors.border,
            },
          ]}
        >
          {privacyPoints.map((point, idx) => (
            <View
              key={idx}
              style={[
                styles.privacyRow,
                idx < privacyPoints.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.privacyIconBg,
                  {
                    backgroundColor: point.positive ? colors.emeraldSurface : "#FEF2F2",
                    borderRadius: 8,
                  },
                ]}
              >
                <Feather
                  name={point.icon as any}
                  size={16}
                  color={point.positive ? colors.primary : "#EF4444"}
                />
              </View>
              <Text
                style={[styles.privacyText, { color: colors.foreground }]}
                numberOfLines={2}
              >
                {point.text}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.noteBox,
            { backgroundColor: colors.emeraldSurface, borderRadius: 12 },
          ]}
        >
          <Feather name="info" size={14} color={colors.primary} />
          <Text style={[styles.noteText, { color: colors.secondaryForeground }]}>
            On Android, we use the READ_SMS permission to scan for bank and UPI
            transaction SMS only.
          </Text>
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: bottomPadding }]}>
        <TouchableOpacity
          style={[
            styles.allowButton,
            {
              backgroundColor: colors.primary,
              borderRadius: colors.radius,
            },
          ]}
          onPress={handleAllow}
          activeOpacity={0.85}
        >
          <Feather name="check" size={18} color={colors.primaryForeground} />
          <Text style={[styles.allowText, { color: colors.primaryForeground }]}>
            Allow & Continue
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={[styles.skipText, { color: colors.mutedForeground }]}>
            Skip for now
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 20,
  },
  mainIcon: {
    width: 90,
    height: 90,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  headingBlock: {
    gap: 8,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  privacyCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  privacyIconBg: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  privacyText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  noteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    gap: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: 24,
    gap: 12,
  },
  allowButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  allowText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  skipButton: {
    alignItems: "center",
    paddingVertical: 8,
  },
  skipText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
