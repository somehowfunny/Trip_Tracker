import React from "react";
import { StyleSheet, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { TripType } from "@/types/trip";

interface TripTypeButtonsProps {
  onSelect: (type: TripType) => void;
  disabled?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function TripButton({
  type,
  label,
  icon,
  color,
  onPress,
  disabled,
}: {
  type: TripType;
  label: string;
  icon: "briefcase" | "home";
  color: string;
  onPress: () => void;
  disabled: boolean;
}) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled) {
      scale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
    }
  };

  const handlePressOut = () => {
    if (!disabled) {
      scale.value = withSpring(1, { damping: 15, stiffness: 200 });
    }
  };

  const handlePress = () => {
    if (!disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      onPress();
    }
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[
        styles.button,
        {
          backgroundColor: disabled ? theme.textSecondary : color,
          opacity: disabled ? 0.5 : 1,
        },
        animatedStyle,
      ]}
    >
      <Feather name={icon} size={36} color={theme.buttonText} />
      <ThemedText style={[styles.label, { color: theme.buttonText }]} type="h4">
        {label}
      </ThemedText>
    </AnimatedPressable>
  );
}

export function TripTypeButtons({ onSelect, disabled = false }: TripTypeButtonsProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <TripButton
        type="business"
        label="Business"
        icon="briefcase"
        color={theme.accent}
        onPress={() => onSelect("business")}
        disabled={disabled}
      />
      <TripButton
        type="private"
        label="Private"
        icon="home"
        color={theme.tripPrivate}
        onPress={() => onSelect("private")}
        disabled={disabled}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: Spacing.xl,
    justifyContent: "center",
  },
  button: {
    width: 140,
    height: 140,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  label: {
    marginTop: Spacing.sm,
    fontWeight: "700",
    letterSpacing: 1,
  },
});
