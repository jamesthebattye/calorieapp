import React from 'react';
import { router } from 'expo-router';
import { OnboardingScreen } from '../screens/OnboardingScreen';

export default function Onboarding() {
  return <OnboardingScreen onDone={() => router.replace('/dashboard')} />;
}
