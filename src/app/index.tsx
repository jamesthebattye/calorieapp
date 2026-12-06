import React, { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { ProfileStore } from '../storage';
import { BodyText, Screen } from '../components/UI';

export default function Index() {
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);

  useEffect(() => {
    ProfileStore.get().then((p) => setHasProfile(!!p));
  }, []);

  if (hasProfile === null) {
    return (
      <Screen>
        <BodyText>Loading...</BodyText>
      </Screen>
    );
  }

  return <Redirect href={hasProfile ? '/dashboard' : '/onboarding'} />;
}
