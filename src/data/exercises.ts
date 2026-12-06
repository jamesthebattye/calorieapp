import { WheelchairActivity } from '../types';

// MET values adapted from the wheelchair/arm-based entries in the
// Compendium of Physical Activities. Approximate — used for estimating
// calories burned, not a clinical measurement.
export const WHEELCHAIR_ACTIVITIES: WheelchairActivity[] = [
  { id: 'propulsion_leisure', name: 'Wheelchair propulsion, leisurely pace', met: 2.0, category: 'propulsion' },
  { id: 'propulsion_general', name: 'Wheelchair propulsion, self-propelling, general', met: 3.0, category: 'propulsion' },
  { id: 'propulsion_vigorous', name: 'Wheelchair propulsion, rapid/uphill', met: 5.0, category: 'propulsion' },
  { id: 'handcycling_leisure', name: 'Handcycling, leisure', met: 5.0, category: 'sport' },
  { id: 'handcycling_racing', name: 'Handcycling, vigorous/racing', met: 8.5, category: 'sport' },
  { id: 'wheelchair_basketball', name: 'Wheelchair basketball', met: 6.0, category: 'sport' },
  { id: 'wheelchair_racing', name: 'Wheelchair racing/training', met: 8.0, category: 'sport' },
  { id: 'wheelchair_tennis', name: 'Wheelchair tennis', met: 5.0, category: 'sport' },
  { id: 'wheelchair_rugby', name: 'Wheelchair rugby', met: 6.5, category: 'sport' },
  { id: 'adaptive_swimming', name: 'Adaptive swimming (seated entry, arms)', met: 6.0, category: 'sport' },
  { id: 'arm_ergometer_light', name: 'Arm ergometer, light effort', met: 3.0, category: 'training' },
  { id: 'arm_ergometer_moderate', name: 'Arm ergometer, moderate effort', met: 4.0, category: 'training' },
  { id: 'arm_ergometer_vigorous', name: 'Arm ergometer, vigorous effort', met: 6.5, category: 'training' },
  { id: 'seated_strength', name: 'Seated upper-body strength training', met: 3.5, category: 'training' },
  { id: 'seated_yoga', name: 'Seated yoga / stretching', met: 2.3, category: 'leisure' },
  { id: 'wheelchair_dance', name: 'Wheelchair dance / adaptive aerobics', met: 4.5, category: 'leisure' },
];

export function activityById(id: string): WheelchairActivity | undefined {
  return WHEELCHAIR_ACTIVITIES.find((a) => a.id === id);
}
