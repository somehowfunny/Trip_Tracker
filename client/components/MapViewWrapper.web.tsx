import React from "react";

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

export function MapViewWrapper(_props: MapViewWrapperProps) {
  return null;
}
