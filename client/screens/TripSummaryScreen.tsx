import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, Pressable, Alert, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { TripDataGrid } from "@/components/TripDataGrid";
import { SignatureCanvas } from "@/components/SignatureCanvas";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { Trip } from "@/types/trip";
import { getTripById, saveTrip } from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "TripSummary">;
type RouteProps = RouteProp<RootStackParamList, "TripSummary">;

interface TripSummaryScreenProps {
  navigation: NavigationProp;
  route: RouteProps;
}

export default function TripSummaryScreen({
  navigation,
  route,
}: TripSummaryScreenProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { tripId } = route.params;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [driverSignature, setDriverSignature] = useState<string>("");
  const [coDriverSignature, setCoDriverSignature] = useState<string>("");
  const [hasDriverSigned, setHasDriverSigned] = useState(false);
  const [hasCoDriverSigned, setHasCoDriverSigned] = useState(false);
  const [signatureKey, setSignatureKey] = useState(0);

  useEffect(() => {
    loadTrip();
  }, [tripId]);

  const loadTrip = async () => {
    const loadedTrip = await getTripById(tripId);
    if (loadedTrip) {
      setTrip(loadedTrip);
    }
  };

  const handleDriverSignatureChange = useCallback(
    (hasSig: boolean, pathData: string) => {
      setHasDriverSigned(hasSig);
      setDriverSignature(pathData);
    },
    []
  );

  const handleCoDriverSignatureChange = useCallback(
    (hasSig: boolean, pathData: string) => {
      setHasCoDriverSigned(hasSig);
      setCoDriverSignature(pathData);
    },
    []
  );

  const handleClear = () => {
    Alert.alert(
      "Clear Signatures",
      "Clear both signatures?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            setDriverSignature("");
            setCoDriverSignature("");
            setHasDriverSigned(false);
            setHasCoDriverSigned(false);
            setSignatureKey((prev) => prev + 1);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleLock = async () => {
    if (!trip) return;

    const updatedTrip: Trip = {
      ...trip,
      driverSignature,
      coDriverSignature,
      isLocked: true,
    };

    await saveTrip(updatedTrip);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.replace("Tracking");
  };

  if (!trip) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={styles.loading}>
          <ThemedText type="body">Loading trip data...</ThemedText>
        </View>
      </View>
    );
  }

  const bothSigned = hasDriverSigned && hasCoDriverSigned;
  const effectiveDuration = trip.durationMs - trip.pausedDurationMs;

  const startLocationText = trip.startLocation
    ? `${trip.startLocation.latitude.toFixed(4)}, ${trip.startLocation.longitude.toFixed(4)}`
    : "Unknown";
  const endLocationText = trip.endLocation
    ? `${trip.endLocation.latitude.toFixed(4)}, ${trip.endLocation.longitude.toFixed(4)}`
    : "Unknown";

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={styles.upperHalf}>
        <TripDataGrid
          startTime={trip.startTime}
          endTime={trip.endTime || Date.now()}
          startLocation={startLocationText}
          endLocation={endLocationText}
          durationMs={effectiveDuration}
          distanceKm={trip.distanceKm}
        />
      </View>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <View style={styles.lowerHalf}>
        <View style={styles.signatureColumn}>
          <SignatureCanvas
            key={`driver-${signatureKey}`}
            label="Driver Signature"
            onSignatureChange={handleDriverSignatureChange}
          />
          <View style={[styles.horizontalDivider, { backgroundColor: theme.border }]} />
          <SignatureCanvas
            key={`codriver-${signatureKey}`}
            label="Co-Driver Signature"
            onSignatureChange={handleCoDriverSignatureChange}
          />
        </View>

        {bothSigned ? (
          <View style={[styles.actionBar, { paddingBottom: insets.bottom + Spacing.md }]}>
            <Pressable
              style={[
                styles.button,
                styles.clearButton,
                { borderColor: theme.border },
              ]}
              onPress={handleClear}
            >
              <ThemedText style={[styles.buttonText, { color: theme.text }]}>
                Clear
              </ThemedText>
            </Pressable>
            <Pressable
              style={[styles.button, styles.lockButton, { backgroundColor: theme.accent }]}
              onPress={handleLock}
            >
              <ThemedText style={[styles.buttonText, { color: theme.buttonText }]}>
                Lock
              </ThemedText>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.hintContainer, { paddingBottom: insets.bottom + Spacing.md }]}>
            <ThemedText
              type="small"
              style={[styles.hintText, { color: theme.textSecondary }]}
            >
              Both signatures required to lock trip
            </ThemedText>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  upperHalf: {
    flex: 1,
    padding: Spacing.lg,
  },
  divider: {
    height: 1,
  },
  lowerHalf: {
    flex: 1,
    padding: Spacing.lg,
  },
  signatureColumn: {
    flex: 1,
    flexDirection: "column",
  },
  horizontalDivider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  actionBar: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  button: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  clearButton: {
    borderWidth: 1,
  },
  lockButton: {},
  buttonText: {
    fontWeight: "600",
    fontSize: 16,
  },
  hintContainer: {
    marginTop: Spacing.lg,
    alignItems: "center",
  },
  hintText: {
    textAlign: "center",
  },
});
