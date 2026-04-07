import React, { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useOnboarding } from "@/contexts/OnboardingContext";

export default function SplashScreen() {
  const colors = useColors();
  const { hasOnboarded, isLoading } = useOnboarding();

  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const textOpacity = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: (1 - textOpacity.value) * 10 }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  useEffect(() => {
    opacity.value = withSpring(1, { damping: 15, stiffness: 120 });
    scale.value = withSpring(1, { damping: 15, stiffness: 120 });
    textOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    taglineOpacity.value = withDelay(800, withTiming(1, { duration: 600 }));

    if (!isLoading) {
      const timeout = setTimeout(() => {
        if (hasOnboarded) {
          router.replace("/(tabs)/");
        } else {
          router.replace("/onboarding");
        }
      }, 2200);
      return () => clearTimeout(timeout);
    }
  }, [isLoading, hasOnboarded]);

  return (
    <View
      style={[styles.container, { backgroundColor: colors.primary }]}
    >
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <View
          style={[
            styles.logoCircle,
            { backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 28 },
          ]}
        >
          <Image
            source={require("@/assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
      </Animated.View>

      <Animated.View style={[styles.textContainer, textStyle]}>
        <Text style={styles.appName}>UPI Tracker</Text>
      </Animated.View>

      <Animated.View style={[styles.taglineContainer, taglineStyle]}>
        <Text style={styles.tagline}>Your money. Tracked automatically.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  logoContainer: {
    marginBottom: 8,
  },
  logoCircle: {
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 72,
    height: 72,
  },
  textContainer: {},
  appName: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  taglineContainer: {},
  tagline: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    letterSpacing: 0.3,
  },
});
