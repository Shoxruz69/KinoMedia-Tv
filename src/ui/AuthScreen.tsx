import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { KadrLogo } from '../components/KadrLogo';
import { useAppStore } from '../store';

export interface AuthScreenProps {
  onSuccess?: (user: { name: string; phone: string; viaTelegram?: boolean }) => void;
}

export function AuthScreen({ onSuccess }: AuthScreenProps) {
  const router = useRouter();
  const setUser = useAppStore(s => s.setUser);
  const setProfiles = useAppStore(s => s.setProfiles);
  const setActiveProfile = useAppStore(s => s.setActiveProfile);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState<'name' | 'phone' | null>(null);

  const formatPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 9);
    const p1 = digits.slice(0, 2);
    const p2 = digits.slice(2, 5);
    const p3 = digits.slice(5, 7);
    const p4 = digits.slice(7, 9);
    return [p1, p2, p3, p4].filter(Boolean).join(' ');
  };

  const handleContinue = () => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // ignore
    }

    const trimmedName = name.trim();
    const rawDigits = phone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setError('Iltimos, ismingizni kiriting');
      return;
    }
    if (rawDigits.length < 9) {
      setError("Iltimos, 9 xonali telefon raqamingizni to'liq kiriting");
      return;
    }

    setError('');
    const fullPhone = `+998 ${formatPhone(rawDigits)}`;

    const newUser = {
      id: 'u_' + Date.now(),
      phone: fullPhone,
      isPremium: true,
      createdAt: Date.now(),
    };
    const newProfile = {
      id: 'p_main',
      userId: newUser.id,
      name: trimmedName,
      avatar: 'user',
      isKids: false,
      maxAge: 18,
      createdAt: Date.now(),
    };

    setUser(newUser);
    setProfiles([newProfile]);
    setActiveProfile(newProfile);

    if (onSuccess) {
      onSuccess({
        name: trimmedName,
        phone: fullPhone,
      });
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleTelegramLogin = () => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // ignore
    }

    setError('');
    const tgName = name.trim() || 'Shoxruz';
    const rawDigits = phone.replace(/\D/g, '');
    const tgPhone = rawDigits.length === 9 ? `+998 ${formatPhone(rawDigits)}` : '+998 90 123 45 67';

    const newUser = {
      id: 'tg_' + Date.now(),
      phone: tgPhone,
      telegramUsername: tgName.toLowerCase().replace(/\s+/g, '_'),
      isPremium: true,
      createdAt: Date.now(),
    };
    const newProfile = {
      id: 'p_tg',
      userId: newUser.id,
      name: tgName,
      avatar: 'telegram',
      isKids: false,
      maxAge: 18,
      createdAt: Date.now(),
    };

    setUser(newUser);
    setProfiles([newProfile]);
    setActiveProfile(newProfile);

    if (onSuccess) {
      onSuccess({
        name: tgName,
        phone: tgPhone,
        viaTelegram: true,
      });
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Subtle top ambient cyan glow */}
      <LinearGradient
        colors={['rgba(26, 210, 243, 0.08)', 'rgba(8, 12, 18, 0.50)', '#080C12']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Logo Header */}
          <View style={styles.header}>
            <KadrLogo size={46} />
            <Text style={styles.brandTitle}>
              KADR <Text style={{ color: '#1AD2F3' }}>•</Text>
            </Text>
            <Text style={styles.brandSub}>CINEMA AI</Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            <Text style={styles.title}>Ro'yxatdan o'tish</Text>
            <Text style={styles.subtitle}>
              Kino olamiga kirish uchun ma'lumotlaringizni kiriting
            </Text>

            {/* 1. Ismingiz Input */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Ismingiz</Text>
              <View
                style={[
                  styles.inputWrap,
                  focusedField === 'name' && styles.inputWrapFocused,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={19}
                  color={focusedField === 'name' ? '#1AD2F3' : '#8492A6'}
                />
                <TextInput
                  value={name}
                  onChangeText={t => {
                    setName(t);
                    if (error) setError('');
                  }}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Ismingizni kiriting"
                  placeholderTextColor="#5C6B7F"
                  style={styles.input}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* 2. Telefon raqamingiz (+998) Input */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Telefon raqamingiz</Text>
              <View
                style={[
                  styles.inputWrap,
                  focusedField === 'phone' && styles.inputWrapFocused,
                ]}
              >
                <Text style={styles.prefix}>+998</Text>
                <View style={styles.prefixDivider} />
                <TextInput
                  value={phone}
                  onChangeText={t => {
                    setPhone(formatPhone(t));
                    if (error) setError('');
                  }}
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="90 123 45 67"
                  placeholderTextColor="#5C6B7F"
                  keyboardType="phone-pad"
                  style={styles.input}
                  maxLength={12}
                />
              </View>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* Primary Cyan Submit Button */}
            <Pressable
              onPress={handleContinue}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Davom etish"
            >
              <Text style={styles.primaryBtnText}>Davom etish</Text>
              <Ionicons name="arrow-forward" size={18} color="#04131A" />
            </Pressable>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>YOKI</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* 3. Telegram orqali ro'yxatdan o'tish */}
            <Pressable
              onPress={handleTelegramLogin}
              style={({ pressed }) => [
                styles.telegramBtn,
                pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Telegram orqali kirish"
            >
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M21.5 3.5L2.5 10.8C1.2 11.3 1.2 12.1 2.3 12.4L7.2 13.9L18.5 6.8C19 6.5 19.5 6.7 19.1 7L9.9 15.3L9.6 20.3C10.1 20.3 10.3 20.1 10.6 19.8L13 17.5L17.9 21.1C18.8 21.6 19.4 21.3 19.7 20.3L22.8 5.2C23.1 3.9 22.3 3.2 21.5 3.5Z"
                  fill="#2AABEE"
                />
              </Svg>
              <Text style={styles.telegramBtnText}>Telegram orqali kirish</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080C12',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: 10,
  },
  brandSub: {
    color: '#8492A6',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.5,
    marginTop: 2,
  },
  card: {
    backgroundColor: '#131922',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 6,
  },
  subtitle: {
    color: '#8492A6',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 22,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D131C',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    paddingHorizontal: 14,
    height: 52,
  },
  inputWrapFocused: {
    borderColor: '#1AD2F3',
  },
  prefix: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  prefixDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    marginHorizontal: 12,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 10,
  },
  errorText: {
    color: '#FFB4AB',
    fontSize: 12,
    marginBottom: 12,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1AD2F3',
    height: 52,
    borderRadius: 14,
    marginTop: 4,
  },
  primaryBtnText: {
    color: '#04131A',
    fontSize: 15,
    fontWeight: '800',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  dividerText: {
    color: '#8492A6',
    fontSize: 11,
    fontWeight: '700',
    marginHorizontal: 12,
    letterSpacing: 1,
  },
  telegramBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#131F2B',
    borderWidth: 1,
    borderColor: 'rgba(42, 171, 238, 0.45)',
    height: 52,
    borderRadius: 14,
  },
  telegramBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
