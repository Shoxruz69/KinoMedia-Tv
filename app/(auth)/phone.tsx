import React from 'react';
import { useRouter } from 'expo-router';
import { AuthScreen } from '../../src/ui/AuthScreen';

export default function PhoneScreen() {
  const router = useRouter();

  const handleSuccess = () => {
    // Navigate directly to Home (Asosiy) — No wallpaper picker step!
    router.replace('/(tabs)');
  };

  return <AuthScreen onSuccess={handleSuccess} />;
}
