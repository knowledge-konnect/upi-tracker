import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewToken,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useOnboarding } from "@/contexts/OnboardingContext";

const { width } = Dimensions.get("window");

function UPIIllustration({ colors }: { colors: any }) {
  return (
    <View style={ill.root}>
      <View style={[ill.phoneBody, { backgroundColor: "#1F2937", borderRadius: 22 }]}>
        <View style={[ill.screen, { backgroundColor: "#F9FAFB" }]}>
          <View style={[ill.notch, { backgroundColor: "#1F2937" }]} />
          <View style={[ill.smsCard, { backgroundColor: "#fff", borderRadius: 10, borderColor: "#E5E7EB", borderWidth: 1 }]}>
            <View style={ill.smsHeader}>
              <View style={[ill.smsAvatar, { backgroundColor: colors.emeraldSurface, borderRadius: 6 }]}>
                <Feather name="message-square" size={9} color={colors.primary} />
              </View>
              <Text style={[ill.smsSender, { color: "#6B7280" }]}>HDFCBK</Text>
            </View>
            <View style={[ill.smsLine, { backgroundColor: "#E5E7EB", width: "100%" }]} />
            <View style={[ill.smsLine, { backgroundColor: "#E5E7EB", width: "70%" }]} />
          </View>
          <View style={[ill.arrow, { backgroundColor: colors.emeraldSurface, borderRadius: 12 }]}>
            <Feather name="arrow-down" size={12} color={colors.primary} />
          </View>
          <View style={[ill.txCard, { backgroundColor: colors.emeraldSurface, borderRadius: 10 }]}>
            <View style={ill.txRow}>
              <Feather name="check-circle" size={11} color={colors.primary} />
              <Text style={[ill.txLabel, { color: colors.primary }]}>Detected</Text>
            </View>
            <Text style={[ill.txAmt, { color: colors.foreground }]}>₹450 · Swiggy</Text>
          </View>
        </View>
      </View>
      <View style={[ill.badge1, { backgroundColor: "#DBEAFE", borderRadius: 10 }]}>
        <Text style={[ill.badgeText, { color: "#1D4ED8" }]}>GPay</Text>
      </View>
      <View style={[ill.badge2, { backgroundColor: "#FCE7F3", borderRadius: 10 }]}>
        <Text style={[ill.badgeText, { color: "#9D174D" }]}>PhonePe</Text>
      </View>
      <View style={[ill.badge3, { backgroundColor: "#EDE9FE", borderRadius: 10 }]}>
        <Text style={[ill.badgeText, { color: "#5B21B6" }]}>Paytm</Text>
      </View>
    </View>
  );
}

