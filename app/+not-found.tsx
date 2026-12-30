import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '../src/theme/tokens';
import { AppGradientBackground } from '../src/ui/AppGradientBackground';
import { Button } from '../src/components/Button';

export default function NotFoundScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <>
      <Stack.Screen options={{ title: 'Topilmadi', headerShown: false }} />
      <AppGradientBackground
        style={[
          styles.container,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 },
        ]}
      >
        <Ionicons
          name="film-outline"
          size={64}
          color={tokens.colors.gold}
          style={{ marginBottom: tokens.spacing.md }}
        />
        <Text style={styles.errorCode}>404</Text>
        <Text style={styles.title}>Sahifa topilmadi</Text>
        <Text style={styles.message}>
          Kechirasiz, siz qidirayotgan sahifa yoki film mavjud emas yoki boshqa manzilga
          ko‘chirilgan bo‘lishi mumkin.
        </Text>

        <Button
          title="Bosh sahifaga qaytish"
          onPress={() => router.replace('/(tabs)')}
          variant="primary"
          style={styles.homeButton}
        />
      </AppGradientBackground>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: tokens.spacing.xl,
  },
  emoji: {
    fontSize: 64,
    marginBottom: tokens.spacing.md,
  },
  errorCode: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes['2xl'],
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: tokens.spacing.xs,
  },
  title: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.xl,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: tokens.spacing.sm,
  },
  message: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.sm,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 320,
    marginBottom: tokens.spacing.xl,
  },
  homeButton: {
    width: '100%',
    maxWidth: 240,
  },
});

