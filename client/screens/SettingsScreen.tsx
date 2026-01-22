import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { Driver, Vehicle } from "@/types/trip";
import {
  getDrivers,
  saveDriver,
  deleteDriver,
  generateDriverId,
  getVehicles,
  saveVehicle,
  deleteVehicle,
  generateVehicleId,
} from "@/lib/storage";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [newDriverFirst, setNewDriverFirst] = useState("");
  const [newDriverLast, setNewDriverLast] = useState("");
  const [newPlate, setNewPlate] = useState("");
  const [showAddDriver, setShowAddDriver] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);

  const loadData = useCallback(async () => {
    const [loadedDrivers, loadedVehicles] = await Promise.all([
      getDrivers(),
      getVehicles(),
    ]);
    setDrivers(loadedDrivers);
    setVehicles(loadedVehicles);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddDriver = async () => {
    if (!newDriverFirst.trim() || !newDriverLast.trim()) {
      Alert.alert("Required", "Please enter both first and last name.");
      return;
    }

    const driver: Driver = {
      id: generateDriverId(),
      firstName: newDriverFirst.trim(),
      lastName: newDriverLast.trim(),
      createdAt: Date.now(),
    };

    await saveDriver(driver);
    setDrivers((prev) => [...prev, driver]);
    setNewDriverFirst("");
    setNewDriverLast("");
    setShowAddDriver(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleDeleteDriver = async (driverId: string) => {
    Alert.alert("Delete Driver", "Are you sure you want to remove this driver?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteDriver(driverId);
          setDrivers((prev) => prev.filter((d) => d.id !== driverId));
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        },
      },
    ]);
  };

  const handleAddVehicle = async () => {
    if (!newPlate.trim()) {
      Alert.alert("Required", "Please enter a number plate.");
      return;
    }

    const vehicle: Vehicle = {
      id: generateVehicleId(),
      numberPlate: newPlate.trim().toUpperCase(),
      createdAt: Date.now(),
    };

    await saveVehicle(vehicle);
    setVehicles((prev) => [...prev, vehicle]);
    setNewPlate("");
    setShowAddVehicle(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    Alert.alert("Delete Vehicle", "Are you sure you want to remove this vehicle?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteVehicle(vehicleId);
          setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing["2xl"],
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Drivers
          </ThemedText>
          <Pressable
            style={[styles.addButton, { backgroundColor: theme.accent }]}
            onPress={() => setShowAddDriver(!showAddDriver)}
            testID="button-add-driver"
          >
            <Feather
              name={showAddDriver ? "x" : "plus"}
              size={20}
              color={theme.buttonText}
            />
          </Pressable>
        </View>

        {showAddDriver ? (
          <View style={[styles.addForm, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <TextInput
              style={[styles.input, { backgroundColor: theme.signatureCanvas, borderColor: theme.signatureBorder, color: theme.text }]}
              placeholder="First Name"
              placeholderTextColor={theme.textSecondary}
              value={newDriverFirst}
              onChangeText={setNewDriverFirst}
              autoCapitalize="words"
              testID="input-driver-first"
            />
            <TextInput
              style={[styles.input, { backgroundColor: theme.signatureCanvas, borderColor: theme.signatureBorder, color: theme.text }]}
              placeholder="Last Name"
              placeholderTextColor={theme.textSecondary}
              value={newDriverLast}
              onChangeText={setNewDriverLast}
              autoCapitalize="words"
              testID="input-driver-last"
            />
            <Pressable
              style={[styles.saveButton, { backgroundColor: theme.accent }]}
              onPress={handleAddDriver}
              testID="button-save-driver"
            >
              <ThemedText style={[styles.saveButtonText, { color: theme.buttonText }]}>
                Add Driver
              </ThemedText>
            </Pressable>
          </View>
        ) : null}

        {drivers.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <Feather name="user" size={24} color={theme.textSecondary} />
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              No drivers added
            </ThemedText>
          </View>
        ) : (
          drivers.map((driver) => (
            <View
              key={driver.id}
              style={[styles.listItem, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}
            >
              <View style={styles.listItemContent}>
                <Feather name="user" size={20} color={theme.textSecondary} />
                <ThemedText type="body" style={styles.listItemText}>
                  {driver.firstName} {driver.lastName}
                </ThemedText>
              </View>
              <Pressable
                onPress={() => handleDeleteDriver(driver.id)}
                hitSlop={12}
                testID={`button-delete-driver-${driver.id}`}
              >
                <Feather name="trash-2" size={18} color={theme.warning} />
              </Pressable>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Vehicles
          </ThemedText>
          <Pressable
            style={[styles.addButton, { backgroundColor: theme.accent }]}
            onPress={() => setShowAddVehicle(!showAddVehicle)}
            testID="button-add-vehicle"
          >
            <Feather
              name={showAddVehicle ? "x" : "plus"}
              size={20}
              color={theme.buttonText}
            />
          </Pressable>
        </View>

        {showAddVehicle ? (
          <View style={[styles.addForm, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <TextInput
              style={[styles.input, { backgroundColor: theme.signatureCanvas, borderColor: theme.signatureBorder, color: theme.text }]}
              placeholder="Number Plate"
              placeholderTextColor={theme.textSecondary}
              value={newPlate}
              onChangeText={setNewPlate}
              autoCapitalize="characters"
              testID="input-number-plate"
            />
            <Pressable
              style={[styles.saveButton, { backgroundColor: theme.accent }]}
              onPress={handleAddVehicle}
              testID="button-save-vehicle"
            >
              <ThemedText style={[styles.saveButtonText, { color: theme.buttonText }]}>
                Add Vehicle
              </ThemedText>
            </Pressable>
          </View>
        ) : null}

        {vehicles.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <Feather name="truck" size={24} color={theme.textSecondary} />
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              No vehicles added
            </ThemedText>
          </View>
        ) : (
          vehicles.map((vehicle) => (
            <View
              key={vehicle.id}
              style={[styles.listItem, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}
            >
              <View style={styles.listItemContent}>
                <Feather name="truck" size={20} color={theme.textSecondary} />
                <ThemedText type="body" style={styles.listItemText}>
                  {vehicle.numberPlate}
                </ThemedText>
              </View>
              <Pressable
                onPress={() => handleDeleteVehicle(vehicle.id)}
                hitSlop={12}
                testID={`button-delete-vehicle-${vehicle.id}`}
              >
                <Feather name="trash-2" size={18} color={theme.warning} />
              </Pressable>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontWeight: "600",
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
  },
  addForm: {
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
  },
  saveButton: {
    height: 44,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  saveButtonText: {
    fontWeight: "600",
    fontSize: 16,
  },
  emptyState: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: "center",
    gap: Spacing.sm,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  listItemContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  listItemText: {
    fontWeight: "500",
  },
});
