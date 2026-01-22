import React, { useEffect } from "react";
import { View, StyleSheet, Image } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

type GPSStatus = "searching" | "acquired" | "error";

interface GPSStatusIndicatorProps {
  status: GPSStatus;
  accuracy?: number;
}

export function GPSStatusIndicator({ status, accuracy }: GPSStatusIndicatorProps) {
  const { theme } = useTheme();
  const pulseOpacity = useSharedValue(1);

  useEffect(() => {
    if (status === "searching") {
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      pulseOpacity.value = withTiming(1, { duration: 200 });
    }
  }, [status, pulseOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: status === "searching" ? pulseOpacity.value : 1,
  }));

  const getStatusColor = () => {
    switch (status) {
      case "acquired":
        return theme.accent;
      case "error":
        return theme.warning;
      default:
        return theme.textSecondary;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "acquired":
        return accuracy ? `GPS: ${Math.round(accuracy)}m` : "GPS Ready";
      case "error":
        return "GPS Error";
      default:
        return "Searching GPS...";
    }
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={[styles.dot, { backgroundColor: getStatusColor() }]} />
      <ThemedText
        style={[styles.text, { color: getStatusColor() }]}
        type="small"
      >
        {getStatusText()}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  text: {
    fontWeight: "500",
  },
});
