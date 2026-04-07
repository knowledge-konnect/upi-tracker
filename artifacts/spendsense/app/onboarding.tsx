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
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useOnboarding } from "@/contexts/OnboardingContext";

const { width } = Dimensions.get("window");

interface OnboardingSlide {
  id: string;
  illustration: React.ReactNode;
  tag: string;
  title: string;
  description: string;
}

function UPIIllustration({ colors }: { colors: any }) {
  return (
    <View style={illStyles.wrapper}>
      <View style={[illStyles.phone, { backgroundColor: colors.foreground, borderRadius: 20 }]}>
        <View style={[illStyles.phoneScreen, { backgroundColor: colors.card }]}>
          <View style={[illStyles.phoneTopBar, { backgroundColor: colors.muted }]} />
          <View style={illStyles.phoneSmsRow}>
            <View style={[illStyles.phoneSmsIcon, { backgroundColor: colors.emeraldSurface, borderRadius: 6 }]}>
              <Feather name="message-square" size={10} color={colors.primary} />
            </View>
            <View style={illStyles.phoneSmsLines}>
              <View style={[illStyles.phoneSmsLine, { backgroundColor: colors.muted, width: "80%" }]} />
              <View style={[illStyles.phoneSmsLine, { backgroundColor: colors.muted, width: "55%" }]} />
            </View>
          </View>
          <View style={[illStyles.phoneArrow, { borderTopColor: colors.primary }]} />
          <View style={[illStyles.phoneTxCard, { backgroundColor: colors.emeraldSurface, borderRadius: 8 }]}>
            <View style={illStyles.phoneTxRow}>
              <Feather name="check-circle" size={12} color={colors.primary} />
              <View style={[illStyles.phoneTxLine, { backgroundColor: colors.primary, opacity: 0.5 }]} />
            </View>
            <Text style={[illStyles.phoneTxAmt, { color: colors.primary }]}>₹ 450</Text>
            <View style={[illStyles.phoneTxLine2, { backgroundColor: colors.muted, width: "60%" }]} />
          </View>
        </View>
      </View>
      <View style={[illStyles.badgeLeft, { backgroundColor: "#DBEAFE", borderRadius: 10 }]}>
        <Text style={{ fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#1D4ED8" }}>GPay</Text>
      </View>
      <View style={[illStyles.badgeRight, { backgroundColor: "#FCE7F3", borderRadius: 10 }]}>
        <Text style={{ fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#9D174D" }}>Paytm</Text>
      </View>
      <View style={[illStyles.badgeBottom, { backgroundColor: "#EDE9FE", borderRadius: 10 }]}>
        <Text style={{ fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#5B21B6" }}>PhonePe</Text>
      </View>
    </View>
  );
}

function DashboardIllustration({ colors }: { colors: any }) {
  const bars = [0.4, 0.7, 0.55, 0.9, 0.65, 0.5, 0.8];
  return (
    <View style={illStyles.wrapper}>
      <View style={[illStyles.dashCard, { backgroundColor: colors.card, borderRadius: 16, borderColor: colors.border, borderWidth: 1 }]}>
        <View style={[illStyles.dashHeader, { backgroundColor: colors.primary, borderRadius: 12 }]}>
          <Text style={{ color: "#fff", fontSize: 11, fontFamily: "Inter_500Medium", opacity: 0.8 }}>This Month</Text>
          <Text style={{ color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold" }}>₹12,450</Text>
        </View>
        <View style={illStyles.dashBars}>
          {bars.map((h, i) => (
            <View key={i} style={illStyles.dashBarCol}>
              <View style={[illStyles.dashBar, {
                height: h * 50,
                backgroundColor: i === 3 ? colors.primary : colors.emeraldSurface,
                borderRadius: 4,
              }]} />
            </View>
          ))}
        </View>
        <View style={illStyles.dashTxPreview}>
          {[{ name: "Swiggy", amt: "₹450", color: "#FEF2F2" }, { name: "Zomato", amt: "₹280", color: "#FFF7ED" }].map((tx, i) => (
            <View key={i} style={[illStyles.dashTxRow, { backgroundColor: tx.color, borderRadius: 8 }]}>
              <View style={[illStyles.dashTxDot, { backgroundColor: colors.primary }]} />
              <Text style={{ flex: 1, fontSize: 11, fontFamily: "Inter_500Medium", color: colors.foreground }}>{tx.name}</Text>
              <Text style={{ fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#EF4444" }}>{tx.amt}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function PrivacyIllustration({ colors }: { colors: any }) {
  return (
    <View style={illStyles.wrapper}>
      <View style={[illStyles.shieldOuter, { backgroundColor: colors.emeraldSurface, borderRadius: 60 }]}>
        <View style={[illStyles.shieldInner, { backgroundColor: colors.primary, borderRadius: 48 }]}>
          <Feather name="lock" size={44} color="#fff" />
        </View>
      </View>
      {[
        { icon: "x", label: "No cloud upload", color: "#FEF2F2", textColor: "#991B1B" },
        { icon: "check", label: "On-device only", color: colors.emeraldSurface, textColor: colors.emeraldDark },
        { icon: "x", label: "No account needed", color: "#FEF2F2", textColor: "#991B1B" },
      ].map((item, i) => (
        <View
          key={i}
          style={[
            illStyles.privacyChip,
            {
              backgroundColor: item.color,
              borderRadius: 20,
              top: 60 + i * 70,
              right: i % 2 === 0 ? -10 : undefined,
              left: i % 2 !== 0 ? -10 : undefined,
            },
          ]}
        >
          <Feather name={item.icon as any} size={11} color={item.textColor} />
          <Text style={{ fontSize: 11, fontFamily: "Inter_600SemiBold", color: item.textColor }}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

function SlideItem({
  slide,
  index,
  scrollX,
}: {
  slide: OnboardingSlide;
  index: number;
  scrollX: Animated.SharedValue<number>;
}) {
  const colors = useColors();

  const animStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const opacity = interpolate(scrollX.value, inputRange, [0, 1, 0], Extrapolation.CLAMP);
    const translateX = interpolate(scrollX.value, inputRange, [30, 0, -30], Extrapolation.CLAMP);
    return { opacity, transform: [{ translateX }] };
  });

  return (
    <View style={[styles.slide, { width }]}>
      <Animated.View style={[styles.illustrationWrapper, animStyle]}>
        {slide.illustration}
      </Animated.View>
      <View style={styles.textBlock}>
        <View style={[styles.tag, { backgroundColor: colors.emeraldSurface, borderRadius: 12 }]}>
          <Text style={[styles.tagText, { color: colors.primary }]}>{slide.tag}</Text>
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>{slide.title}</Text>
        <Text style={[styles.description, { color: colors.mutedForeground }]}>
          {slide.description}
        </Text>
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

  const slides: OnboardingSlide[] = [
    {
      id: "1",
      illustration: <UPIIllustration colors={colors} />,
      tag: "Zero manual entry",
      title: "Every UPI payment,\nautomatically tracked",
      description:
        "UPI Tracker reads your bank SMS from GPay, PhonePe, Paytm, and all major banks. No typing, no spreadsheets — it just works.",
    },
    {
      id: "2",
      illustration: <DashboardIllustration colors={colors} />,
      tag: "Smart insights",
      title: "See where your\nmoney actually goes",
      description:
        "Get a clear monthly snapshot of your spending. View today's expenses, weekly totals, and your recent transactions at a glance.",
    },
    {
      id: "3",
      illustration: <PrivacyIllustration colors={colors} />,
      tag: "100% private",
      title: "Your data never\nleaves your phone",
      description:
        "Everything is stored locally on your device. No account, no cloud, no sharing. We only extract amount, merchant, and date — never your message content.",
    },
  ];

  const isLastSlide = currentIndex === slides.length - 1;

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const handleNext = () => {
    if (isLastSlide) {
      completeOnboarding();
      router.replace("/permission");
    } else {
      flatRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    }
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Math.max(insets.bottom, Platform.OS === "web" ? 34 : 24) + 16;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPadding }]}>
      <View style={styles.header}>
        <View style={[styles.logoMark, { backgroundColor: colors.primary, borderRadius: 10 }]}>
          <Feather name="zap" size={16} color="#fff" />
        </View>
        <Text style={[styles.logoText, { color: colors.foreground }]}>UPI Tracker</Text>
        {!isLastSlide && (
          <TouchableOpacity onPress={() => {
            completeOnboarding();
            router.replace("/permission");
          }}>
            <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onScroll={(e) => {
          scrollX.value = e.nativeEvent.contentOffset.x;
        }}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item, index }) => (
          <SlideItem slide={item} index={index} scrollX={scrollX} />
        )}
        style={styles.flatList}
        scrollEventThrottle={16}
      />

      <View style={[styles.footer, { paddingBottom: bottomPadding }]}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === currentIndex ? colors.primary : colors.border,
                  width: i === currentIndex ? 28 : 8,
                  opacity: i === currentIndex ? 1 : 0.5,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.footerRow}>
          {currentIndex > 0 && (
            <TouchableOpacity
              style={[
                styles.backButton,
                { borderColor: colors.border, borderRadius: colors.radius, borderWidth: 1 },
              ]}
              onPress={() =>
                flatRef.current?.scrollToIndex({
                  index: currentIndex - 1,
                  animated: true,
                })
              }
              activeOpacity={0.7}
            >
              <Feather name="arrow-left" size={20} color={colors.foreground} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.nextButton,
              {
                backgroundColor: colors.primary,
                borderRadius: colors.radius,
                flex: currentIndex > 0 ? 1 : undefined,
                width: currentIndex === 0 ? "100%" : undefined,
              },
            ]}
            onPress={handleNext}
            activeOpacity={0.85}
          >
            <Text style={[styles.nextText, { color: colors.primaryForeground }]}>
              {isLastSlide ? "Get Started" : "Continue"}
            </Text>
            <Feather
              name={isLastSlide ? "arrow-right" : "arrow-right"}
              size={18}
              color={colors.primaryForeground}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const illStyles = StyleSheet.create({
  wrapper: {
    width: 240,
    height: 240,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  phone: {
    width: 110,
    height: 180,
    padding: 6,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  phoneScreen: {
    flex: 1,
    borderRadius: 14,
    padding: 8,
    gap: 6,
    overflow: "hidden",
  },
  phoneTopBar: {
    height: 8,
    borderRadius: 4,
    width: "60%",
    alignSelf: "center",
    marginBottom: 4,
  },
  phoneSmsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  phoneSmsIcon: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  phoneSmsLines: {
    flex: 1,
    gap: 4,
  },
  phoneSmsLine: {
    height: 5,
    borderRadius: 2,
  },
  phoneArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    alignSelf: "center",
  },
  phoneTxCard: {
    padding: 8,
    gap: 4,
  },
  phoneTxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  phoneTxAmt: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  phoneTxLine: {
    flex: 1,
    height: 2,
    borderRadius: 1,
  },
  phoneTxLine2: {
    height: 5,
    borderRadius: 2,
  },
  badgeLeft: {
    position: "absolute",
    left: 0,
    top: 40,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeRight: {
    position: "absolute",
    right: 0,
    top: 80,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeBottom: {
    position: "absolute",
    left: 20,
    bottom: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  dashCard: {
    width: 220,
    padding: 14,
    gap: 10,
  },
  dashHeader: {
    padding: 12,
    gap: 2,
  },
  dashBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 58,
    gap: 4,
    paddingHorizontal: 4,
  },
  dashBarCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    height: "100%",
  },
  dashBar: {
    width: "100%",
  },
  dashTxPreview: {
    gap: 6,
  },
  dashTxRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    gap: 8,
  },
  dashTxDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  shieldOuter: {
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
  },
  shieldInner: {
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  privacyChip: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  flatList: {
    flex: 1,
  },
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 36,
  },
  illustrationWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  textBlock: {
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 300,
  },
  footer: {
    paddingHorizontal: 20,
    gap: 16,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    alignItems: "center",
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  footerRow: {
    flexDirection: "row",
    gap: 12,
  },
  backButton: {
    width: 54,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  nextButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  nextText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
