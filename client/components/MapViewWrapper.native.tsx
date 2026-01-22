import React from "react";
import { StyleSheet } from "react-native";
import MapView, { Polyline, PROVIDER_DEFAULT } from "react-native-maps";
import { useTheme } from "@/hooks/useTheme";

interface MapViewWrapperProps {
  showMap: boolean;
  region?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  routeCoordinates?: Array<{ latitude: number; longitude: number }>;
}

export function MapViewWrapper({
  showMap,
  region,
  routeCoordinates,
}: MapViewWrapperProps) {
  const { theme, isDark } = useTheme();

  if (!showMap || !region) {
    return null;
  }

  return (
    <MapView
      style={StyleSheet.absoluteFill}
      provider={PROVIDER_DEFAULT}
      initialRegion={region}
      showsUserLocation
      followsUserLocation
      userInterfaceStyle={isDark ? "dark" : "light"}
    >
      {routeCoordinates && routeCoordinates.length > 1 ? (
        <Polyline
          coordinates={routeCoordinates}
          strokeColor={theme.accent}
          strokeWidth={4}
        />
      ) : null}
    </MapView>
  );
}
