import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { formatDuration, formatDistance } from "@/lib/storage";
import { TrackingStatus } from "@/types/trip";

interface TrackingDisplayProps {
  status: TrackingStatus;
  durationMs: number;
  distanceKm: number;
}

export function TrackingDisplay({
  status,
  durationMs,
  distanceKm,
}: TrackingDisplayProps) {
  const { theme } = useTheme();
  const pulseOpacity = useSharedValue(1);

  useEffect(() => {
    if (status === "tracking") {
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      pulseOpacity.value = 1;
    }
  }, [status, pulseOpacity]);

  const dotAnimatedStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }));

  const getStatusColor = () => {
    return status === "paused" ? theme.warning : theme.accent;
  };

  const getStatusText = () => {
    return status === "paused" ? "Paused - Vehicle Stopped" : "Recording";
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusBadge}>
        <Animated.View
          style={[
            styles.statusDot,
            { backgroundColor: getStatusColor() },
            dotAnimatedStyle,
          ]}
        />
        <ThemedText
          style={[styles.statusText, { color: getStatusColor() }]}
          type="small"
        >
          {getStatusText()}
        </ThemedText>
      </View>

      <ThemedText style={[styles.timer, { color: theme.text }]}>
        {formatDuration(durationMs)}
      </ThemedText>

      <View style={[styles.distanceContainer, { backgroundColor: theme.surface }]}>
        <ThemedText
          style={[styles.distanceLabel, { color: theme.textSecondary }]}
          type="small"
        >
          DISTANCE
        </ThemedText>
        <ThemedText style={[styles.distance, { color: theme.text }]} type="h3">
          {formatDistance(distanceKm)}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  statusText: {
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  timer: {
    fontSize: 72,
    fontWeight: "700",
    lineHeight: 80,
    fontVariant: ["tabular-nums"],
  },
  distanceContainer: {
    marginTop: Spacing["3xl"],
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["3xl"],
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  distanceLabel: {
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  distance: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
});
