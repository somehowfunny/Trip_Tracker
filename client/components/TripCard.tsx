import React from "react";
import { StyleSheet, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { formatDateTime, formatDuration, formatDistance } from "@/lib/storage";
import { Trip } from "@/types/trip";

interface TripCardProps {
  trip: Trip;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function TripCard({ trip, onPress }: TripCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const startDateTime = formatDateTime(trip.startTime);
  const duration = trip.durationMs - trip.pausedDurationMs;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault },
        animatedStyle,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.typeBadge,
              {
                backgroundColor:
                  trip.tripType === "business"
                    ? theme.tripBusiness
                    : theme.tripPrivate,
              },
            ]}
          >
            <Feather
              name={trip.tripType === "business" ? "briefcase" : "home"}
              size={12}
              color={theme.buttonText}
            />
            <ThemedText
              style={[styles.typeBadgeText, { color: theme.buttonText }]}
              type="caption"
            >
              {trip.tripType === "business" ? "Business" : "Private"}
            </ThemedText>
          </View>
          <ThemedText style={styles.date} type="h4">
            {startDateTime.date}
          </ThemedText>
        </View>
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Feather name="clock" size={16} color={theme.textSecondary} />
          <ThemedText
            style={[styles.statText, { color: theme.textSecondary }]}
            type="small"
          >
            {formatDuration(duration)}
          </ThemedText>
        </View>
        <View style={styles.stat}>
          <Feather name="navigation" size={16} color={theme.textSecondary} />
          <ThemedText
            style={[styles.statText, { color: theme.textSecondary }]}
            type="small"
          >
            {formatDistance(trip.distanceKm)}
          </ThemedText>
        </View>
      </View>

      {trip.startLocation && trip.endLocation ? (
        <View style={styles.routeContainer}>
          <View style={styles.routePoint}>
            <View style={[styles.dot, { backgroundColor: theme.accent }]} />
            <ThemedText
              style={[styles.locationText, { color: theme.text }]}
              type="small"
              numberOfLines={1}
            >
              {`${trip.startLocation.latitude.toFixed(4)}, ${trip.startLocation.longitude.toFixed(4)}`}
            </ThemedText>
          </View>
          <View style={[styles.routeLine, { borderColor: theme.border }]} />
          <View style={styles.routePoint}>
            <View style={[styles.dot, { backgroundColor: "#D32F2F" }]} />
            <ThemedText
              style={[styles.locationText, { color: theme.text }]}
              type="small"
              numberOfLines={1}
            >
              {`${trip.endLocation.latitude.toFixed(4)}, ${trip.endLocation.longitude.toFixed(4)}`}
            </ThemedText>
          </View>
        </View>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  headerLeft: {
    flexDirection: "column",
    gap: Spacing.xs,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingVertical: 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.full,
    alignSelf: "flex-start",
  },
  typeBadgeText: {
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  date: {
    fontWeight: "600",
  },
  stats: {
    flexDirection: "row",
    gap: Spacing.xl,
    marginBottom: Spacing.md,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  statText: {
    fontWeight: "500",
  },
  routeContainer: {
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  routePoint: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  routeLine: {
    width: 1,
    height: 12,
    marginLeft: 4,
    borderLeftWidth: 1,
    borderStyle: "dashed",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  locationText: {
    flex: 1,
  },
});