function DashboardIllustration({ colors }: { colors: any }) {
  const bars = [0.35, 0.65, 0.5, 1, 0.6, 0.45, 0.75];
  return (
    <View style={[ill.root, { alignItems: "center" }]}>
      <View style={[ill.dashCard, { backgroundColor: colors.card, borderRadius: 16, borderColor: colors.border, borderWidth: 1 }]}>
        <View style={[ill.dashHeader, { backgroundColor: colors.primary, borderRadius: 12 }]}>
          <Text style={ill.dashHeaderSub}>This Month</Text>
          <Text style={ill.dashHeaderAmt}>₹12,450</Text>
        </View>
        <View style={ill.barsWrapper}>
          {bars.map((h, i) => (
            <View key={i} style={[ill.bar, { height: h * 44, backgroundColor: i === 3 ? colors.primary : colors.emeraldSurface, borderRadius: 3 }]} />
          ))}
        </View>
        <View style={ill.catRow}>
          {[
            { label: "Food", color: "#EF4444", bg: "#FEF2F2" },
            { label: "Transport", color: "#3B82F6", bg: "#EFF6FF" },
            { label: "Shop", color: "#8B5CF6", bg: "#EDE9FE" },
          ].map((c) => (
            <View key={c.label} style={[ill.catChip, { backgroundColor: c.bg, borderRadius: 6 }]}>
              <View style={[ill.catDot, { backgroundColor: c.color }]} />
              <Text style={[ill.catLabel, { color: c.color }]}>{c.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function PrivacyIllustration({ colors }: { colors: any }) {
  const points = [
    { icon: "lock", label: "On-device only", color: colors.primary, bg: colors.emeraldSurface },
    { icon: "wifi-off", label: "No cloud upload", color: "#EF4444", bg: "#FEF2F2" },
    { icon: "user-x", label: "No account needed", color: "#8B5CF6", bg: "#EDE9FE" },
  ];
  return (
    <View style={[ill.root, { alignItems: "center", gap: 16 }]}>
      <View style={[ill.shieldRing, { backgroundColor: colors.emeraldSurface, borderRadius: 50 }]}>
        <View style={[ill.shieldCore, { backgroundColor: colors.primary, borderRadius: 38 }]}>
          <Feather name="shield" size={36} color="#fff" />
        </View>
      </View>
      <View style={{ gap: 8, width: "100%" }}>
        {points.map((p) => (
          <View key={p.label} style={[ill.privacyRow, { backgroundColor: p.bg, borderRadius: 10 }]}>
            <View style={[ill.privacyIcon, { backgroundColor: p.bg }]}>
              <Feather name={p.icon as any} size={14} color={p.color} />
            </View>
            <Text style={[ill.privacyLabel, { color: p.color }]}>{p.label}</Text>
            <Feather name="check" size={13} color={p.color} />
          </View>
        ))}
      </View>
    </View>
  );
}

interface Slide {
  id: string;
  tag: string;
  title: string;
  description: string;
  IllustrationComponent: React.ComponentType<{ colors: any }>;
}

const SLIDES: Slide[] = [
  {
    id: "1",
    tag: "Zero manual entry",
    title: "Every UPI payment,\nauto-tracked",
    description:
      "UPI Tracker reads your bank SMS from GPay, PhonePe, Paytm, and all major banks. No typing, no spreadsheets — it just works.",
    IllustrationComponent: UPIIllustration,
  },
  {
    id: "2",
    tag: "Smart insights",
    title: "See where your\nmoney goes",
    description:
      "Get a clear monthly snapshot with category breakdowns — Food, Transport, Shopping and more. Know exactly where every rupee went.",
    IllustrationComponent: DashboardIllustration,
  },
  {
    id: "3",
    tag: "100% private",
    title: "Your data stays\non your phone",
    description:
      "No account, no cloud, no sharing. We only extract amount, merchant, and date — never your message content. Everything lives on your device.",
    IllustrationComponent: PrivacyIllustration,
  },
];

function SlideItem({
  slide,
  index,
  scrollX,
}: {
  slide: Slide;
  index: number;
  scrollX: Animated.SharedValue<number>;
}) {
  const colors = useColors();
  const IllComp = slide.IllustrationComponent;

  const animStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const opacity = interpolate(scrollX.value, inputRange, [0, 1, 0], Extrapolation.CLAMP);
    const translateY = interpolate(scrollX.value, inputRange, [16, 0, 16], Extrapolation.CLAMP);
    return { opacity, transform: [{ translateY }] };
  });

  return (
    <View style={[styles.slide, { width }]}>
      <Animated.View style={[styles.illustrationBox, animStyle]}>
        <IllComp colors={colors} />
      </Animated.View>
      <View style={styles.textBlock}>
        <View style={[styles.tag, { backgroundColor: colors.emeraldSurface, borderRadius: 20 }]}>
          <Text style={[styles.tagText, { color: colors.primary }]}>{slide.tag}</Text>
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>{slide.title}</Text>
        <Text style={[styles.description, { color: colors.mutedForeground }]}>{slide.description}</Text>
      </View>
    </View>
  );
}

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useOnboarding();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);

  const isLast = currentIndex === SLIDES.length - 1;

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const goToNext = () => {
    if (isLast) {
      completeOnboarding();
      router.replace("/permission");
    } else {
      flatRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    }
  };

  const goBack = () => {
    if (currentIndex > 0) {
      flatRef.current?.scrollToIndex({ index: currentIndex - 1, animated: true });
    }
  };

  const skip = () => {
    completeOnboarding();
    router.replace("/permission");
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Math.max(insets.bottom, Platform.OS === "web" ? 34 : 20) + 8;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPadding }]}>
      <View style={styles.header}>
        <View style={[styles.logoMark, { backgroundColor: colors.primary, borderRadius: 10 }]}>
          <Feather name="zap" size={16} color="#fff" />
        </View>
        <Text style={[styles.logoText, { color: colors.foreground }]}>UPI Tracker</Text>
        {!isLast && (
          <TouchableOpacity onPress={skip} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onScroll={(e) => { scrollX.value = e.nativeEvent.contentOffset.x; }}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item, index }) => (
          <SlideItem slide={item} index={index} scrollX={scrollX} />
        )}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      />

      <View style={[styles.footer, { paddingBottom: bottomPadding }]}>
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === currentIndex ? colors.primary : colors.border,
                  width: i === currentIndex ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.btnRow}>
          {currentIndex > 0 && (
            <TouchableOpacity
              style={[styles.backBtn, { borderColor: colors.border, borderRadius: colors.radius }]}
              onPress={goBack}
              activeOpacity={0.7}
            >
              <Feather name="arrow-left" size={20} color={colors.foreground} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.nextBtn,
              { backgroundColor: colors.primary, borderRadius: colors.radius },
              currentIndex === 0 && styles.nextBtnFull,
            ]}
            onPress={goToNext}
            activeOpacity={0.85}
          >
            <Text style={[styles.nextBtnText, { color: colors.primaryForeground }]}>
              {isLast ? "Get Started" : "Continue"}
            </Text>
            <Feather name="arrow-right" size={18} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const ill = StyleSheet.create({
  root: {
    width: 240,
    height: 260,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  phoneBody: { width: 108, height: 190, padding: 5 },
  screen: { flex: 1, borderRadius: 17, overflow: "hidden", padding: 8, gap: 7 },
  notch: { width: 36, height: 8, borderRadius: 4, alignSelf: "center", marginBottom: 2 },
  smsCard: { padding: 8, gap: 5 },
  smsHeader: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 3 },
  smsAvatar: { width: 18, height: 18, alignItems: "center", justifyContent: "center" },
  smsSender: { fontSize: 9, fontFamily: "Inter_500Medium" },
  smsLine: { height: 5, borderRadius: 2, marginBottom: 2 },
  arrow: { width: 24, height: 24, alignItems: "center", justifyContent: "center", alignSelf: "center" },
  txCard: { padding: 8, gap: 4 },
  txRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  txLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  txAmt: { fontSize: 12, fontFamily: "Inter_700Bold" },
  badge1: { position: "absolute", left: 0, top: 30, paddingHorizontal: 10, paddingVertical: 6 },
  badge2: { position: "absolute", right: 0, top: 90, paddingHorizontal: 10, paddingVertical: 6 },
  badge3: { position: "absolute", left: 10, bottom: 20, paddingHorizontal: 10, paddingVertical: 6 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  dashCard: { width: 220, padding: 12, gap: 10 },
  dashHeader: { padding: 10, gap: 2 },
  dashHeaderSub: { fontSize: 10, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)" },
  dashHeaderAmt: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  barsWrapper: { flexDirection: "row", alignItems: "flex-end", height: 52, gap: 5, paddingHorizontal: 4 },
  bar: { flex: 1 },
  catRow: { flexDirection: "row", gap: 6 },
  catChip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 5, gap: 4 },
  catDot: { width: 6, height: 6, borderRadius: 3 },
  catLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  shieldRing: { width: 110, height: 110, alignItems: "center", justifyContent: "center" },
  shieldCore: { width: 86, height: 86, alignItems: "center", justifyContent: "center" },
  privacyRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10, gap: 10 },
  privacyIcon: { width: 24, height: 24, alignItems: "center", justifyContent: "center", borderRadius: 6 },
  privacyLabel: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium" },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  logoMark: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    flex: 1,
  },
  skipText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  slide: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 28,
  },
  illustrationBox: {
    alignItems: "center",
    justifyContent: "center",
  },
  textBlock: {
    alignItems: "center",
    gap: 10,
    width: "100%",
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  tagText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 300,
  },
  footer: {
    paddingHorizontal: 20,
    gap: 14,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  btnRow: {
    flexDirection: "row",
    gap: 10,
  },
  backBtn: {
    width: 54,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  nextBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  nextBtnFull: {
    flex: 1,
  },
  nextBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
