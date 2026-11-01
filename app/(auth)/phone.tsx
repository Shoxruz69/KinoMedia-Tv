import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { apiClient, setTokens } from '../../src/api/client';
import { AuthResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

export default function PhoneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const setUser = useAppStore(s => s.setUser);
  const setProfiles = useAppStore(s => s.setProfiles);
  const setActiveProfile = useAppStore(s => s.setActiveProfile);

  const [phone, setPhone] = useState('+998 ');
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/welcome');
    }
  };

  const handlePhoneChange = (text: string) => {
    setError(null);
    if (!text.startsWith('+998')) {
      setPhone('+998 ');
      return;
    }
    const rawDigits = text.replace(/[^\d+]/g, '');
    if (rawDigits.length > 13) return;

    let formatted = '+998';
    const rest = rawDigits.slice(4);
    if (rest.length > 0) formatted += ' ' + rest.slice(0, 2);
    if (rest.length > 2) formatted += ' ' + rest.slice(2, 5);
    if (rest.length > 5) formatted += ' ' + rest.slice(5, 7);
    if (rest.length > 7) formatted += ' ' + rest.slice(7, 9);

    setPhone(formatted);
  };

  const handleSendCode = async () => {
    const rawDigits = phone.replace(/[^\d+]/g, '');
    if (rawDigits.length !== 13) {
      setError(t('auth.invalidPhone', "Telefon raqamini to'liq kiriting"));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await apiClient('/auth/phone', undefined, {
        method: 'POST',
        body: JSON.stringify({ phone: rawDigits }),
      });

      router.push({
        pathname: '/(auth)/otp',
        params: { phone: rawDigits },
      });
    } catch (err: any) {
      setError(err?.message || "Kodni yuborishda xatolik yuz berdi");
    } finally {
      setLoading(false);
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

  return (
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

        <Text style={styles.title}>{t('auth.phoneLabel', 'Telefon raqam')}</Text>
        <Text style={styles.subtitle}>
          {t('auth.otpSubtitle', 'SMS orqali tasdiqlash kodini yuboramiz')}
        </Text>

        <View style={[styles.inputWrapper, error ? styles.inputError : null]}>
          <TextInput
            value={phone}
            onChangeText={handlePhoneChange}
            keyboardType="phone-pad"
            style={styles.input}
            placeholder="+998 90 123 45 67"
            placeholderTextColor={colors.textMuted}
            autoFocus
          />
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>

      <View style={styles.footer}>
        <Button
          title={t('auth.sendCode', 'Kodni olish')}
          onPress={handleSendCode}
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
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
    color: colors.cream,
    fontSize: 28,
  },
  title: {
    fontSize: typography.sizes.h2,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.sizes.body,
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  inputWrapper: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
    height: 56,
    justifyContent: 'center',
  },
  inputError: {
    borderColor: colors.danger,
  },
  input: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.fontWeights.semibold,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.sizes.sub,
    marginTop: spacing.xs,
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
