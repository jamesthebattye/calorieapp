export type Sex = 'male' | 'female';

export type MobilityType =
  | 'manual_wheelchair_full'
  | 'power_wheelchair_full'
  | 'wheelchair_part_time';

export type SciLevel = 'tetraplegia' | 'paraplegia' | 'not_sci' | 'unknown';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active';

export type Goal = 'lose' | 'maintain' | 'gain';

export interface Profile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  mobilityType: MobilityType;
  sciLevel: SciLevel;
  activityLevel: ActivityLevel;
  goal: Goal;
  weeklyRateKg: number;
  goalWeightKg?: number;
}

export interface FoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  calories: number;
  servingDesc: string;
  protein?: number;
  carbs?: number;
  fat?: number;
  source: 'manual' | 'barcode' | 'local-db';
  barcode?: string;
  photoUri?: string;
  createdAt: number;
}

export interface ExerciseEntry {
  id: string;
  date: string;
  activityId: string;
  activityName: string;
  met: number;
  durationMin: number;
  caloriesBurned: number;
  createdAt: number;
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
  createdAt: number;
}

export interface ReminderSettings {
  enabled: boolean;
  hour: number;
  minute: number;
  notificationId?: string;
}

export interface WheelchairActivity {
  id: string;
  name: string;
  met: number;
  category: 'propulsion' | 'sport' | 'training' | 'leisure';
}
