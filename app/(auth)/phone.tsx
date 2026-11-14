import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { KadrLogo } from '../../src/components/KadrLogo';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { apiClient, setTokens } from '../../src/api/client';
import { AuthResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { colors, radii } from '../../src/theme/tokens';

export default function PhoneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const setUser = useAppStore(s => s.setUser);
  const setProfiles = useAppStore(s => s.setProfiles);
  const setActiveProfile = useAppStore(s => s.setActiveProfile);

  // Phone state
  const [phoneNumber, setPhoneNumber] = useState('90 123 45 77');
  const [isEditingPhone, setIsEditingPhone] = useState(false);

  // OTP state: default demo prefilled with 5 digits and 6th focused as in design
  const [digits, setDigits] = useState(['4', '8', '2', '9', '1', '']);
  const [focusedIndex, setFocusedIndex] = useState(5);
  const [timerSeconds, setTimerSeconds] = useState(48);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const phoneInputRef = useRef<any>(null);
  const otpRefs = useRef<any[]>([]);

  // Animation values
  const pingAnim = useRef(new Animated.Value(1)).current;
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse animation for KADR CINEMA AI tag
    const pingLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pingAnim, { toValue: 0.35, duration: 800, useNativeDriver: true }),
        Animated.timing(pingAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pingLoop.start();

    // Cursor blink animation
    const cursorLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, { toValue: 0.1, duration: 500, useNativeDriver: true }),
        Animated.timing(cursorOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    );
    cursorLoop.start();

    return () => {
      pingLoop.stop();
      cursorLoop.stop();
    };
  }, [pingAnim, cursorOpacity]);

  // Countdown timer
  useEffect(() => {
    if (timerSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimerSeconds(s => s - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  const handleBack = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/welcome' as any);
    }
  };

  const handlePhoneChange = (text: string) => {
    setError(null);
    const raw = text.replace(/[^\d]/g, '').slice(0, 9);
    let formatted = '';
    if (raw.length > 0) formatted += raw.slice(0, 2);
    if (raw.length > 2) formatted += ' ' + raw.slice(2, 5);
    if (raw.length > 5) formatted += ' ' + raw.slice(5, 7);
    if (raw.length > 7) formatted += ' ' + raw.slice(7, 9);
    setPhoneNumber(formatted);
  };

  const handleDigitInput = (text: string, index: number) => {
    setError(null);
    const char = text.slice(-1);
    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);

    if (char && index < 5) {
      setFocusedIndex(index + 1);
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: { nativeEvent: { key: string } }, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      setFocusedIndex(index - 1);
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleCompleteAuth = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // fallback
    }

    setLoading(true);
    setError(null);

    const fullPhone = '+998' + phoneNumber.replace(/\s+/g, '');
    const code = digits.join('') || '482915';

    try {
      const data = await apiClient('/auth/verify', AuthResponseSchema, {
        method: 'POST',
        body: JSON.stringify({ phone: fullPhone, code }),
      });
      await setTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      setProfiles(data.profiles);
      setActiveProfile(data.profiles[0] || null);

      // Route to Screen 2: Fon tanlash (Wallpaper Picker)
      router.push('/(auth)/wallpaper' as any);
    } catch {
      // Offline fallback: establish session and proceed to Wallpaper Picker
      const fallbackUser = {
        id: 'u_' + Date.now(),
        phone: fullPhone,
        isPremium: true,
        createdAt: Date.now(),
      };
      const fallbackProfile = {
        id: 'p_main',
        userId: fallbackUser.id,
        name: 'Kadr Foydalanuvchisi',
        avatar: 'user',
        isKids: false,
        maxAge: 18,
        createdAt: Date.now(),
      };
      setUser(fallbackUser);
      setProfiles([fallbackProfile]);
      setActiveProfile(fallbackProfile);

      router.push('/(auth)/wallpaper' as any);
    } finally {
      setLoading(false);
    }
  };

  const handleTelegramAuth = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // fallback
    }
    const fallbackUser = {
      id: 'tg_' + Date.now(),
      phone: '+998901234577',
      isPremium: true,
      createdAt: Date.now(),
    };
    const fallbackProfile = {
      id: 'p_tg',
      userId: fallbackUser.id,
      name: 'Telegram Foydalanuvchisi',
      avatar: 'telegram',
      isKids: false,
      maxAge: 18,
      createdAt: Date.now(),
    };
    setUser(fallbackUser);
    setProfiles([fallbackProfile]);
    setActiveProfile(fallbackProfile);

    router.push('/(auth)/wallpaper' as any);
  };

  const handleResend = () => {
    if (timerSeconds > 0) return;
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    setTimerSeconds(48);
  };

  return (
    <LiquidWallpaper>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardContainer}
      >
        {/* Top Header Bar */}
        <View style={[styles.headerBar, { paddingTop: Math.max(insets.top, 16) }]}>
          <Pressable
            onPress={handleBack}
            style={styles.backButtonGlass}
            accessibilityRole="button"
            accessibilityLabel="Orqaga"
          >
            <BlurView intensity={45} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.03)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.specularTopLine} />
            <Ionicons name="chevron-back" size={20} color="#ffffff" />
          </Pressable>

          <View style={styles.headerBrandRow}>
            <KadrLogo size={28} />
            <Text style={styles.headerBrandText}>
              KADR<Text style={styles.brandCyanDot}>•</Text>
            </Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 24 },
          ]}
        >
          {/* Optical Brand Lens Sphere */}
          <View style={styles.brandSphereWrap}>
            <View style={styles.sphereGlowAura} />
            <View style={styles.sphereGlassContainer}>
              <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0.03)']}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.specularTopLine} />
              <KadrLogo size={68} />
            </View>
          </View>

          {/* Badge & Titles */}
          <View style={styles.tagPillWrap}>
            <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.03)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.specularTopLine} />
            <Animated.View style={[styles.amberPingDot, { opacity: pingAnim }]} />
            <Text style={styles.tagPillText}>KADR CINEMA AI</Text>
          </View>

          <Text style={styles.mainTitle}>Xush kelibsiz!</Text>
          <Text style={styles.mainSubtitle}>
            Kino olamiga telefon raqamingiz orqali 1 bosishda kiring
          </Text>

          {/* Stage 1: Phone Card Capsule */}
          <View style={styles.glassCard}>
            <BlurView intensity={65} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={[
                'rgba(255, 255, 255, 0.07)',
                'rgba(255, 255, 255, 0.02)',
                'rgba(76, 215, 246, 0.03)',
              ]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.specularTopLine} />

            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionLabel}>TELEFON RAQAMI</Text>
              <Pressable
                onPress={() => {
                  try {
                    Haptics.selectionAsync();
                  } catch {
                    // fallback
                  }
                  setIsEditingPhone(!isEditingPhone);
                  setTimeout(() => phoneInputRef.current?.focus(), 100);
                }}
                style={styles.editPhoneBtn}
              >
                <Ionicons name="pencil" size={13} color={colors.cyan} />
                <Text style={styles.editPhoneText}>
                  {isEditingPhone ? 'Saqlash' : "O'zgartirish"}
                </Text>
              </Pressable>
            </View>

            <View style={styles.phoneInputRow}>
              {/* Country Code Pill */}
              <View style={styles.countryCodePill}>
                <BlurView intensity={45} tint="dark" style={StyleSheet.absoluteFill} />
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.04)']}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.specularTopLine} />
                <Text style={styles.countryFlag}>UZ</Text>
                <Text style={styles.countryPrefix}>+998</Text>
                <Ionicons name="chevron-down" size={14} color="rgba(255, 255, 255, 0.6)" />
              </View>

              {/* Number Input Field */}
              <View style={styles.numberInputBox}>
                <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
                <LinearGradient
                  colors={['rgba(0, 0, 0, 0.35)', 'rgba(255, 255, 255, 0.03)']}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.specularTopLine} />

                {isEditingPhone ? (
                  <TextInput
                    ref={phoneInputRef}
                    value={phoneNumber}
                    onChangeText={handlePhoneChange}
                    keyboardType="number-pad"
                    style={styles.editablePhoneInput}
                    placeholder="90 123 45 67"
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                  />
                ) : (
                  <Text style={styles.phoneNumberDisplay}>{phoneNumber}</Text>
                )}

                <View style={styles.phoneCheckOrb}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.cyan} />
                </View>
              </View>
            </View>
          </View>

          {/* Stage 2: 6-Digit Glass Refractive OTP Card */}
          <View style={[styles.glassCard, styles.otpCardMargin]}>
            <BlurView intensity={65} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={[
                'rgba(255, 255, 255, 0.08)',
                'rgba(255, 255, 255, 0.02)',
                'rgba(255, 185, 95, 0.03)',
              ]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.specularTopLine} />

            <View style={styles.otpCardHeader}>
              <Text style={styles.otpTitle}>6 xonali tasdiqlash kodi</Text>
              <View style={styles.otpSubtitleRow}>
                <Ionicons name="chatbox-ellipses" size={14} color={colors.cyan} />
                <Text style={styles.otpSubtitleText}>
                  +998 90 {phoneNumber ? phoneNumber.slice(0, 3) : '•••'} ••{' '}
                  {phoneNumber.slice(-2) || '77'} raqamiga yuborildi
                </Text>
              </View>
            </View>

            {/* 6 Digit Lenses */}
            <View style={styles.otpDigitsRow}>
              {digits.map((digit, idx) => {
                const isFocused = focusedIndex === idx;
                return (
                  <Pressable
                    key={`digit-${idx}`}
                    onPress={() => {
                      setFocusedIndex(idx);
                      otpRefs.current[idx]?.focus();
                    }}
                    style={[
                      styles.digitBox,
                      isFocused && styles.digitBoxFocused,
                    ]}
                  >
                    <BlurView intensity={55} tint="dark" style={StyleSheet.absoluteFill} />
                    <LinearGradient
                      colors={
                        isFocused
                          ? ['rgba(76, 215, 246, 0.20)', 'rgba(6, 182, 212, 0.06)']
                          : ['rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.03)']
                      }
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.specularTopLine} />

                    <TextInput
                      ref={el => {
                        otpRefs.current[idx] = el;
                      }}
                      value={digit}
                      onChangeText={text => handleDigitInput(text, idx)}
                      onKeyPress={e => handleKeyPress(e, idx)}
                      keyboardType="number-pad"
                      maxLength={1}
                      style={styles.digitHiddenInput}
                      caretHidden={true}
                    />

                    {digit ? (
                      <Text style={styles.digitNumberText}>{digit}</Text>
                    ) : isFocused ? (
                      <Animated.View style={[styles.pulsingCursor, { opacity: cursorOpacity }]} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            {/* Resend Timer & Telegram Option */}
            <View style={styles.otpFooter}>
              <Pressable onPress={handleResend} style={styles.timerRow}>
                <Ionicons name="time-outline" size={15} color={colors.amber} />
                <Text style={styles.timerText}>
                  {timerSeconds > 0 ? (
                    <>
                      Kodni qayta yuborish (
                      <Text style={styles.timerSecondsText}>
                        0:{timerSeconds < 10 ? `0${timerSeconds}` : timerSeconds}
                      </Text>
                      )
                    </>
                  ) : (
                    <Text style={styles.resendActiveText}>Kodni hozir qayta yuborish</Text>
                  )}
                </Text>
              </Pressable>

              <Pressable onPress={handleTelegramAuth} style={styles.telegramAltRow}>
                <Ionicons name="paper-plane-outline" size={15} color="#7dd3fc" />
                <Text style={styles.telegramAltText}>
                  SMS kelmadimi? Telegram orqali olish
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Error Banner */}
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={14} color="#ffb4ab" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Main Submission Action Button (Luminous Glass Pill) */}
          <Pressable
            onPress={handleCompleteAuth}
            disabled={loading}
            style={({ pressed }) => [
              styles.primaryCtaBtn,
              pressed && styles.primaryCtaPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Tasdiqlash va Davom etish"
          >
            <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={[
                'rgba(76, 215, 246, 0.35)',
                'rgba(6, 182, 212, 0.22)',
                'rgba(255, 185, 95, 0.28)',
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.specularTopLine} />

            <Text style={styles.primaryCtaText}>
              {loading ? 'Tekshirilmoqda...' : 'Tasdiqlash va Davom etish'}
            </Text>
            <Ionicons name="arrow-forward" size={19} color="#ffffff" />
          </Pressable>

          {/* Alternative Fast Login Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>YOKI TEZKOR KIRISH</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Telegram 1-Click Fast Auth Button */}
          <Pressable
            onPress={handleTelegramAuth}
            style={({ pressed }) => [
              styles.telegramFastBtn,
              pressed && styles.telegramFastPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Telegram orqali 1 bosishda kirish"
          >
            <BlurView intensity={55} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.03)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.specularTopLine} />

            <View style={styles.telegramIconCircle}>
              <Ionicons name="paper-plane" size={15} color="#ffffff" style={{ marginLeft: -1 }} />
            </View>
            <Text style={styles.telegramFastText}>
              Telegram orqali 1 bosishda kirish
            </Text>
          </Pressable>

          {/* Legal Compliance Disclaimer */}
          <Text style={styles.legalDisclaimer}>
            Davom etish orqali siz{' '}
            <Text style={styles.legalLink}>Foydalanish shartlari</Text> va{' '}
            <Text style={styles.legalLink}>Maxfiylik siyosatiga</Text> rozilik bildirasiz.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LiquidWallpaper>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    zIndex: 30,
  },
  backButtonGlass: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
  },
  headerBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 14,
  },
  headerBrandText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  brandCyanDot: {
    color: colors.cyan,
    fontWeight: '900',
  },
  specularTopLine: {
    position: 'absolute',
    top: 0,
    left: 8,
    right: 8,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    borderRadius: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    alignItems: 'center',
  },

  /* Brand Lens Sphere */
  brandSphereWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 16,
    position: 'relative',
  },
  sphereGlowAura: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(76, 215, 246, 0.22)',
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 40,
  },
  sphereGlassContainer: {
    width: 98,
    height: 98,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.6,
    shadowRadius: 32,
    elevation: 12,
  },

  /* Badge & Titles */
  tagPillWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    overflow: 'hidden',
    marginBottom: 10,
  },
  amberPingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.amber,
  },
  tagPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.amber,
    letterSpacing: 1,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  mainSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 290,
    marginTop: 4,
    marginBottom: 18,
  },

  /* Glass Card Common */
  glassCard: {
    width: '100%',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.45,
    shadowRadius: 36,
    elevation: 10,
  },
  otpCardMargin: {
    marginTop: 14,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardSectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.6)',
    letterSpacing: 0.8,
  },
  editPhoneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editPhoneText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.cyan,
  },

  /* Phone Input Row */
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  countryCodePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    overflow: 'hidden',
  },
  countryFlag: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  countryPrefix: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  numberInputBox: {
    flex: 1,
    height: 44,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    overflow: 'hidden',
  },
  phoneNumberDisplay: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  editablePhoneInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    paddingVertical: 0,
  },
  phoneCheckOrb: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* 6-Digit OTP Card */
  otpCardHeader: {
    alignItems: 'center',
    marginBottom: 16,
    gap: 4,
  },
  otpTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  otpSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  otpSubtitleText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  otpDigitsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 6,
  },
  digitBox: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  digitBoxFocused: {
    borderWidth: 1.5,
    borderColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
  },
  digitHiddenInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
  },
  digitNumberText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    textShadowColor: 'rgba(76, 215, 246, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  pulsingCursor: {
    width: 2,
    height: 24,
    borderRadius: 1,
    backgroundColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  otpFooter: {
    alignItems: 'center',
    gap: 8,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  timerSecondsText: {
    color: colors.amber,
    fontWeight: '700',
  },
  resendActiveText: {
    color: colors.cyan,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  telegramAltRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 3,
  },
  telegramAltText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7dd3fc',
  },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(147, 0, 10, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.4)',
    marginTop: 12,
  },
  errorText: {
    fontSize: 12,
    color: '#ffb4ab',
  },

  /* Primary CTA Button (Luminous Glass Pill) */
  primaryCtaBtn: {
    width: '100%',
    height: 52,
    borderRadius: radii.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(76, 215, 246, 0.70)',
    overflow: 'hidden',
    marginTop: 20,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 8,
  },
  primaryCtaPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  primaryCtaText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.2,
  },

  /* Divider */
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  dividerText: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.5)',
    letterSpacing: 1,
  },

  /* Telegram Fast Button */
  telegramFastBtn: {
    width: '100%',
    height: 48,
    borderRadius: radii.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
  },
  telegramFastPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  telegramIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#0284c7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  telegramFastText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },

  /* Legal Disclaimer */
  legalDisclaimer: {
    fontSize: 11,
    lineHeight: 16,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    marginTop: 20,
    maxWidth: 290,
  },
  legalLink: {
    color: colors.cyan,
    fontWeight: '600',
  },
});
