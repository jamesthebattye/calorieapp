import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Button, BodyText, Card, Heading, Screen, SubHeading } from '../components/UI';
import { ExerciseLogStore, FoodLogStore, ProfileStore, todayStr } from '../storage';
import { Profile } from '../types';
import { dailyCalorieTarget, goalLabel } from '../calorie';
import { theme, ThemeColors, useThemeColors } from '../theme';

export function DashboardScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [consumed, setConsumed] = useState(0);
  const [burned, setBurned] = useState(0);

  const load = useCallback(async () => {
    const p = await ProfileStore.get();
    setProfile(p);
    const today = todayStr();
    const foods = await FoodLogStore.forDate(today);
    const exercises = await ExerciseLogStore.forDate(today);
    setConsumed(foods.reduce((sum, f) => sum + f.calories, 0));
    setBurned(exercises.reduce((sum, e) => sum + e.caloriesBurned, 0));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (!profile) {
    return (
      <Screen>
        <BodyText>Loading...</BodyText>
      </Screen>
    );
  }

  const target = dailyCalorieTarget(profile);
  const remaining = target - consumed + burned;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Heading>Hi {profile.name}</Heading>
        <BodyText muted>Goal: {goalLabel(profile.goal)}</BodyText>

        <Card>
          <SubHeading>Today</SubHeading>
          <View style={styles.row}>
            <Stat label="Target" value={target} />
            <Stat label="Eaten" value={consumed} />
            <Stat label="Exercise" value={burned} accent />
          </View>
          <View style={styles.remainingWrap}>
            <BodyText>
              {remaining >= 0 ? `${remaining} kcal remaining today` : `${Math.abs(remaining)} kcal over target`}
            </BodyText>
          </View>
        </Card>

        <Button label="Log food" onPress={() => router.push('/food-log')} />
        <Button label="Log exercise" onPress={() => router.push('/exercise-log')} />
        <Button label="Log weight" onPress={() => router.push('/weight')} />
        <Button label="My recipes" variant="secondary" onPress={() => router.push('/recipes')} />
        <Button label="Meal reminders" variant="secondary" onPress={() => router.push('/reminders')} />
        <Button label="Edit profile" variant="secondary" onPress={() => router.push('/onboarding')} />
      </ScrollView>
    </Screen>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value} kilocalories`}
      style={staticStyles.statWrap}
    >
      <BodyText muted>{label}</BodyText>
      <SubHeading>{value}</SubHeading>
    </View>
  );
}

const staticStyles = StyleSheet.create({
  statWrap: {
    alignItems: 'center',
    flex: 1,
  },
});

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: theme.spacing(1),
    },
    remainingWrap: {
      marginTop: theme.spacing(1.5),
      paddingTop: theme.spacing(1.5),
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
  });
}
