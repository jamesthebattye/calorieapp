import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, ScrollView } from 'react-native';
import { Button, ChoiceGroup, ErrorText, Field, Heading, Screen, BodyText } from '../components/UI';
import { ProfileStore } from '../storage';
import { ActivityLevel, Goal, MobilityType, Profile, SciLevel, Sex } from '../types';
import {
  activityLevelLabel,
  goalLabel,
  mobilityTypeLabel,
  sciLevelLabel,
} from '../calorie';

export function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const [sex, setSex] = useState<Sex>('female');
  const [age, setAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [mobilityType, setMobilityType] = useState<MobilityType>('manual_wheelchair_full');
  const [sciLevel, setSciLevel] = useState<SciLevel>('unknown');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('light');
  const [goal, setGoal] = useState<Goal>('lose');
  const [weeklyRateKg, setWeeklyRateKg] = useState('0.3');
  const [goalWeightKg, setGoalWeightKg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    ProfileStore.get().then((p) => {
      if (!p) return;
      setName(p.name);
      setSex(p.sex);
      setAge(String(p.age));
      setHeightCm(String(p.heightCm));
      setWeightKg(String(p.weightKg));
      setMobilityType(p.mobilityType);
      setSciLevel(p.sciLevel);
      setActivityLevel(p.activityLevel);
      setGoal(p.goal);
      setWeeklyRateKg(String(p.weeklyRateKg));
      setGoalWeightKg(p.goalWeightKg != null ? String(p.goalWeightKg) : '');
    });
  }, []);

  function fail(message: string) {
    setError(message);
    AccessibilityInfo.announceForAccessibility(message);
  }

  async function handleSave() {
    const ageN = parseInt(age, 10);
    const heightN = parseFloat(heightCm);
    const weightN = parseFloat(weightKg);
    const rateN = parseFloat(weeklyRateKg);

    if (!name.trim()) return fail('Please enter your name.');
    if (!ageN || ageN < 10 || ageN > 110) return fail('Please enter a valid age.');
    if (!heightN || heightN < 80 || heightN > 230) return fail('Please enter a valid height in cm.');
    if (!weightN || weightN < 25 || weightN > 300) return fail('Please enter a valid weight in kg.');
    if (isNaN(rateN) || rateN < 0 || rateN > 1) return fail('Weekly rate should be between 0 and 1 kg.');

    let goalWeightN: number | undefined;
    if (goal !== 'maintain') {
      if (!goalWeightKg.trim()) return fail('Please enter a goal weight.');
      goalWeightN = parseFloat(goalWeightKg);
      if (!goalWeightN || goalWeightN < 25 || goalWeightN > 300) {
        return fail('Please enter a valid goal weight in kg.');
      }
      if (goal === 'lose' && goalWeightN >= weightN) {
        return fail('Your goal weight should be less than your current weight.');
      }
      if (goal === 'gain' && goalWeightN <= weightN) {
        return fail('Your goal weight should be more than your current weight.');
      }
    }

    const profile: Profile = {
      name: name.trim(),
      sex,
      age: ageN,
      heightCm: heightN,
      weightKg: weightN,
      mobilityType,
      sciLevel,
      activityLevel,
      goal,
      weeklyRateKg: rateN,
      goalWeightKg: goalWeightN,
    };
    setError('');
    await ProfileStore.save(profile);
    onDone();
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Heading>Let&apos;s set up your plan</Heading>
        <BodyText muted>
          These calculations are adjusted estimates for wheelchair users, not a medical
          prescription. Check with a physician or dietitian for individualized advice.
        </BodyText>

        <Field label="Your name" value={name} onChangeText={setName} placeholder="e.g. Sam" />

        <ChoiceGroup<Sex>
          label="Sex (used for the BMR formula)"
          value={sex}
          onChange={setSex}
          options={[
            { value: 'female', label: 'Female' },
            { value: 'male', label: 'Male' },
          ]}
        />

        <Field label="Age (years)" value={age} onChangeText={setAge} keyboardType="number-pad" placeholder="e.g. 34" />
        <Field label="Height (cm)" value={heightCm} onChangeText={setHeightCm} keyboardType="decimal-pad" placeholder="e.g. 170" />
        <Field label="Current weight (kg)" value={weightKg} onChangeText={setWeightKg} keyboardType="decimal-pad" placeholder="e.g. 70" />

        <ChoiceGroup<MobilityType>
          label="Mobility"
          value={mobilityType}
          onChange={setMobilityType}
          options={(['manual_wheelchair_full', 'power_wheelchair_full', 'wheelchair_part_time'] as MobilityType[]).map(
            (v) => ({ value: v, label: mobilityTypeLabel(v) })
          )}
        />

        <ChoiceGroup<SciLevel>
          label="Spinal cord injury level (if applicable)"
          value={sciLevel}
          onChange={setSciLevel}
          options={(['tetraplegia', 'paraplegia', 'not_sci', 'unknown'] as SciLevel[]).map((v) => ({
            value: v,
            label: sciLevelLabel(v),
          }))}
        />

        <ChoiceGroup<ActivityLevel>
          label="Typical activity level"
          value={activityLevel}
          onChange={setActivityLevel}
          options={(['sedentary', 'light', 'moderate', 'very_active'] as ActivityLevel[]).map((v) => ({
            value: v,
            label: activityLevelLabel(v),
          }))}
        />

        <ChoiceGroup<Goal>
          label="Goal"
          value={goal}
          onChange={setGoal}
          options={(['lose', 'maintain', 'gain'] as Goal[]).map((v) => ({ value: v, label: goalLabel(v) }))}
        />

        {goal !== 'maintain' && (
          <>
            <Field
              label="Target rate of change (kg/week)"
              value={weeklyRateKg}
              onChangeText={setWeeklyRateKg}
              keyboardType="decimal-pad"
              placeholder="e.g. 0.3"
              hint="0.25-0.5 kg/week is a typical sustainable range."
            />
            <Field
              label="Goal weight (kg)"
              value={goalWeightKg}
              onChangeText={setGoalWeightKg}
              keyboardType="decimal-pad"
              placeholder="e.g. 63"
              hint="Used to track your progress over time."
            />
          </>
        )}

        {error ? <ErrorText>{error}</ErrorText> : null}

        <Button label="Save and continue" onPress={handleSave} />
      </ScrollView>
    </Screen>
  );
}
