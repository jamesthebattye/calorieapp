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
  source: 'manual' | 'barcode' | 'local-db' | 'recipe';
  barcode?: string;
  photoUri?: string;
  recipeId?: string;
  createdAt: number;
}

// One ingredient's contribution to the whole recipe (the total amount used,
// not a per-portion amount — the recipe is divided into portions afterward).
export interface RecipeIngredient {
  id: string;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface Recipe {
  id: string;
  name: string;
  servings: number;
  ingredients: RecipeIngredient[];
  createdAt: number;
  updatedAt: number;
}

export interface ExerciseEntry {
  id: string;
  date: string;
  activityId: string;
  activityName: string;
  met: number;
  durationMin: number;
  caloriesBurned: number;
  source?: 'manual' | 'healthkit';
  healthKitId?: string;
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
