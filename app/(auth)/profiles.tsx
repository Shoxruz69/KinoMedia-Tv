import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Modal,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { digestStringSha256 } from '../../src/utils/crypto';
import { Button } from '../../src/components/Button';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { useAppStore } from '../../src/store';
import { Profile } from '../../src/types';
import { apiClient } from '../../src/api/client';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

export default function ProfilesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const profiles = useAppStore(s => s.profiles);
  const setProfiles = useAppStore(s => s.setProfiles);
  const setActiveProfile = useAppStore(s => s.setActiveProfile);

  // Add profile modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [isKids, setIsKids] = useState(false);
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  // PIN check modal state
  const [selectedProfileForPin, setSelectedProfileForPin] = useState<Profile | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const handleSelectProfile = (profile: Profile) => {
    if (profile.pinHash) {
      setSelectedProfileForPin(profile);
      setEnteredPin('');
      setPinError(null);
      return;
    }
    proceedWithProfile(profile);
  };

  const proceedWithProfile = (profile: Profile) => {
    setActiveProfile(profile);
    router.replace('/(tabs)');
  };

  const handleVerifyPin = async () => {
    if (!selectedProfileForPin || !selectedProfileForPin.pinHash) return;

    const hash = await digestStringSha256(enteredPin);

    if (hash === selectedProfileForPin.pinHash) {
      const p = selectedProfileForPin;
      setSelectedProfileForPin(null);
      proceedWithProfile(p);
    } else {
      setPinError(t('profile.wrongPin', "PIN-kod noto'g'ri"));
    }
  };

  const handleCreateProfile = async () => {
    if (!newProfileName.trim()) return;
    setLoading(true);

    let pinHash: string | undefined;
    if (pin.trim()) {
      pinHash = await digestStringSha256(pin.trim());
    }

    try {
      const res: any = await apiClient('/profiles', undefined, {
        method: 'POST',
        body: JSON.stringify({
          name: newProfileName.trim(),
          avatar: isKids ? 'preset-kids' : 'preset-1',
          isKids,
          maxAge: isKids ? 12 : 18,
          pinHash,
        }),
      });

      if (res.profile) {
        const updated = [...profiles, res.profile];
        setProfiles(updated);
        setShowAddModal(false);
        setNewProfileName('');
        setIsKids(false);
        setPin('');
      }
    } catch (err: any) {
      Alert.alert('Xatolik', err?.message || 'Profil yaratib bo‘lmadi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.md }]}>
      <Text style={styles.title}>{t('profile.switchProfile', 'Kim tomosha qilmoqda?')}</Text>

      <ScrollView contentContainerStyle={styles.profilesGrid}>
        {profiles.map(profile => (
          <Pressable
            key={profile.id}
            onPress={() => handleSelectProfile(profile)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`${profile.name}, ${profile.isKids ? 'Bolalar profili' : ''}`}
            style={({ pressed }) => [styles.profileCard, pressed && styles.cardPressed]}
          >
            <View
              style={[
                styles.avatarCircle,
                { backgroundColor: profile.isKids ? '#3DDC84' : colors.bordo },
              ]}
            >
              <Ionicons
                name={profile.isKids ? 'happy-outline' : 'person'}
                size={30}
                color={profile.isKids ? '#120308' : colors.gold}
              />
              {profile.pinHash ? (
                <View style={styles.lockBadge}>
                  <Ionicons name="lock-closed" size={10} color={colors.gold} />
                </View>
              ) : null}
            </View>
            <Text style={styles.profileName} numberOfLines={1}>
              {profile.name}
            </Text>
            {profile.isKids ? (
              <View style={styles.kidsBadge}>
                <Text style={styles.kidsText}>KIDS</Text>
              </View>
            ) : null}
          </Pressable>
        ))}

        {profiles.length < 5 ? (
          <Pressable
            onPress={() => setShowAddModal(true)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('profile.addProfile', "Yangi profil qo'shish")}
            style={({ pressed }) => [styles.profileCard, pressed && styles.cardPressed]}
          >
            <View style={[styles.avatarCircle, styles.addCircle]}>
              <Ionicons name="add" size={28} color={colors.gold} />
            </View>
            <Text style={styles.profileName}>{t('profile.addProfile', 'Profil qo‘shish')}</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      {/* Add Profile Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('profile.addProfile', 'Yangi profil')}</Text>

            <TextInput
              value={newProfileName}
              onChangeText={setNewProfileName}
              placeholder={t('profile.namePlaceholder', 'Profil nomi')}
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoFocus
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>{t('profile.isKids', 'Bolalar rejimi')}</Text>
              <Switch
                value={isKids}
                onValueChange={setIsKids}
                thumbColor={isKids ? colors.gold : colors.cream}
                trackColor={{ false: colors.border, true: colors.bordo }}
              />
            </View>

            <TextInput
              value={pin}
              onChangeText={setPin}
              placeholder={t('profile.pinProtect', 'PIN-kod (ixtiyoriy, 4 xonali)')}
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              style={styles.input}
            />

            <View style={styles.modalButtons}>
              <Button
                title={t('common.cancel', 'Bekor qilish')}
                onPress={() => setShowAddModal(false)}
                variant="secondary"
                style={styles.modalBtn}
              />
              <Button
                title={t('common.save', 'Saqlash')}
                onPress={handleCreateProfile}
                loading={loading}
                variant="primary"
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* PIN Verification Modal */}
      <Modal visible={!!selectedProfileForPin} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>PIN-kodni kiriting</Text>
            <Text style={styles.modalSubtitle}>
              {selectedProfileForPin?.name} profiliga kirish uchun 4 xonali kodni kiriting
            </Text>

            <TextInput
              value={enteredPin}
              onChangeText={text => {
                setEnteredPin(text);
                if (pinError) setPinError(null);
                if (text.length === 4) {
                  // Auto verify
                }
              }}
              placeholder="••••"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              style={[styles.input, styles.pinInput]}
              autoFocus
            />

            {pinError ? <Text style={styles.errorText}>{pinError}</Text> : null}

            <View style={styles.modalButtons}>
              <Button
                title={t('common.cancel', 'Bekor qilish')}
                onPress={() => setSelectedProfileForPin(null)}
                variant="secondary"
                style={styles.modalBtn}
              />
              <Button
                title="Kirish"
                onPress={handleVerifyPin}
                variant="primary"
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  title: {
    color: colors.onHeaderTop,
    fontSize: typography.sizes.h2,
    fontWeight: typography.fontWeights.bold,
    marginBottom: spacing.xxl,
    textAlign: 'center',
  },
  profilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  profileCard: {
    alignItems: 'center',
    width: 100,
  },
  cardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: radii.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    position: 'relative',
  },
  avatarEmoji: {
    fontSize: 42,
  },
  addCircle: {
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
    borderColor: colors.textMuted,
  },
  addPlus: {
    color: colors.textMuted,
    fontSize: 40,
    fontWeight: typography.fontWeights.regular,
  },
  lockBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radii.full,
    padding: 3,
  },
  lockIcon: {
    fontSize: 12,
  },
  profileName: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.fontWeights.semibold,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  kidsBadge: {
    backgroundColor: '#3DDC84',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radii.xs,
    marginTop: 4,
  },
  kidsText: {
    color: '#0A2612',
    fontSize: 9,
    fontWeight: typography.fontWeights.bold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: radii.sheet,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
    marginBottom: spacing.xs,
  },
  modalSubtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.sub,
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 48,
    color: colors.text,
    fontSize: typography.sizes.body,
    marginBottom: spacing.md,
  },
  pinInput: {
    textAlign: 'center',
    fontSize: typography.sizes.h2,
    letterSpacing: 10,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  switchLabel: {
    color: colors.text,
    fontSize: typography.sizes.body,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.sizes.sub,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  modalBtn: {
    flex: 1,
  },
});

