import AsyncStorage from "@react-native-async-storage/async-storage";
import { Trip } from "@/types/trip";

const TRIPS_KEY = "@car_tracker_trips";

export async function getTrips(): Promise<Trip[]> {
  try {
    const data = await AsyncStorage.getItem(TRIPS_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error("Error loading trips:", error);
    return [];
  }
}

export async function saveTrip(trip: Trip): Promise<void> {
  try {
    const trips = await getTrips();
    const existingIndex = trips.findIndex((t) => t.id === trip.id);
    if (existingIndex >= 0) {
      trips[existingIndex] = trip;
    } else {
      trips.unshift(trip);
    }
    await AsyncStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
  } catch (error) {
    console.error("Error saving trip:", error);
    throw error;
  }
}

export async function deleteTrip(tripId: string): Promise<void> {
  try {
    const trips = await getTrips();
    const filtered = trips.filter((t) => t.id !== tripId);
    await AsyncStorage.setItem(TRIPS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error deleting trip:", error);
    throw error;
  }
}

export async function getTripById(tripId: string): Promise<Trip | null> {
  try {
    const trips = await getTrips();
    return trips.find((t) => t.id === tripId) || null;
  } catch (error) {
    console.error("Error getting trip:", error);
    return null;
  }
}

export function generateTripId(): string {
  return `trip_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatDateTime(timestamp: number): { date: string; time: string } {
  const date = new Date(timestamp);
  return {
    date: date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    time: date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export function formatDistance(km: number): string {
  return `${km.toFixed(2)} km`;
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}
