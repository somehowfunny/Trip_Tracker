import React from "react";
import { View, StyleSheet } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";

import TrackingScreen from "@/screens/TrackingScreen";
import TripSummaryScreen from "@/screens/TripSummaryScreen";
import TripHistoryScreen from "@/screens/TripHistoryScreen";
import TripDetailScreen from "@/screens/TripDetailScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

export type RootStackParamList = {
  Tracking: undefined;
  TripSummary: { tripId: string };
  TripHistory: undefined;
  TripDetail: { tripId: string };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const { theme } = useTheme();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Tracking"
        component={TrackingScreen}
        options={({ navigation }) => ({
          headerTitle: () => <HeaderTitle title="Trip Tracker" />,
          headerLeft: () => (
            <HeaderButton
              onPress={() => navigation.navigate("Settings")}
              pressColor="transparent"
              pressOpacity={0.4}
            >
              <Feather name="settings" size={22} color={theme.text} />
            </HeaderButton>
          ),
          headerRight: () => (
            <HeaderButton
              onPress={() => navigation.navigate("TripHistory")}
              pressColor="transparent"
              pressOpacity={0.4}
            >
              <Feather name="list" size={22} color={theme.text} />
            </HeaderButton>
          ),
        })}
      />
      <Stack.Screen
        name="TripSummary"
        component={TripSummaryScreen}
        options={{
          headerTitle: "Trip Summary",
          headerBackVisible: false,
          gestureEnabled: false,
          headerTransparent: false,
        }}
      />
      <Stack.Screen
        name="TripHistory"
        component={TripHistoryScreen}
        options={{
          headerTitle: "Trip History",
        }}
      />
      <Stack.Screen
        name="TripDetail"
        component={TripDetailScreen}
        options={{
          headerTitle: "Trip Details",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerTitle: "Settings",
        }}
      />
    </Stack.Navigator>
  );
}
