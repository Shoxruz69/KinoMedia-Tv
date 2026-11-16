import React from 'react';
import { useRouter } from 'expo-router';
import { AuthScreen } from '../src/ui/AuthScreen';

export default function AuthRoute() {
  const router = useRouter();

  const handleSuccess = () => {
    router.replace('/(tabs)');
  };

  return <AuthScreen onSuccess={handleSuccess} />;
}
