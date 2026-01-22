import React from "react";
import { View, StyleSheet } from "react-native";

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
}

function DataCell({
  label,
  value,
  subValue,
}: {
  label: string;
  value: string;
  subValue?: string;
}) {
  const { theme } = useTheme();

  return (
    <View style={styles.cell}>
      <ThemedText
        style={[styles.cellLabel, { color: theme.textSecondary }]}
        type="small"
      >
        {label}
      </ThemedText>
      <ThemedText style={styles.cellValue} type="body">
        {value}
      </ThemedText>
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
}

export function TripDataGrid({
  startTime,
  endTime,
  startLocation,
  endLocation,
  durationMs,
  distanceKm,
}: TripDataGridProps) {
  const { theme } = useTheme();
  const start = formatDateTime(startTime);
  const end = formatDateTime(endTime);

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
        <DataCell label="From" value={startLocation} />
        <DataCell label="To" value={endLocation} />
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
  cellLabel: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cellValue: {
    fontWeight: "500",
  },
  cellSubValue: {
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
});
