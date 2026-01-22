import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { RouteProp } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { Feather } from "@expo/vector-icons";

import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { TripDataGrid } from "@/components/TripDataGrid";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { Trip } from "@/types/trip";
import { getTripById } from "@/lib/storage";

type RouteProps = RouteProp<RootStackParamList, "TripDetail">;

interface TripDetailScreenProps {
  route: RouteProps;
}

function SignatureDisplay({ label, pathData }: { label: string; pathData: string | null }) {
  const { theme } = useTheme();

  return (
    <View style={styles.signatureContainer}>
      <ThemedText
        style={[styles.signatureLabel, { color: theme.textSecondary }]}
        type="small"
      >
        {label}
      </ThemedText>
      <View
        style={[
          styles.signatureCanvas,
          {
            backgroundColor: theme.signatureCanvas,
            borderColor: theme.signatureBorder,
          },
        ]}
      >
        {pathData ? (
          <Svg style={StyleSheet.absoluteFill}>
            <Path
              d={pathData}
              stroke={theme.text}
              strokeWidth={2}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        ) : (
          <ThemedText
            style={[styles.noSignature, { color: theme.textSecondary }]}
            type="small"
          >
            No signature
          </ThemedText>
        )}
      </View>
    </View>
  );
}

export default function TripDetailScreen({ route }: TripDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { tripId } = route.params;

  const [trip, setTrip] = useState<Trip | null>(null);

  useEffect(() => {
    loadTrip();
  }, [tripId]);

  const loadTrip = async () => {
    const loadedTrip = await getTripById(tripId);
    if (loadedTrip) {
      setTrip(loadedTrip);
    }
  };

  if (!trip) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={styles.loading}>
          <ThemedText type="body">Loading trip...</ThemedText>
        </View>
      </View>
    );
  }

  const effectiveDuration = trip.durationMs - trip.pausedDurationMs;
  const startLocationText = trip.startLocation
    ? `${trip.startLocation.latitude.toFixed(4)}, ${trip.startLocation.longitude.toFixed(4)}`
    : "Unknown";
  const endLocationText = trip.endLocation
    ? `${trip.endLocation.latitude.toFixed(4)}, ${trip.endLocation.longitude.toFixed(4)}`
    : "Unknown";

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
    >
      <View style={styles.tripTypeSection}>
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
            size={16}
            color={theme.buttonText}
          />
          <ThemedText
            style={[styles.typeBadgeText, { color: theme.buttonText }]}
            type="body"
          >
            {trip.tripType === "business" ? "Business Trip" : "Private Trip"}
          </ThemedText>
        </View>
      </View>

      <View style={styles.dataSection}>
        <TripDataGrid
          startTime={trip.startTime}
          endTime={trip.endTime || Date.now()}
          startLocation={startLocationText}
          endLocation={endLocationText}
          durationMs={effectiveDuration}
          distanceKm={trip.distanceKm}
          startCoords={trip.startLocation}
          endCoords={trip.endLocation}
          showMapButtons={true}
        />
      </View>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <View style={styles.signaturesSection}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Signatures
        </ThemedText>
        <View style={styles.signatureRow}>
          <SignatureDisplay label="Driver" pathData={trip.driverSignature} />
          <SignatureDisplay label="Co-Driver" pathData={trip.coDriverSignature} />
        </View>
      </View>

      {trip.isLocked ? (
        <View style={[styles.lockedBadge, { backgroundColor: theme.accent }]}>
          <ThemedText
            style={[styles.lockedText, { color: theme.buttonText }]}
            type="small"
          >
            Trip Locked
          </ThemedText>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tripTypeSection: {
    marginBottom: Spacing.xl,
    alignItems: "center",
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
  },
  typeBadgeText: {
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dataSection: {
    marginBottom: Spacing.xl,
  },
  divider: {
    height: 1,
    marginBottom: Spacing.xl,
  },
  signaturesSection: {},
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  signatureRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  signatureContainer: {
    flex: 1,
  },
  signatureLabel: {
    marginBottom: Spacing.sm,
    textAlign: "center",
    fontWeight: "600",
  },
  signatureCanvas: {
    height: 120,
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  noSignature: {
    opacity: 0.5,
  },
  lockedBadge: {
    marginTop: Spacing.xl,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    alignSelf: "center",
  },
  lockedText: {
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
