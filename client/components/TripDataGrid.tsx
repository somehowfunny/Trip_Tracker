import React from "react";
import { View, StyleSheet, Pressable, Linking, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { formatDateTime, formatDuration, formatDistance } from "@/lib/storage";

interface TripDataGridProps {
  startTime: number;
  endTime: number;
  startLocation: string;
  endLocation: string;
  durationMs: number;
  distanceKm: number;
  startCoords?: { latitude: number; longitude: number } | null;
  endCoords?: { latitude: number; longitude: number } | null;
  showMapButtons?: boolean;
}

function DataCell({
  label,
  value,
  subValue,
  onPress,
  showMapIcon,
}: {
  label: string;
  value: string;
  subValue?: string;
  onPress?: () => void;
  showMapIcon?: boolean;
}) {
  const { theme } = useTheme();

  const content = (
    <View style={styles.cell}>
      <ThemedText
        style={[styles.cellLabel, { color: theme.textSecondary }]}
        type="small"
      >
        {label}
      </ThemedText>
      <View style={styles.cellValueRow}>
        <ThemedText 
          style={[
            styles.cellValue, 
            onPress ? { color: theme.link } : null
          ]} 
          type="body"
        >
          {value}
        </ThemedText>
        {showMapIcon ? (
          <Feather 
            name="external-link" 
            size={14} 
            color={theme.link} 
            style={styles.mapIcon}
          />
        ) : null}
      </View>
      {subValue ? (
        <ThemedText
          style={[styles.cellSubValue, { color: theme.textSecondary }]}
          type="small"
        >
          {subValue}
        </ThemedText>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable 
        onPress={onPress} 
        style={({ pressed }) => [
          styles.pressable,
          pressed ? { opacity: 0.6 } : null
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

function openInGoogleMaps(latitude: number, longitude: number, label: string) {
  const url = Platform.select({
    ios: `maps://app?daddr=${latitude},${longitude}&ll=${latitude},${longitude}`,
    android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodeURIComponent(label)})`,
    default: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
  });

  Linking.canOpenURL(url).then((supported) => {
    if (supported) {
      Linking.openURL(url);
    } else {
      const webUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
      Linking.openURL(webUrl);
    }
  });
}

export function TripDataGrid({
  startTime,
  endTime,
  startLocation,
  endLocation,
  durationMs,
  distanceKm,
  startCoords,
  endCoords,
  showMapButtons = false,
}: TripDataGridProps) {
  const { theme } = useTheme();
  const start = formatDateTime(startTime);
  const end = formatDateTime(endTime);

  const handleStartLocationPress = () => {
    if (startCoords) {
      openInGoogleMaps(startCoords.latitude, startCoords.longitude, "Start Location");
    }
  };

  const handleEndLocationPress = () => {
    if (endCoords) {
      openInGoogleMaps(endCoords.latitude, endCoords.longitude, "End Location");
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.surface }]}
    >
      <View style={styles.row}>
        <DataCell label="Start" value={start.date} subValue={start.time} />
        <DataCell label="End" value={end.date} subValue={end.time} />
      </View>
      <View style={[styles.divider, { backgroundColor: theme.border }]} />
      <View style={styles.row}>
        <DataCell 
          label="From" 
          value={startLocation} 
          onPress={showMapButtons && startCoords ? handleStartLocationPress : undefined}
          showMapIcon={showMapButtons && !!startCoords}
        />
        <DataCell 
          label="To" 
          value={endLocation}
          onPress={showMapButtons && endCoords ? handleEndLocationPress : undefined}
          showMapIcon={showMapButtons && !!endCoords}
        />
      </View>
      <View style={[styles.divider, { backgroundColor: theme.border }]} />
      <View style={styles.row}>
        <DataCell label="Duration" value={formatDuration(durationMs)} />
        <DataCell label="Distance" value={formatDistance(distanceKm)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cell: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  pressable: {
    flex: 1,
  },
  cellLabel: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cellValueRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  cellValue: {
    fontWeight: "500",
  },
  mapIcon: {
    marginLeft: Spacing.xs,
  },
  cellSubValue: {
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
});
