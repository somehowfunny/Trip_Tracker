import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, StyleSheet, Platform, Image, Alert, Linking, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";

import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { GPSStatusIndicator } from "@/components/GPSStatusIndicator";
import { TripTypeButtons } from "@/components/TripTypeButtons";
import { EndTripButton } from "@/components/EndTripButton";
import { TrackingDisplay } from "@/components/TrackingDisplay";
import { ThemedText } from "@/components/ThemedText";
import { MapViewWrapper } from "@/components/MapViewWrapper";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { Trip, LocationPoint, TrackingStatus, TripType, Driver, Vehicle } from "@/types/trip";
import {
  generateTripId,
  calculateDistance,
  saveTrip,
  getDrivers,
  getVehicles,
  getTripDefaults,
  saveTripDefaults,
} from "@/lib/storage";

const PAUSE_THRESHOLD_MS = 5 * 60 * 1000;
const LOCATION_UPDATE_INTERVAL = 5000;
const MOVEMENT_THRESHOLD_KM = 0.01;

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Tracking">;

interface TrackingScreenProps {
  navigation: NavigationProp;
}

export default function TrackingScreen({ navigation }: TrackingScreenProps) {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme, isDark } = useTheme();

  const [permission, requestPermission] = Location.useForegroundPermissions();
  const [gpsStatus, setGpsStatus] = useState<"searching" | "acquired" | "error">("searching");
  const [gpsAccuracy, setGpsAccuracy] = useState<number | undefined>();
  const [trackingStatus, setTrackingStatus] = useState<TrackingStatus>("idle");
  const [currentTrip, setCurrentTrip] = useState<Trip | null>(null);
  const [durationMs, setDurationMs] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [currentLocation, setCurrentLocation] = useState<LocationPoint | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<Array<{ latitude: number; longitude: number }>>([]);

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const locationSubscription = useRef<Location.LocationSubscription | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastMovementTime = useRef<number>(Date.now());
  const pauseStartTime = useRef<number | null>(null);
  const totalPausedMs = useRef<number>(0);
  const routeRef = useRef<LocationPoint[]>([]);
  const isTrackingRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const [loadedDrivers, loadedVehicles, defaults] = await Promise.all([
          getDrivers(),
          getVehicles(),
          getTripDefaults(),
        ]);
        setDrivers(loadedDrivers);
        setVehicles(loadedVehicles);

        if (defaults.driverId && loadedDrivers.some((d) => d.id === defaults.driverId)) {
          setSelectedDriverId(defaults.driverId);
        } else if (loadedDrivers.length > 0) {
          setSelectedDriverId(loadedDrivers[0].id);
        }

        if (defaults.vehicleId && loadedVehicles.some((v) => v.id === defaults.vehicleId)) {
          setSelectedVehicleId(defaults.vehicleId);
        } else if (loadedVehicles.length > 0) {
          setSelectedVehicleId(loadedVehicles[0].id);
        }
      };
      loadData();
    }, [])
  );

  useEffect(() => {
    if (permission?.granted) {
      startLocationUpdates();
    } else if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    } else if (permission && !permission.granted) {
      setGpsStatus("error");
    }
  }, [permission?.granted]);

  const startLocationUpdates = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: location.timestamp,
        speed: location.coords.speed,
      });
      setGpsAccuracy(location.coords.accuracy ?? undefined);
      setGpsStatus("acquired");

      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: LOCATION_UPDATE_INTERVAL,
          distanceInterval: 5,
        },
        (location) => {
          const newPoint: LocationPoint = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            timestamp: location.timestamp,
            speed: location.coords.speed,
          };

          setCurrentLocation(newPoint);
          setGpsAccuracy(location.coords.accuracy ?? undefined);
          setGpsStatus("acquired");

          if (isTrackingRef.current) {
            handleLocationUpdate(newPoint);
          }
        }
      );
    } catch (error) {
      console.error("Location error:", error);
      setGpsStatus("error");
    }
  };

  const handleLocationUpdate = useCallback((point: LocationPoint) => {
    const route = routeRef.current;
    if (route.length > 0) {
      const lastPoint = route[route.length - 1];
      const distance = calculateDistance(
        lastPoint.latitude,
        lastPoint.longitude,
        point.latitude,
        point.longitude
      );

      if (distance >= MOVEMENT_THRESHOLD_KM) {
        lastMovementTime.current = Date.now();
        if (pauseStartTime.current) {
          totalPausedMs.current += Date.now() - pauseStartTime.current;
          pauseStartTime.current = null;
          setTrackingStatus("tracking");
        }
        setDistanceKm((prev) => prev + distance);
      } else {
        const timeSinceLastMovement = Date.now() - lastMovementTime.current;
        if (timeSinceLastMovement >= PAUSE_THRESHOLD_MS && !pauseStartTime.current) {
          pauseStartTime.current = Date.now();
          setTrackingStatus("paused");
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
      }
    }

    routeRef.current = [...route, point];
    setRouteCoordinates(routeRef.current.map((p) => ({
      latitude: p.latitude,
      longitude: p.longitude,
    })));
  }, []);

  const handleStartTrip = async (tripType: TripType) => {
    if (gpsStatus !== "acquired" || !currentLocation) {
      Alert.alert("GPS Required", "Please wait for GPS signal to be acquired.");
      return;
    }

    if (drivers.length > 0 && !selectedDriverId) {
      Alert.alert("Driver Required", "Please select a driver before starting.");
      return;
    }

    if (vehicles.length > 0 && !selectedVehicleId) {
      Alert.alert("Vehicle Required", "Please select a vehicle before starting.");
      return;
    }

    await saveTripDefaults({
      driverId: selectedDriverId,
      vehicleId: selectedVehicleId,
    });

    const newTrip: Trip = {
      id: generateTripId(),
      tripType,
      startTime: Date.now(),
      endTime: null,
      startLocation: currentLocation,
      endLocation: null,
      route: [currentLocation],
      durationMs: 0,
      pausedDurationMs: 0,
      distanceKm: 0,
      driverSignature: null,
      coDriverSignature: null,
      isLocked: false,
      createdAt: Date.now(),
      driverId: selectedDriverId,
      vehicleId: selectedVehicleId,
    };

    routeRef.current = [currentLocation];
    setRouteCoordinates([{ latitude: currentLocation.latitude, longitude: currentLocation.longitude }]);
    totalPausedMs.current = 0;
    pauseStartTime.current = null;
    lastMovementTime.current = Date.now();

    setCurrentTrip(newTrip);
    setTrackingStatus("tracking");
    setDurationMs(0);
    setDistanceKm(0);
    isTrackingRef.current = true;

    timerRef.current = setInterval(() => {
      setDurationMs((prev) => prev + 1000);
    }, 1000);

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  };

  const handleEndTrip = async () => {
    if (!currentTrip) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (pauseStartTime.current) {
      totalPausedMs.current += Date.now() - pauseStartTime.current;
    }

    const endTime = Date.now();
    const finalTrip: Trip = {
      ...currentTrip,
      endTime,
      endLocation: currentLocation,
      route: routeRef.current,
      durationMs,
      pausedDurationMs: totalPausedMs.current,
      distanceKm,
    };

    await saveTrip(finalTrip);
    setTrackingStatus("idle");
    setCurrentTrip(null);
    setRouteCoordinates([]);
    isTrackingRef.current = false;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    navigation.navigate("TripSummary", { tripId: finalTrip.id });
  };

  const openSettings = async () => {
    if (Platform.OS !== "web") {
      try {
        await Linking.openSettings();
      } catch (error) {
        console.error("Cannot open settings:", error);
      }
    }
  };

  if (!permission) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={styles.centered}>
          <Image
            source={require("../../assets/images/gps-searching.png")}
            style={styles.searchingImage}
            resizeMode="contain"
          />
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Loading...
          </ThemedText>
        </View>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={[styles.content, { paddingTop: headerHeight + Spacing.xl }]}>
          <View style={styles.centered}>
            <Image
              source={require("../../assets/images/gps-searching.png")}
              style={styles.searchingImage}
              resizeMode="contain"
            />
            <ThemedText type="h4" style={styles.permissionTitle}>
              Location Access Required
            </ThemedText>
            <ThemedText
              type="body"
              style={[styles.permissionText, { color: theme.textSecondary }]}
            >
              This app needs GPS access to track your trips.
            </ThemedText>
            {permission.canAskAgain ? (
              <TripTypeButtons onSelect={requestPermission as any} disabled={false} />
            ) : Platform.OS !== "web" ? (
              <TripTypeButtons onSelect={openSettings as any} disabled={false} />
            ) : (
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Please use Expo Go on your phone to access GPS features.
              </ThemedText>
            )}
          </View>
        </View>
      </View>
    );
  }

  const mapRegion = currentLocation
    ? {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : undefined;

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <MapViewWrapper
        showMap={trackingStatus !== "idle" && Platform.OS !== "web"}
        region={mapRegion}
        routeCoordinates={routeCoordinates}
      />

      {trackingStatus !== "idle" ? (
        <LinearGradient
          colors={
            isDark
              ? ["rgba(26,26,26,0.9)", "rgba(26,26,26,0.7)", "rgba(26,26,26,0.9)"]
              : ["rgba(255,255,255,0.9)", "rgba(255,255,255,0.7)", "rgba(255,255,255,0.9)"]
          }
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      <View
        style={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
      >
        <GPSStatusIndicator status={gpsStatus} accuracy={gpsAccuracy} />

        {trackingStatus === "idle" ? (
          <View style={styles.idleContent}>
            {(drivers.length > 0 || vehicles.length > 0) ? (
              <View style={styles.selectionContainer}>
                {drivers.length > 0 ? (
                  <View style={styles.selectionGroup}>
                    <ThemedText type="small" style={[styles.selectionLabel, { color: theme.textSecondary }]}>
                      Driver
                    </ThemedText>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.selectionScroll}
                    >
                      {drivers.map((driver) => (
                        <Pressable
                          key={driver.id}
                          style={[
                            styles.selectionChip,
                            {
                              backgroundColor: selectedDriverId === driver.id ? theme.accent : theme.backgroundDefault,
                              borderColor: selectedDriverId === driver.id ? theme.accent : theme.border,
                            },
                          ]}
                          onPress={() => setSelectedDriverId(driver.id)}
                          testID={`select-driver-${driver.id}`}
                        >
                          <Feather
                            name="user"
                            size={14}
                            color={selectedDriverId === driver.id ? theme.buttonText : theme.textSecondary}
                          />
                          <ThemedText
                            type="small"
                            style={{
                              color: selectedDriverId === driver.id ? theme.buttonText : theme.text,
                              fontWeight: selectedDriverId === driver.id ? "600" : "400",
                            }}
                          >
                            {driver.firstName} {driver.lastName}
                          </ThemedText>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                ) : null}

                {vehicles.length > 0 ? (
                  <View style={styles.selectionGroup}>
                    <ThemedText type="small" style={[styles.selectionLabel, { color: theme.textSecondary }]}>
                      Vehicle
                    </ThemedText>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.selectionScroll}
                    >
                      {vehicles.map((vehicle) => (
                        <Pressable
                          key={vehicle.id}
                          style={[
                            styles.selectionChip,
                            {
                              backgroundColor: selectedVehicleId === vehicle.id ? theme.accent : theme.backgroundDefault,
                              borderColor: selectedVehicleId === vehicle.id ? theme.accent : theme.border,
                            },
                          ]}
                          onPress={() => setSelectedVehicleId(vehicle.id)}
                          testID={`select-vehicle-${vehicle.id}`}
                        >
                          <Feather
                            name="truck"
                            size={14}
                            color={selectedVehicleId === vehicle.id ? theme.buttonText : theme.textSecondary}
                          />
                          <ThemedText
                            type="small"
                            style={{
                              color: selectedVehicleId === vehicle.id ? theme.buttonText : theme.text,
                              fontWeight: selectedVehicleId === vehicle.id ? "600" : "400",
                            }}
                          >
                            {vehicle.numberPlate}
                          </ThemedText>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                ) : null}
              </View>
            ) : null}

            <TripTypeButtons
              onSelect={handleStartTrip}
              disabled={gpsStatus !== "acquired"}
            />
            <ThemedText
              type="small"
              style={[styles.readyText, { color: theme.textSecondary }]}
            >
              {gpsStatus === "acquired" ? "Select trip type to start" : "Waiting for GPS..."}
            </ThemedText>
          </View>
        ) : (
          <View style={styles.trackingContent}>
            <TrackingDisplay
              status={trackingStatus}
              durationMs={durationMs - totalPausedMs.current}
              distanceKm={distanceKm}
            />
            <View style={styles.endButtonContainer}>
              <EndTripButton onPress={handleEndTrip} />
            </View>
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
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  idleContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  trackingContent: {
    flex: 1,
  },
  searchingImage: {
    width: 120,
    height: 120,
    marginBottom: Spacing.xl,
    opacity: 0.5,
  },
  readyText: {
    marginTop: Spacing.xl,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: "500",
  },
  permissionTitle: {
    marginBottom: Spacing.md,
    textAlign: "center",
  },
  permissionText: {
    marginBottom: Spacing["3xl"],
    textAlign: "center",
    paddingHorizontal: Spacing.xl,
  },
  endButtonContainer: {
    paddingHorizontal: Spacing.lg,
  },
  selectionContainer: {
    width: "100%",
    marginBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  selectionGroup: {
    gap: Spacing.sm,
  },
  selectionLabel: {
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: "600",
    marginLeft: Spacing.xs,
  },
  selectionScroll: {
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  selectionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
});
