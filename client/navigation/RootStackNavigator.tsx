import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";

import TrackingScreen from "@/screens/TrackingScreen";
import TripSummaryScreen from "@/screens/TripSummaryScreen";
import TripHistoryScreen from "@/screens/TripHistoryScreen";
import TripDetailScreen from "@/screens/TripDetailScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useTheme } from "@/hooks/useTheme";

export type RootStackParamList = {
  Tracking: undefined;
  TripSummary: { tripId: string };
  TripHistory: undefined;
  TripDetail: { tripId: string };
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
    </Stack.Navigator>
  );
}
