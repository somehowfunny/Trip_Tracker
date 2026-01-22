export interface LocationPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  speed: number | null;
}

export type TripType = "business" | "private";

export interface Driver {
  id: string;
  firstName: string;
  lastName: string;
  createdAt: number;
}

export interface Vehicle {
  id: string;
  numberPlate: string;
  createdAt: number;
}

export interface Trip {
  id: string;
  tripType: TripType;
  startTime: number;
  endTime: number | null;
  startLocation: LocationPoint | null;
  endLocation: LocationPoint | null;
  route: LocationPoint[];
  durationMs: number;
  pausedDurationMs: number;
  distanceKm: number;
  driverSignature: string | null;
  coDriverSignature: string | null;
  isLocked: boolean;
  createdAt: number;
  driverId: string | null;
  vehicleId: string | null;
}

export interface TripSummary {
  id: string;
  startTime: number;
  endTime: number;
  startLocationName: string;
  endLocationName: string;
  durationMs: number;
  distanceKm: number;
}

export type TrackingStatus = "idle" | "tracking" | "paused";
