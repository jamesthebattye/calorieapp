import { Profile, WeightEntry } from './types';

export interface WeightProgress {
  startWeightKg: number;
  startDate: string;
  currentWeightKg: number;
  currentDate: string;
  totalChangeKg: number; // currentWeightKg - startWeightKg (negative = weight lost)
  goalWeightKg?: number;
  kgRemaining?: number; // kg still to go in the goal direction, floored at 0
  percentToGoal?: number; // 0-100
  paceKgPerWeek?: number; // positive = progressing toward the goal, per week
  paceStatus?: 'ahead' | 'on_pace' | 'behind' | 'reversing';
  estDaysToGoal?: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function computeWeightProgress(entries: WeightEntry[], profile: Profile): WeightProgress | null {
  if (entries.length === 0) return null;

  const start = entries[0];
  const current = entries[entries.length - 1];
  const totalChangeKg = current.weightKg - start.weightKg;

  const progress: WeightProgress = {
    startWeightKg: start.weightKg,
    startDate: start.date,
    currentWeightKg: current.weightKg,
    currentDate: current.date,
    totalChangeKg: round1(totalChangeKg),
    goalWeightKg: profile.goalWeightKg,
  };

  const goalWeightKg = profile.goalWeightKg;
  if (goalWeightKg != null && (profile.goal === 'lose' || profile.goal === 'gain')) {
    const totalNeededKg = Math.abs(start.weightKg - goalWeightKg);
    const progressedKg =
      profile.goal === 'lose' ? start.weightKg - current.weightKg : current.weightKg - start.weightKg;
    const remainingKg =
      profile.goal === 'lose' ? current.weightKg - goalWeightKg : goalWeightKg - current.weightKg;

    progress.kgRemaining = round1(Math.max(0, remainingKg));
    progress.percentToGoal =
      totalNeededKg > 0 ? Math.max(0, Math.min(100, Math.round((progressedKg / totalNeededKg) * 100))) : 100;
  }

  const daysBetween = (new Date(current.date).getTime() - new Date(start.date).getTime()) / DAY_MS;
  if (daysBetween >= 1 && (profile.goal === 'lose' || profile.goal === 'gain')) {
    const weeklyChangeRate = (totalChangeKg / daysBetween) * 7;
    const paceTowardGoal = profile.goal === 'lose' ? -weeklyChangeRate : weeklyChangeRate;
    progress.paceKgPerWeek = round1(paceTowardGoal);

    if (profile.weeklyRateKg > 0) {
      if (paceTowardGoal <= 0) progress.paceStatus = 'reversing';
      else if (paceTowardGoal >= profile.weeklyRateKg * 1.15) progress.paceStatus = 'ahead';
      else if (paceTowardGoal >= profile.weeklyRateKg * 0.7) progress.paceStatus = 'on_pace';
      else progress.paceStatus = 'behind';
    }

    if (progress.kgRemaining != null && progress.kgRemaining > 0 && paceTowardGoal > 0) {
      const perDay = paceTowardGoal / 7;
      progress.estDaysToGoal = Math.round(progress.kgRemaining / perDay);
    }
  }

  return progress;
}

export function paceStatusLabel(status: WeightProgress['paceStatus']): string {
  switch (status) {
    case 'ahead':
      return 'Ahead of pace';
    case 'on_pace':
      return 'On pace';
    case 'behind':
      return 'Behind pace';
    case 'reversing':
      return 'Moving the wrong way';
    default:
      return '';
  }
}

export function estimatedGoalDateLabel(estDaysToGoal: number): string {
  const d = new Date(Date.now() + estDaysToGoal * DAY_MS);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
