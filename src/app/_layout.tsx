import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { theme } from '../theme';
import { restoreRemindersOnLaunch } from '../notifications';

export default function RootLayout() {
  useEffect(() => {
    restoreRemindersOnLaunch();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.text,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ title: 'Welcome' }} />
        <Stack.Screen name="dashboard" options={{ title: 'WheelsFuel' }} />
        <Stack.Screen name="food-log" options={{ title: 'Food log' }} />
        <Stack.Screen name="exercise-log" options={{ title: 'Exercise log' }} />
        <Stack.Screen name="weight" options={{ title: 'Weight' }} />
        <Stack.Screen name="reminders" options={{ title: 'Reminders' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
