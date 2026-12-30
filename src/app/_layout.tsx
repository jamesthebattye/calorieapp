import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useThemeColors } from '../theme';
import { restoreRemindersOnLaunch } from '../notifications';

export default function RootLayout() {
  const scheme = useColorScheme();
  const colors = useThemeColors();

  useEffect(() => {
    restoreRemindersOnLaunch();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ title: 'Welcome' }} />
        <Stack.Screen name="dashboard" options={{ title: 'WheelsFuel' }} />
        <Stack.Screen name="food-log" options={{ title: 'Food log' }} />
        <Stack.Screen name="exercise-log" options={{ title: 'Exercise log' }} />
        <Stack.Screen name="weight" options={{ title: 'Weight' }} />
        <Stack.Screen name="reminders" options={{ title: 'Reminders' }} />
        <Stack.Screen name="recipes" options={{ title: 'My recipes' }} />
        <Stack.Screen name="recipe-editor" options={{ title: 'Recipe' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
