import { ActivityLevel, Goal, MobilityType, Profile, SciLevel } from './types';

/**
 * Calorie math for wheelchair users.
 *
 * Standard BMR/TDEE formulas and activity multipliers are calibrated on
 * ambulatory populations and are known to overestimate energy needs for
 * wheelchair users: reduced lean body mass lowers resting metabolic rate,
 * and manual wheelchair propulsion costs less total-body energy than
 * walking at a comparable perceived effort. The adjustments below are
 * estimates derived from published SCI energy-expenditure research
 * (e.g. Buchholz & Pencharz 2004; PVA Clinical Practice Guidelines for SCI;
 * Spungen et al.) and from the wheelchair-specific entries in the
 * Compendium of Physical Activities. They are reasonable starting points,
 * not a clinical prescription — the app says so, and recommends checking
 * with a physician or dietitian for individualized needs.
 */

// BMR reduction applied on top of Mifflin-St Jeor, reflecting lower lean
// body mass for different mobility/injury profiles.
const BMR_ADJUSTMENT: Record<MobilityType, Record<SciLevel, number>> = {
  manual_wheelchair_full: {
    tetraplegia: 0.78, // ~22% reduction
    paraplegia: 0.875, // ~12.5% reduction
    not_sci: 0.9,
    unknown: 0.88,
  },
  power_wheelchair_full: {
    tetraplegia: 0.75,
    paraplegia: 0.85,
    not_sci: 0.85,
    unknown: 0.83,
  },
  wheelchair_part_time: {
    tetraplegia: 0.85,
    paraplegia: 0.93,
    not_sci: 0.95,
    unknown: 0.93,
  },
};

// Activity multipliers calibrated lower than standard Harris-Benedict
// factors (1.2-1.9), since wheelchair propulsion/training generally uses
// less total energy than walking-based activity at a similar subjective
// activity level.
const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  sedentary: 1.15,
  light: 1.3,
  moderate: 1.5,
  very_active: 1.75,
};

export function mifflinStJeorBmr(profile: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'age'>): number {
  const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age;
  return profile.sex === 'male' ? base + 5 : base - 161;
}

export function adjustedBmr(profile: Profile): number {
  const raw = mifflinStJeorBmr(profile);
  const factor = BMR_ADJUSTMENT[profile.mobilityType][profile.sciLevel];
  return Math.round(raw * factor);
}

export function tdee(profile: Profile): number {
  const bmr = adjustedBmr(profile);
  return Math.round(bmr * ACTIVITY_MULTIPLIER[profile.activityLevel]);
}

// ~7700 kcal per kg of body weight change.
const KCAL_PER_KG = 7700;

export function dailyCalorieTarget(profile: Profile): number {
  const maintenance = tdee(profile);
  if (profile.goal === 'maintain') return maintenance;

  const weeklyKcalChange = profile.weeklyRateKg * KCAL_PER_KG;
  const dailyKcalChange = weeklyKcalChange / 7;

  const target =
    profile.goal === 'lose' ? maintenance - dailyKcalChange : maintenance + dailyKcalChange;

  // Safety floor so the target never drops into a dangerously low range.
  const floor = profile.sex === 'male' ? 1500 : 1200;
  return Math.max(Math.round(target), floor);
}

export function goalLabel(goal: Goal): string {
  switch (goal) {
    case 'lose':
      return 'Lose weight';
    case 'gain':
      return 'Gain weight';
    default:
      return 'Maintain weight';
  }
}

export function activityLevelLabel(level: ActivityLevel): string {
  switch (level) {
    case 'sedentary':
      return 'Sedentary (little wheelchair propulsion/exercise)';
    case 'light':
      return 'Light (daily propulsion, light exercise 1-3x/week)';
    case 'moderate':
      return 'Moderate (propulsion + structured exercise 3-5x/week)';
    case 'very_active':
      return 'Very active (competitive wheelchair athlete / daily training)';
  }
}

export function mobilityTypeLabel(type: MobilityType): string {
  switch (type) {
    case 'manual_wheelchair_full':
      return 'Manual wheelchair, full-time';
    case 'power_wheelchair_full':
      return 'Power wheelchair, full-time';
    case 'wheelchair_part_time':
      return 'Wheelchair part-time / other mobility aid';
  }
}

export function sciLevelLabel(level: SciLevel): string {
  switch (level) {
    case 'tetraplegia':
      return 'Tetraplegia (quadriplegia)';
    case 'paraplegia':
      return 'Paraplegia';
    case 'not_sci':
      return 'Not a spinal cord injury';
    case 'unknown':
      return "I'm not sure / prefer not to say";
  }
}

export function caloriesBurned(metValue: number, weightKg: number, durationMin: number): number {
  // kcal = MET * weight(kg) * duration(hours)
  return Math.round(metValue * weightKg * (durationMin / 60));
}
