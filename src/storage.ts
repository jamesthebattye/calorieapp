import AsyncStorage from '@react-native-async-storage/async-storage';
import { ExerciseEntry, FoodEntry, Profile, Recipe, ReminderSettings, WeightEntry } from './types';

const KEYS = {
  profile: '@wheelsfuel/profile',
  foodLog: '@wheelsfuel/foodlog',
  exerciseLog: '@wheelsfuel/exerciselog',
  weightLog: '@wheelsfuel/weightlog',
  reminder: '@wheelsfuel/reminder',
  recipes: '@wheelsfuel/recipes',
};

async function readList<T>(key: string): Promise<T[]> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T[]) : [];
}

async function writeList<T>(key: string, list: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(list));
}

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const ProfileStore = {
  async get(): Promise<Profile | null> {
    const raw = await AsyncStorage.getItem(KEYS.profile);
    return raw ? (JSON.parse(raw) as Profile) : null;
  },
  async save(profile: Profile): Promise<void> {
    await AsyncStorage.setItem(KEYS.profile, JSON.stringify(profile));
  },
  async clear(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.profile);
  },
};

export const FoodLogStore = {
  async all(): Promise<FoodEntry[]> {
    return readList<FoodEntry>(KEYS.foodLog);
  },
  async forDate(date: string): Promise<FoodEntry[]> {
    const all = await readList<FoodEntry>(KEYS.foodLog);
    return all.filter((e) => e.date === date);
  },
  async add(entry: Omit<FoodEntry, 'id' | 'createdAt'>): Promise<FoodEntry> {
    const all = await readList<FoodEntry>(KEYS.foodLog);
    const full: FoodEntry = { ...entry, id: makeId(), createdAt: Date.now() };
    all.push(full);
    await writeList(KEYS.foodLog, all);
    return full;
  },
  async remove(id: string): Promise<void> {
    const all = await readList<FoodEntry>(KEYS.foodLog);
    await writeList(KEYS.foodLog, all.filter((e) => e.id !== id));
  },
};

export const ExerciseLogStore = {
  async all(): Promise<ExerciseEntry[]> {
    return readList<ExerciseEntry>(KEYS.exerciseLog);
  },
  async forDate(date: string): Promise<ExerciseEntry[]> {
    const all = await readList<ExerciseEntry>(KEYS.exerciseLog);
    return all.filter((e) => e.date === date);
  },
  async add(entry: Omit<ExerciseEntry, 'id' | 'createdAt'>): Promise<ExerciseEntry> {
    const all = await readList<ExerciseEntry>(KEYS.exerciseLog);
    const full: ExerciseEntry = { ...entry, id: makeId(), createdAt: Date.now() };
    all.push(full);
    await writeList(KEYS.exerciseLog, all);
    return full;
  },
  async remove(id: string): Promise<void> {
    const all = await readList<ExerciseEntry>(KEYS.exerciseLog);
    await writeList(KEYS.exerciseLog, all.filter((e) => e.id !== id));
  },
};

export const WeightLogStore = {
  async all(): Promise<WeightEntry[]> {
    const list = await readList<WeightEntry>(KEYS.weightLog);
    return list.sort((a, b) => a.date.localeCompare(b.date));
  },
  async add(entry: Omit<WeightEntry, 'id' | 'createdAt'>): Promise<WeightEntry> {
    const all = await readList<WeightEntry>(KEYS.weightLog);
    const full: WeightEntry = { ...entry, id: makeId(), createdAt: Date.now() };
    all.push(full);
    await writeList(KEYS.weightLog, all);
    return full;
  },
  async remove(id: string): Promise<void> {
    const all = await readList<WeightEntry>(KEYS.weightLog);
    await writeList(KEYS.weightLog, all.filter((e) => e.id !== id));
  },
};

export const ReminderStore = {
  async get(): Promise<ReminderSettings | null> {
    const raw = await AsyncStorage.getItem(KEYS.reminder);
    return raw ? (JSON.parse(raw) as ReminderSettings) : null;
  },
  async save(settings: ReminderSettings): Promise<void> {
    await AsyncStorage.setItem(KEYS.reminder, JSON.stringify(settings));
  },
};

export const RecipeStore = {
  async all(): Promise<Recipe[]> {
    const list = await readList<Recipe>(KEYS.recipes);
    return list.sort((a, b) => a.name.localeCompare(b.name));
  },
  async get(id: string): Promise<Recipe | null> {
    const all = await readList<Recipe>(KEYS.recipes);
    return all.find((r) => r.id === id) ?? null;
  },
  async add(recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>): Promise<Recipe> {
    const all = await readList<Recipe>(KEYS.recipes);
    const now = Date.now();
    const full: Recipe = { ...recipe, id: makeId(), createdAt: now, updatedAt: now };
    all.push(full);
    await writeList(KEYS.recipes, all);
    return full;
  },
  async update(recipe: Recipe): Promise<Recipe> {
    const all = await readList<Recipe>(KEYS.recipes);
    const updated: Recipe = { ...recipe, updatedAt: Date.now() };
    await writeList(
      KEYS.recipes,
      all.map((r) => (r.id === recipe.id ? updated : r))
    );
    return updated;
  },
  async remove(id: string): Promise<void> {
    const all = await readList<Recipe>(KEYS.recipes);
    await writeList(KEYS.recipes, all.filter((r) => r.id !== id));
  },
};

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}
