import { NativeModules, Platform } from 'react-native';
import type { HKWorkoutQueriedSampleType } from 'react-native-health';

// react-native-health's own JS wrapper does
// `Object.assign({}, NativeModules.AppleHealthKit, ...)`, which drops every
// native method on this RN version (they aren't plain enumerable own
// properties), leaving e.g. `AppleHealthKit.initHealthKit` undefined. Call
// the native module directly instead of going through that wrapper.
interface AppleHealthKitNativeModule {
  initHealthKit(
    permissions: { permissions: { read: string[]; write: string[] } },
    callback: (error: string) => void
  ): void;
  getAnchoredWorkouts(
    options: { startDate: string; endDate: string; type: string },
    callback: (
      error: { message?: string } | null,
      results: { anchor: string; data: HKWorkoutQueriedSampleType[] } | null
    ) => void
  ): void;
}

const AppleHealthKitNative: AppleHealthKitNativeModule | undefined = NativeModules.AppleHealthKit;

export interface HealthWorkout {
  id: string;
  name: string;
  calories: number;
  durationMin: number;
  sourceName: string;
}

const permissions = {
  permissions: {
    read: ['Workout', 'ActiveEnergyBurned'],
    write: [],
  },
};

export function isHealthKitSupported(): boolean {
  return Platform.OS === 'ios' && !!AppleHealthKitNative;
}

let initialized = false;

export function initHealthKit(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!AppleHealthKitNative) {
      reject(new Error('Apple Health is not available on this device.'));
      return;
    }
    if (initialized) {
      resolve();
      return;
    }
    AppleHealthKitNative.initHealthKit(permissions, (error) => {
      if (error) {
        reject(new Error(error));
        return;
      }
      initialized = true;
      resolve();
    });
  });
}

export async function getTodaysWorkouts(): Promise<HealthWorkout[]> {
  await initHealthKit();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return new Promise((resolve, reject) => {
    AppleHealthKitNative!.getAnchoredWorkouts(
      {
        startDate: start.toISOString(),
        endDate: new Date().toISOString(),
        type: 'Workout',
      },
      (err, results) => {
        if (err) {
          reject(new Error(err.message || 'Failed to read workouts from Apple Health.'));
          return;
        }
        const workouts = (results?.data ?? []).map((w) => ({
          id: w.id,
          name: w.activityName || 'Workout',
          calories: Math.round(w.calories || 0),
          durationMin: Math.round((w.duration || 0) / 60),
          sourceName: w.sourceName,
        }));
        resolve(workouts);
      }
    );
  });
}
