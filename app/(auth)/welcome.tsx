import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { KadrLogo } from '../../src/components/KadrLogo';
import { Button } from '../../src/components/Button';
import { colors, spacing, typography } from '../../src/theme/tokens';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.md }]}>
      <View style={styles.centerSection}>
        <KadrLogo size={96} />
        <Text style={styles.brandTitle}>
          Kadr<Text style={styles.brandAccent}>.</Text>
        </Text>
        <Text style={styles.tagline}>{t('auth.welcomeTitle', 'Kino bir zumda')}</Text>
        <Text style={styles.subtitle}>{t('auth.welcomeSubtitle', 'Sevimli filmlar va seriallar yuqori sifatda')}</Text>
      </View>

      <View style={styles.buttonSection}>
        <Button
          title={t('auth.loginPhone', 'Telefon raqami bilan kirish')}
          onPress={() => router.push('/(auth)/phone')}
          variant="primary"
          style={styles.actionBtn}
        />
        <Button
          title={t('auth.loginTelegram', 'Telegram orqali kirish')}
          onPress={() => router.push('/(auth)/telegram')}
          variant="secondary"
          style={styles.actionBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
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
    color: colors.gold,
  },
  tagline: {
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
    color: colors.gold,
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
  actionBtn: {
    marginVertical: spacing.xs,
    width: '100%',
  },
});

