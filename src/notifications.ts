import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { ReminderStore } from './storage';
import { ReminderSettings } from './types';

const CHANNEL_ID = 'meal-reminders';

export const remindersSupported = Platform.OS === 'android' || Platform.OS === 'ios';

export function formatTime(hour: number, minute: number): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Meal logging reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function requestReminderPermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: true, allowSound: true },
  });
  return requested.granted;
}

export async function applyReminderSettings(settings: ReminderSettings): Promise<ReminderSettings> {
  if (!remindersSupported) return settings;

  if (settings.notificationId) {
    await Notifications.cancelScheduledNotificationAsync(settings.notificationId).catch(() => {});
  }

  if (!settings.enabled) {
    const next = { ...settings, notificationId: undefined };
    await ReminderStore.save(next);
    return next;
  }

  await ensureAndroidChannel();
  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Log your meals',
      body: "Don't forget to log what you've eaten today in WheelsFuel.",
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: settings.hour,
      minute: settings.minute,
      channelId: CHANNEL_ID,
    },
  });

  const next = { ...settings, notificationId };
  await ReminderStore.save(next);
  return next;
}

export async function restoreRemindersOnLaunch(): Promise<void> {
  if (!remindersSupported) return;
  const settings = await ReminderStore.get();
  if (!settings?.enabled) return;

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const stillScheduled = settings.notificationId
    ? scheduled.some((n) => n.identifier === settings.notificationId)
    : false;
  if (stillScheduled) return;

  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return;

  await applyReminderSettings(settings);
}
