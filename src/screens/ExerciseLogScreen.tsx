import React, { useCallback, useMemo, useState } from 'react';
import { AccessibilityInfo, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { BodyText, Button, Card, ErrorText, Field, Heading, Screen, SubHeading } from '../components/UI';
import { ExerciseLogStore, ProfileStore, todayStr } from '../storage';
import { ExerciseEntry, Profile } from '../types';
import { WHEELCHAIR_ACTIVITIES } from '../data/exercises';
import { caloriesBurned } from '../calorie';
import { getTodaysWorkouts, isHealthKitSupported } from '../health';
import { theme, ThemeColors, useThemeColors } from '../theme';

export function ExerciseLogScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [entries, setEntries] = useState<ExerciseEntry[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedId, setSelectedId] = useState<string>(WHEELCHAIR_ACTIVITIES[0].id);
  const [duration, setDuration] = useState('30');
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const [syncError, setSyncError] = useState('');

  const load = useCallback(async () => {
    const p = await ProfileStore.get();
    setProfile(p);
    const todays = await ExerciseLogStore.forDate(todayStr());
    setEntries(todays.sort((a, b) => b.createdAt - a.createdAt));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const totalBurned = entries.reduce((sum, e) => sum + e.caloriesBurned, 0);
  const selectedActivity = WHEELCHAIR_ACTIVITIES.find((a) => a.id === selectedId)!;
  const durationMin = parseFloat(duration) || 0;
  const estimatedBurn = profile ? caloriesBurned(selectedActivity.met, profile.weightKg, durationMin) : 0;

  async function addExercise() {
    if (!profile) return;
    if (durationMin <= 0) {
      const message = 'Please enter a duration greater than 0 minutes.';
      setError(message);
      AccessibilityInfo.announceForAccessibility(message);
      return;
    }
    setError('');
    await ExerciseLogStore.add({
      date: todayStr(),
      activityId: selectedActivity.id,
      activityName: selectedActivity.name,
      met: selectedActivity.met,
      durationMin,
      caloriesBurned: estimatedBurn,
    });
    load();
  }

  async function removeEntry(id: string) {
    await ExerciseLogStore.remove(id);
    load();
  }

  async function syncFromHealth() {
    setSyncing(true);
    setSyncError('');
    setSyncStatus('');
    try {
      const workouts = await getTodaysWorkouts();
      const already = new Set(entries.map((e) => e.healthKitId).filter(Boolean));
      const toImport = workouts.filter((w) => !already.has(w.id));
      for (const w of toImport) {
        await ExerciseLogStore.add({
          date: todayStr(),
          activityId: 'healthkit',
          activityName: `${w.name} (Apple Health)`,
          met: 0,
          durationMin: w.durationMin,
          caloriesBurned: w.calories,
          source: 'healthkit',
          healthKitId: w.id,
        });
      }
      const message =
        toImport.length === 0
          ? 'No new Apple Health workouts found for today.'
          : `Synced ${toImport.length} workout${toImport.length === 1 ? '' : 's'} from Apple Health.`;
      setSyncStatus(message);
      AccessibilityInfo.announceForAccessibility(message);
      load();
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not sync with Apple Health.';
      setSyncError(message);
      AccessibilityInfo.announceForAccessibility(message);
    } finally {
      setSyncing(false);
    }
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
      <Heading>Exercise log</Heading>
      <BodyText muted>
        MET values below are the wheelchair/arm-based entries from the Compendium of Physical
        Activities - estimates, not exact measurements.
      </BodyText>

      <Card>
        <SubHeading>Today: {totalBurned} kcal burned</SubHeading>
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={<BodyText muted>No exercise logged yet today.</BodyText>}
          renderItem={({ item }) => (
            <View style={styles.entryRow}>
              <View style={styles.entryTextWrap}>
                <BodyText>{item.activityName}</BodyText>
                <BodyText muted>{item.durationMin} min - {item.caloriesBurned} kcal</BodyText>
              </View>
              <Pressable
                onPress={() => removeEntry(item.id)}
                accessible
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.activityName}`}
                style={styles.removeBtn}
              >
                <BodyText>✕</BodyText>
              </Pressable>
            </View>
          )}
        />
      </Card>

      {isHealthKitSupported() ? (
        <Card>
          <SubHeading>Sync from Apple Health</SubHeading>
          <BodyText muted>
            Imports today&apos;s workouts (including ones recorded on Apple Watch) as exercise
            entries, using the calories Apple Health calculated for them.
          </BodyText>
          {syncStatus ? <BodyText>{syncStatus}</BodyText> : null}
          {syncError ? <ErrorText>{syncError}</ErrorText> : null}
          <Button
            label={syncing ? 'Syncing...' : 'Sync from Apple Health'}
            variant="secondary"
            onPress={syncFromHealth}
            disabled={syncing}
          />
        </Card>
      ) : null}

      <Card>
        <SubHeading>Choose an activity</SubHeading>
        <FlatList
          data={WHEELCHAIR_ACTIVITIES}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => {
            const selected = item.id === selectedId;
            return (
              <Pressable
                onPress={() => setSelectedId(item.id)}
                accessible
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={item.name}
                style={[styles.activityRow, selected && styles.activityRowSelected]}
              >
                <View style={styles.activityTextWrap}>
                  <BodyText>{item.name}</BodyText>
                  <BodyText muted>MET {item.met}</BodyText>
                </View>
                <Text style={styles.activityCheck}>{selected ? '✓' : ''}</Text>
              </Pressable>
            );
          }}
        />

        <Field
          label="Duration (minutes)"
          value={duration}
          onChangeText={setDuration}
          keyboardType="number-pad"
          placeholder="e.g. 30"
        />
        <BodyText muted>Estimated burn: {estimatedBurn} kcal</BodyText>
        {error ? <ErrorText>{error}</ErrorText> : null}
        <Button label="Log exercise" onPress={addExercise} />
      </Card>
      </ScrollView>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    entryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing(1),
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    entryTextWrap: {
      flex: 1,
    },
    removeBtn: {
      minWidth: theme.minTouchTarget,
      minHeight: theme.minTouchTarget,
      alignItems: 'center',
      justifyContent: 'center',
    },
    activityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: theme.minTouchTarget,
      paddingHorizontal: theme.spacing(1),
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    activityRowSelected: {
      backgroundColor: colors.surfaceAlt,
      borderRadius: theme.radius,
    },
    activityTextWrap: {
      flex: 1,
    },
    activityCheck: {
      width: 24,
      textAlign: 'center',
      fontSize: theme.fontSize.lg,
      fontWeight: '700',
      color: colors.primary,
    },
  });
}
