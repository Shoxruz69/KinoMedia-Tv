import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { apiClient, setTokens } from '../../src/api/client';
import { AuthResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

export default function OtpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { phone } = useLocalSearchParams<{ phone: string }>();

  const setUser = useAppStore(s => s.setUser);
  const setProfiles = useAppStore(s => s.setProfiles);
  const setActiveProfile = useAppStore(s => s.setActiveProfile);

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputRefs = useRef<Array<any>>([]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/phone');
    }
  };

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

  // 60-second countdown
  useEffect(() => {
    if (timerSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimerSeconds(s => s - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  const handleDigitChange = (text: string, index: number) => {
    // Handle paste of 6 digits
    if (text.length >= 6) {
      const pasted = text.slice(0, 6).split('');
      const newDigits = [...digits];
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setDigits(newDigits);
      verifyCode(newDigits.join(''));
      return;
    }

    const val = text.slice(-1);
    const newDigits = [...digits];
    newDigits[index] = val;
    setDigits(newDigits);
    if (error) setError(null);

    // Auto-focus next box
    if (val && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify if completed
    if (val && index === 5) {
      const fullCode = newDigits.join('');
      if (fullCode.length === 6) {
        verifyCode(fullCode);
      }
    }
  };

  const handleKeyPress = (e: { nativeEvent: { key: string } }, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const verifyCode = async (codeToVerify?: string) => {
    const code = codeToVerify || digits.join('');
    if (code.length < 6) {
      setError(t('auth.invalidCode', "Kodni to'liq kiriting"));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await apiClient(
        '/auth/verify',
        AuthResponseSchema,
        {
          method: 'POST',
          body: JSON.stringify({ phone: phone || '+998901234567', code }),
        }
      );

      await setTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      setProfiles(data.profiles);

      if (data.profiles.length > 0) {
        router.replace('/(auth)/profiles');
      } else {
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      setError(err?.message || t('auth.invalidCode', "Noto'g'ri kod kiritildi. Qayta urinib ko'ring."));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timerSeconds > 0) return;
    setTimerSeconds(60);
    setError(null);
    try {
      await apiClient('/auth/phone', undefined, {
        method: 'POST',
        body: JSON.stringify({ phone: phone || '+998901234567' }),
      });
    } catch (err: any) {
      setError(err?.message || "Kodni qayta yuborishda xatolik yuz berdi");
    }
  };

  return (
    <AppGradientBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.container, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md }]}
      >
      <View>
        <Pressable
          onPress={handleBack}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel={t('common.back', 'Orqaga')}
        >
          <Text style={styles.backArrow}>←</Text>
        </Pressable>

        <Text style={styles.title}>{t('auth.otpTitle', 'Kodni kiriting')}</Text>
        <Text style={styles.subtitle}>
          {phone || '+998 90 123 45 67'} {t('auth.otpSubtitle', 'raqamiga yuborilgan 6 xonali SMS kodni kiriting')}
        </Text>

        <View style={styles.otpRow}>
          {digits.map((digit, idx) => (
            <TextInput
              key={idx}
              ref={el => {
                inputRefs.current[idx] = el;
              }}
              value={digit}
              onChangeText={text => handleDigitChange(text, idx)}
              onKeyPress={e => handleKeyPress(e, idx)}
              keyboardType="number-pad"
              maxLength={6}
              style={[
                styles.otpBox,
                digit ? styles.otpBoxFilled : null,
                error ? styles.otpBoxError : null,
              ]}
              textAlign="center"
              autoFocus={idx === 0}
            />
          ))}
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <View style={styles.resendRow}>
          {timerSeconds > 0 ? (
            <Text style={styles.timerText}>
              {t('auth.resendIn', 'Qayta yuborish: {{seconds}}s', { seconds: timerSeconds })}
            </Text>
          ) : (
            <Pressable onPress={handleResend} accessibilityRole="button">
              <Text style={styles.resendBtn}>{t('auth.resend', 'Kodni qayta yuborish')}</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title={t('auth.verify', 'Tasdiqlash')}
          onPress={() => verifyCode()}
          loading={loading}
          variant="primary"
          style={styles.actionBtn}
        />
        <Button
          title={t('auth.continueAsGuest', 'Mehmon sifatida kirish')}
          onPress={handleGuestLogin}
          loading={guestLoading}
          variant="ghost"
          style={styles.guestBtn}
        />
      </View>
      </KeyboardAvoidingView>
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
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: spacing.md,
  },
  otpBox: {
    width: 46,
    height: 56,
    borderRadius: radii.control,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.cyan,
    fontSize: typography.sizes.h2,
    fontWeight: typography.fontWeights.bold,
  },
  otpBoxFilled: {
    borderColor: colors.cyan,
  },
  otpBoxError: {
    borderColor: colors.danger,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.sizes.sub,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  resendRow: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  timerText: {
    color: colors.textMuted,
    fontSize: typography.sizes.sub,
  },
  resendBtn: {
    color: colors.cyan,
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.bold,
  },
  footer: {
    width: '100%',
  },
  actionBtn: {
    width: '100%',
  },
  guestBtn: {
    marginTop: spacing.sm,
    width: '100%',
  },
});
