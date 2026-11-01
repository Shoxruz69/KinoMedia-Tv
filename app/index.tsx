import React from 'react';
import { Redirect } from 'expo-router';
import { useAppStore } from '../src/store';

export default function Index() {
  const activeProfile = useAppStore(s => s.activeProfile);
  const user = useAppStore(s => s.user);

  if (user && activeProfile) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}

