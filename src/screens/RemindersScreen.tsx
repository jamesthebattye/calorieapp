import React, { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { BodyText, Button, Card, ChoiceGroup, Heading, Screen, SubHeading } from '../components/UI';
import { ReminderStore } from '../storage';
import { ReminderSettings } from '../types';
import {
  applyReminderSettings,
  formatTime,
  remindersSupported,
  requestReminderPermission,
} from '../notifications';

const PRESET_TIMES: { hour: number; minute: number }[] = [
  { hour: 8, minute: 0 },
  { hour: 12, minute: 30 },
  { hour: 18, minute: 30 },
  { hour: 20, minute: 0 },
];

function presetKey(hour: number, minute: number): string {
  return `${hour}:${minute}`;
}

export function RemindersScreen() {
  const [enabled, setEnabled] = useState(false);
  const [time, setTime] = useState(PRESET_TIMES[2]);
  const [status, setStatus] = useState('');

  const load = useCallback(async () => {
    const settings = await ReminderStore.get();
    if (settings) {
      setEnabled(settings.enabled);
      setTime({ hour: settings.hour, minute: settings.minute });
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleSave() {
    setStatus('');

    if (enabled && remindersSupported) {
      const granted = await requestReminderPermission();
      if (!granted) {
        setStatus('Notifications are turned off for this app. Enable them in your device settings to get meal reminders.');
        return;
      }
    }

    const settings: ReminderSettings = {
      enabled,
      hour: time.hour,
      minute: time.minute,
    };
    await applyReminderSettings(settings);
    setStatus(
      enabled
        ? `Reminder set for ${formatTime(time.hour, time.minute)} every day.`
        : 'Daily reminder turned off.'
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Heading>Meal reminders</Heading>
        <BodyText muted>
          Get a daily nudge so logging meals becomes a habit, not something you have to remember.
        </BodyText>

        {!remindersSupported && (
          <Card>
            <BodyText>
              Reminders aren't available in this web preview. Open the app on iOS or Android to turn them
              on.
            </BodyText>
          </Card>
        )}

        <Card>
          <ChoiceGroup<'on' | 'off'>
            label="Daily meal reminder"
            value={enabled ? 'on' : 'off'}
            onChange={(v) => setEnabled(v === 'on')}
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
            ]}
          />

          {enabled && (
            <ChoiceGroup<string>
              label="Remind me at"
              value={presetKey(time.hour, time.minute)}
              onChange={(v) => {
                const [h, m] = v.split(':').map(Number);
                setTime({ hour: h, minute: m });
              }}
              options={PRESET_TIMES.map((t) => ({
                value: presetKey(t.hour, t.minute),
                label: formatTime(t.hour, t.minute),
              }))}
            />
          )}

          <Button label="Save reminder" onPress={handleSave} disabled={!remindersSupported && enabled} />
          {status ? <BodyText muted>{status}</BodyText> : null}
        </Card>

        <Card>
          <SubHeading>Why this helps</SubHeading>
          <BodyText muted>
            One consistent prompt each day is often more effective than trying to remember every meal.
            You can change or turn off the reminder here at any time.
          </BodyText>
        </Card>
      </ScrollView>
    </Screen>
  );
}
