import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface OnboardingContextType {
  hasOnboarded: boolean;
  hasSmsPermission: boolean | null;
  completeOnboarding: () => void;
  setSmsPermissionGranted: (granted: boolean) => void;
  isLoading: boolean;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(
  undefined
);

const ONBOARDED_KEY = "@spendsense_onboarded";
const SMS_PERMISSION_KEY = "@spendsense_sms_permission";

export function OnboardingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [hasSmsPermission, setHasSmsPermission] = useState<boolean | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    try {
      const [onboarded, smsPermission] = await Promise.all([
        AsyncStorage.getItem(ONBOARDED_KEY),
        AsyncStorage.getItem(SMS_PERMISSION_KEY),
      ]);
      setHasOnboarded(onboarded === "true");
      if (smsPermission !== null) {
        setHasSmsPermission(smsPermission === "true");
      }
    } catch (e) {
      console.error("Failed to load onboarding status:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDED_KEY, "true");
    setHasOnboarded(true);
  }, []);

  const setSmsPermissionGranted = useCallback(async (granted: boolean) => {
    await AsyncStorage.setItem(SMS_PERMISSION_KEY, granted.toString());
    setHasSmsPermission(granted);
  }, []);

  return (
    <OnboardingContext.Provider
      value={{
        hasOnboarded,
        hasSmsPermission,
        completeOnboarding,
        setSmsPermissionGranted,
        isLoading,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx)
    throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
