import React, { useCallback, useMemo, useState } from 'react';
import { AccessibilityInfo, ScrollView, View, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { BodyText, Button, Card, ErrorText, Field, Heading, ProgressBar, Screen, SubHeading } from '../components/UI';
import { ProfileStore, WeightLogStore, todayStr } from '../storage';
import { Profile, WeightEntry } from '../types';
import { WeightChart } from '../components/WeightChart';
import { computeWeightProgress, estimatedGoalDateLabel, paceStatusLabel } from '../progress';
import { theme, ThemeColors, useThemeColors } from '../theme';

export function WeightScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [weight, setWeight] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [all, p] = await Promise.all([WeightLogStore.all(), ProfileStore.get()]);
    setEntries(all);
    setProfile(p);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function logWeight() {
    const w = parseFloat(weight);
    if (!weight.trim() || isNaN(w) || w < 25 || w > 300) {
      const message = 'Please enter a weight between 25 and 300 kg.';
      setError(message);
      AccessibilityInfo.announceForAccessibility(message);
      return;
    }
    setError('');
    await WeightLogStore.add({ date: todayStr(), weightKg: w });

    const currentProfile = await ProfileStore.get();
    if (currentProfile) {
      await ProfileStore.save({ ...currentProfile, weightKg: w });
    }
    setWeight('');
    load();
  }

  const progress = profile ? computeWeightProgress(entries, profile) : null;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Heading>Weight</Heading>

        {progress && profile && (profile.goal === 'lose' || profile.goal === 'gain') && (
          <Card>
            <SubHeading>Progress toward your goal</SubHeading>
            <View style={styles.statsRow}>
              <Stat label="Start" value={`${progress.startWeightKg} kg`} />
              <Stat label="Current" value={`${progress.currentWeightKg} kg`} />
              <Stat label="Goal" value={progress.goalWeightKg != null ? `${progress.goalWeightKg} kg` : '-'} />
            </View>

            {progress.percentToGoal != null && (
              <View style={styles.progressWrap}>
                <ProgressBar
                  percent={progress.percentToGoal}
                  label={`${progress.percentToGoal}% of the way to your goal weight`}
                />
                <BodyText muted>
                  {progress.kgRemaining != null && progress.kgRemaining > 0
                    ? `${progress.percentToGoal}% there - ${progress.kgRemaining} kg to go`
                    : 'Goal weight reached!'}
                </BodyText>
              </View>
            )}

            {progress.paceKgPerWeek != null && (
              <View style={styles.paceWrap}>
                <BodyText>
                  Averaging {Math.abs(progress.paceKgPerWeek)} kg/week{' '}
                  {progress.paceKgPerWeek >= 0 ? 'toward your goal' : 'away from your goal'}
                  {profile.weeklyRateKg ? ` (target ${profile.weeklyRateKg} kg/week)` : ''}
                </BodyText>
                {progress.paceStatus && <BodyText muted>{paceStatusLabel(progress.paceStatus)}</BodyText>}
                {progress.estDaysToGoal != null && (
                  <BodyText muted>
                    At this pace, you&apos;ll reach your goal around {estimatedGoalDateLabel(progress.estDaysToGoal)}.
                  </BodyText>
                )}
              </View>
            )}

            {progress.paceKgPerWeek == null && (
              <BodyText muted>Log weight on at least two different days to see your pace.</BodyText>
            )}
          </Card>
        )}

        <Card>
          <SubHeading>Trend</SubHeading>
          <WeightChart entries={entries} />
        </Card>

        <Card>
          <SubHeading>Log today&apos;s weight</SubHeading>
          <Field
            label="Weight (kg)"
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            placeholder="e.g. 68.5"
          />
          {error ? <ErrorText>{error}</ErrorText> : null}
          <Button label="Save weight" onPress={logWeight} />
        </Card>
      </ScrollView>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={staticStyles.statItem}>
      <BodyText muted>{label}</BodyText>
      <SubHeading>{value}</SubHeading>
    </View>
  );
}

const staticStyles = StyleSheet.create({
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
});

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: theme.spacing(1.5),
    },
    progressWrap: {
      marginBottom: theme.spacing(1.5),
    },
    paceWrap: {
      paddingTop: theme.spacing(1),
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
  });
}
