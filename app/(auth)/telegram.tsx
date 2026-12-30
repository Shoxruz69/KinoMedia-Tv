import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../src/components/Button';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { apiClient, setTokens } from '../../src/api/client';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

export default function TelegramScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const setUser = useAppStore(s => s.setUser);
  const setProfiles = useAppStore(s => s.setProfiles);

  const [token, setToken] = useState<string | null>(null);
  const [botUrl, setBotUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize telegram auth session
  useEffect(() => {
    let isMounted = true;

    const startTelegram = async () => {
      try {
        const res: any = await apiClient('/auth/telegram/start', undefined, {
          method: 'POST',
        });
        if (isMounted) {
          setToken(res.token);
          setBotUrl(res.botUrl);
          setLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || 'Telegram ulanishida xatolik');
          setLoading(false);
        }
      }
    };

    startTelegram();

    return () => {
      isMounted = false;
    };
  }, []);

  // Poll for confirmation
  useEffect(() => {
    if (!token) return;
    let isMounted = true;

    const pollInterval = setInterval(async () => {
      try {
        const statusRes: any = await apiClient(`/auth/telegram/status/${token}`);
        if (!isMounted) return;

        if (statusRes.status === 'confirmed') {
          clearInterval(pollInterval);
          await setTokens(statusRes.accessToken, statusRes.refreshToken);
          setUser(statusRes.user);
          setProfiles(statusRes.profiles);

          if (statusRes.profiles && statusRes.profiles.length > 0) {
            router.replace('/(auth)/profiles');
          } else {
            router.replace('/(tabs)');
          }
        }
      } catch {
        // Polling retry
      }
    }, 2000);

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
    };
  }, [token, router, setUser, setProfiles]);

  const handleOpenTelegram = async () => {
    if (!botUrl) return;
    try {
      const supported = await Linking.canOpenURL(botUrl);
      if (supported) {
        await Linking.openURL(botUrl);
      } else {
        // Fallback to web link
        await Linking.openURL(botUrl);
      }
    } catch {
      // Ignored
    }
  };

  const handleMockConfirm = async () => {
    if (!token) return;
    setConfirming(true);
    try {
      await apiClient(`/dev/telegram/confirm/${token}`, undefined, {
        method: 'POST',
      });
    } catch (err: any) {
      setError(err?.message || 'Tasdiqlashda xatolik');
    } finally {
      setConfirming(false);
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/welcome');
    }
  };

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md }]}>
      <View>
        <Pressable
          onPress={handleBack}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel={t('common.back', 'Orqaga')}
        >
          <Ionicons name="arrow-back" size={24} color={colors.onHeaderTop} />
        </Pressable>

        <Text style={styles.title}>{t('auth.loginTelegram', 'Telegram orqali kirish')}</Text>
        <Text style={styles.subtitle}>
          {t('auth.telegramWaiting', 'Telegram bot orqali tasdiqlash kutilmoqda...')}
        </Text>

        <View style={styles.card}>
          <Ionicons name="paper-plane" size={44} color="#0088cc" style={{ marginBottom: 12 }} />
          {loading ? (
            <ActivityIndicator size="large" color={colors.cyan} />
          ) : (
            <>
              <Text style={styles.cardTitle}>@kinomedia_auth_bot</Text>
              <Text style={styles.cardDesc}>
                Tugmani bosing va botda "Start" tugmasini yuboring.
              </Text>
              <Button
                title={t('auth.openTelegram', 'Telegramni ochish')}
                onPress={handleOpenTelegram}
                variant="primary"
                style={styles.tgBtn}
              />
            </>
          )}
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>

      <View style={styles.footer}>
        <Button
          title={t('auth.mockConfirmDev', 'Botni tasdiqlash (Dev rejim)')}
          onPress={handleMockConfirm}
          loading={confirming}
          variant="secondary"
          style={styles.actionBtn}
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
  backBtn: {
    marginBottom: spacing.md,
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  backArrow: {
    color: colors.onHeaderTop,
    fontSize: 28,
  },
  title: {
    fontSize: typography.sizes.h2,
    fontWeight: typography.fontWeights.bold,
    color: colors.onHeaderTop,
  },
  subtitle: {
    fontSize: typography.sizes.body,
    color: colors.onHeaderTopSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    padding: spacing.xl,
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  tgIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  cardTitle: {
    color: colors.cyan,
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
    marginBottom: spacing.xs,
  },
  cardDesc: {
    color: colors.textMuted,
    fontSize: typography.sizes.sub,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  tgBtn: {
    width: '100%',
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.sizes.sub,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  footer: {
    width: '100%',
  },
  actionBtn: {
    width: '100%',
  },
});

