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
import { apiClient } from '../../src/api/client';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

export default function PhoneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const [phone, setPhone] = useState('+998 ');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePhoneChange = (text: string) => {
    // Keep +998 prefix intact
    if (!text.startsWith('+998')) {
      setPhone('+998 ');
      return;
    }
    setPhone(text);
    if (error) setError(null);
  };

  const handleSendCode = async () => {
    const rawDigits = phone.replace(/[^\d+]/g, '');
    if (rawDigits.length < 13) {
      setError("Iltimos, to'liq telefon raqamini kiriting");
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

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md }]}
    >
      <View>
        <Pressable
          onPress={() => router.back()}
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
});

