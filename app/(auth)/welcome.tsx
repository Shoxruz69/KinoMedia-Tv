import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { KinoMediaLogo } from '../../src/components/KinoMediaLogo';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { Button } from '../../src/components/Button';
import { useAppStore } from '../../src/store';
import { apiClient, setTokens } from '../../src/api/client';
import { AuthResponseSchema } from '../../src/api/schemas';
import { colors, spacing, typography } from '../../src/theme/tokens';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const setUser = useAppStore(s => s.setUser);
  const setProfiles = useAppStore(s => s.setProfiles);
  const setActiveProfile = useAppStore(s => s.setActiveProfile);

  const [guestLoading, setGuestLoading] = useState(false);

  const handleGuestLogin = async () => {
    setGuestLoading(true);
    try {
      const data = await apiClient('/auth/guest', AuthResponseSchema, {
        method: 'POST',
      });
      await setTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      setProfiles(data.profiles);
      setActiveProfile(data.profiles[0] || null);
      router.replace('/(tabs)');
    } catch {
      // Offline fallback for testing
      const fallbackUser = { id: 'guest_user', phone: '+998901234567', isPremium: true, createdAt: Date.now() };
      const fallbackProfile = { id: 'p_guest', userId: 'guest_user', name: 'Mehmon', avatar: 'mehmon', isKids: false, maxAge: 18, createdAt: Date.now() };
      setUser(fallbackUser);
      setProfiles([fallbackProfile]);
      setActiveProfile(fallbackProfile);
      router.replace('/(tabs)');
    } finally {
      setGuestLoading(false);
    }
  };

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.md }]}>
      <View style={styles.centerSection}>
        <KinoMediaLogo size={76} layout="stacked" variant="light" />
        <Text style={styles.subtitle}>{t('auth.welcomeSubtitle', 'Sevimli filmlar va seriallar yuqori sifatda')}</Text>
      </View>

      <View style={styles.buttonSection}>
        <Button
          title={t('auth.loginPhone', 'Telefon raqami bilan kirish')}
          onPress={() => router.push('/(auth)/phone')}
          variant="primary"
          style={styles.phoneBtn}
          textStyle={styles.phoneBtnText}
        />
        <Button
          title={t('auth.loginTelegram', 'Telegram orqali kirish')}
          onPress={() => router.push('/(auth)/telegram')}
          variant="secondary"
          style={styles.telegramBtn}
          textStyle={styles.telegramBtnText}
        />
        <Button
          title={t('auth.continueAsGuest', 'Mehmon sifatida kirish')}
          onPress={handleGuestLogin}
          loading={guestLoading}
          variant="ghost"
          style={styles.guestBtn}
          textStyle={styles.guestBtnText}
        />
      </View>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 40,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
    letterSpacing: -1,
    marginTop: spacing.md,
  },
  brandAccent: {
    color: colors.cyan,
  },
  tagline: {
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
    color: colors.cyan,
    marginTop: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 280,
  },
  buttonSection: {
    width: '100%',
  },
  phoneBtn: {
    marginVertical: spacing.xs,
    width: '100%',
    height: 52,
    borderRadius: 16,
    backgroundColor: '#85CED1',
  },
  phoneBtnText: {
    color: '#240B11',
    fontWeight: '800',
    fontSize: 15,
  },
  telegramBtn: {
    marginVertical: spacing.xs,
    width: '100%',
    height: 52,
    borderRadius: 16,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
  },
  telegramBtnText: {
    color: '#F6EFE4',
    fontWeight: '700',
    fontSize: 15,
  },
  guestBtn: {
    marginTop: spacing.xs,
    width: '100%',
    height: 48,
  },
  guestBtnText: {
    color: '#85CED1',
    fontWeight: '700',
    fontSize: 14,
  },
});
