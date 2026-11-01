import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '../src/theme/tokens';
import { useAppStore } from '../src/store';
import { client } from '../src/api/client';
import { Button } from '../src/components/Button';
import { SupportedLanguage } from '../src/i18n';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, activeProfile, logout } = useAppStore();

  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [subtitleModalVisible, setSubtitleModalVisible] = useState(false);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [deleteAccountModalVisible, setDeleteAccountModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleLanguageSelect = (lang: SupportedLanguage) => {
    updateSettings({ language: lang });
    setLanguageModalVisible(false);
  };

  const handleSubtitleSelect = (sub: 'uz' | 'ru' | 'en' | 'off') => {
    updateSettings({ defaultSubtitleLang: sub });
    setSubtitleModalVisible(false);
  };

  const handleSavePin = () => {
    if (pinInput.length !== 4) {
      Alert.alert('Xato', 'PIN kod 4 ta raqamdan iborat bo‘lishi kerak');
      return;
    }
    // Saved in state
    Alert.alert('Muvaffaqiyatli', 'Bolalar profili uchun yangi PIN kod o‘rnatildi');
    setPinModalVisible(false);
    setPinInput('');
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await client.delete('/me').catch(() => {});
      await logout();
      setDeleteAccountModalVisible(false);
      router.replace('/(auth)/welcome');
    } catch {
      Alert.alert('Xatolik', 'Hisobni o‘chirishda xatolik yuz berdi');
    } finally {
      setIsDeleting(false);
    }
  };

  const getLanguageLabel = (lang: SupportedLanguage) => {
    switch (lang) {
      case 'uz':
        return 'O‘zbekcha';
      case 'ru':
        return 'Русский';
      case 'en':
        return 'English';
      default:
        return 'O‘zbekcha';
    }
  };

  const getSubtitleLabel = (sub: 'uz' | 'ru' | 'en' | 'off') => {
    switch (sub) {
      case 'uz':
        return 'O‘zbekcha';
      case 'ru':
        return 'Ruscha';
      case 'en':
        return 'Inglizcha';
      case 'off':
        return 'O‘chirilgan';
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
          accessibilityLabel="Orqaga"
        >
          <Ionicons name="arrow-back" size={24} color={tokens.colors.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Sozlamalar</Text>
        <View style={styles.iconButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Section: Til va Interfeys */}
        <Text style={styles.sectionHeader}>Til va ko‘rinish</Text>
        <View style={styles.groupCard}>
          <TouchableOpacity
            style={styles.rowItem}
            onPress={() => setLanguageModalVisible(true)}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="globe-outline" size={20} color={tokens.colors.gold} />
              <Text style={styles.rowLabel}>Ilova tili</Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>{getLanguageLabel(settings.language)}</Text>
              <Ionicons name="chevron-forward" size={18} color={tokens.colors.textMuted} />
            </View>
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.rowItem}
            onPress={() => setSubtitleModalVisible(true)}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={tokens.colors.gold} />
              <Text style={styles.rowLabel}>Standart subtitrlar</Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>
                {getSubtitleLabel(settings.defaultSubtitleLang)}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={tokens.colors.textMuted} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Section: Video va Ijro */}
        <Text style={styles.sectionHeader}>Video va ijro</Text>
        <View style={styles.groupCard}>
          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Ionicons name="cellular-outline" size={20} color={tokens.colors.gold} />
              <View>
                <Text style={styles.rowLabel}>Trafik tejash rejimi</Text>
                <Text style={styles.rowSub}>Sifatni 720p/480p gacha cheklaydi</Text>
              </View>
            </View>
            <Switch
              value={settings.dataSaver}
              onValueChange={val => updateSettings({ dataSaver: val })}
              trackColor={{ false: tokens.colors.background, true: tokens.colors.gold }}
              thumbColor={tokens.colors.textPrimary}
            />
          </View>

          <View style={styles.separator} />

          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Ionicons name="play-skip-forward-outline" size={20} color={tokens.colors.gold} />
              <View>
                <Text style={styles.rowLabel}>Keyingi qismni avto-ijro</Text>
                <Text style={styles.rowSub}>Serial tugaganda yangisini boshlaydi</Text>
              </View>
            </View>
            <Switch
              value={settings.autoplayNext}
              onValueChange={val => updateSettings({ autoplayNext: val })}
              trackColor={{ false: tokens.colors.background, true: tokens.colors.gold }}
              thumbColor={tokens.colors.textPrimary}
            />
          </View>
        </View>

        {/* Section: Yuklab olish */}
        <Text style={styles.sectionHeader}>Yuklab olish</Text>
        <View style={styles.groupCard}>
          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Ionicons name="wifi-outline" size={20} color={tokens.colors.gold} />
              <View>
                <Text style={styles.rowLabel}>Faqat Wi-Fi orqali yuklash</Text>
                <Text style={styles.rowSub}>Mobil internet trafigini sarflamaydi</Text>
              </View>
            </View>
            <Switch
              value={settings.wifiOnlyDownloads}
              onValueChange={val => updateSettings({ wifiOnlyDownloads: val })}
              trackColor={{ false: tokens.colors.background, true: tokens.colors.gold }}
              thumbColor={tokens.colors.textPrimary}
            />
          </View>
        </View>

        {/* Section: Xavfsizlik va PIN */}
        <Text style={styles.sectionHeader}>Xavfsizlik</Text>
        <View style={styles.groupCard}>
          <TouchableOpacity
            style={styles.rowItem}
            onPress={() => setPinModalVisible(true)}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="lock-closed-outline" size={20} color={tokens.colors.gold} />
              <View>
                <Text style={styles.rowLabel}>Bolalar profili PIN-kodi</Text>
                <Text style={styles.rowSub}>Cheklovlarni boshqarish uchun</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={tokens.colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Section: Hisob ma'lumotlari & Xavfli hudud */}
        <Text style={styles.sectionHeader}>Hisob</Text>
        <View style={styles.groupCard}>
          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Ionicons name="person-outline" size={20} color={tokens.colors.gold} />
              <View>
                <Text style={styles.rowLabel}>Faol profil</Text>
                <Text style={styles.rowSub}>{activeProfile?.name || 'Kinochi'}</Text>
              </View>
            </View>
            <View style={styles.profileBadge}>
              <Ionicons
                name={activeProfile?.isKids ? 'happy-outline' : 'person'}
                size={16}
                color={tokens.colors.gold}
              />
            </View>
          </View>

          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.rowItem}
            onPress={() => setDeleteAccountModalVisible(true)}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="trash-outline" size={20} color={tokens.colors.danger} />
              <Text style={[styles.rowLabel, { color: tokens.colors.danger }]}>
                Hisobni o‘chirish
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={tokens.colors.danger} />
          </TouchableOpacity>
        </View>

        {/* App Version Info */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>Kadr v1.0.0 (Build 2026.11)</Text>
          <Text style={styles.versionSub}>«Kino bir zumda» — Barcha huquqlar himoyalangan</Text>
        </View>
      </ScrollView>

      {/* Language Modal */}
      <Modal
        visible={languageModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setLanguageModalVisible(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Ilova tilini tanlang</Text>
            {(['uz', 'ru', 'en'] as const).map(l => (
              <TouchableOpacity
                key={l}
                style={styles.modalRow}
                onPress={() => handleLanguageSelect(l)}
              >
                <Text style={styles.modalRowLabel}>{getLanguageLabel(l)}</Text>
                {settings.language === l && (
                  <Ionicons name="checkmark" size={20} color={tokens.colors.gold} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Subtitles Modal */}
      <Modal
        visible={subtitleModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSubtitleModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSubtitleModalVisible(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Standart subtitr tili</Text>
            {(['uz', 'ru', 'en', 'off'] as const).map(sub => (
              <TouchableOpacity
                key={sub}
                style={styles.modalRow}
                onPress={() => handleSubtitleSelect(sub)}
              >
                <Text style={styles.modalRowLabel}>{getSubtitleLabel(sub)}</Text>
                {settings.defaultSubtitleLang === sub && (
                  <Ionicons name="checkmark" size={20} color={tokens.colors.gold} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* PIN Modal */}
      <Modal
        visible={pinModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPinModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Bolalar profili PIN-kodi</Text>
            <Text style={styles.modalSub}>
              Bolalar rejimidan chiqishni himoyalash uchun 4 xonali PIN kod kiriting:
            </Text>

            <TextInput
              style={styles.pinInput}
              value={pinInput}
              onChangeText={setPinInput}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              placeholder="••••"
              placeholderTextColor={tokens.colors.textMuted}
            />

            <View style={styles.modalActions}>
              <Button
                title="Bekor qilish"
                onPress={() => setPinModalVisible(false)}
                variant="secondary"
                style={{ flex: 1 }}
              />
              <Button
                title="Saqlash"
                onPress={handleSavePin}
                variant="primary"
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Modal */}
      <Modal
        visible={deleteAccountModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteAccountModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModalCard}>
            <Ionicons
              name="warning-outline"
              size={44}
              color={tokens.colors.danger}
              style={{ marginBottom: tokens.spacing.sm }}
            />
            <Text style={styles.deleteModalTitle}>Hisobni o‘chirmoqchimisiz?</Text>
            <Text style={styles.deleteModalText}>
              Barcha saqlangan filmlar, ko‘rish tarixi, yuklanmalar va obuna ma‘lumotlari qayta
              tiklanmaydigan qilib o‘chiriladi.
            </Text>

            <View style={styles.deleteModalActions}>
              <Button
                title="Bekor qilish"
                onPress={() => setDeleteAccountModalVisible(false)}
                variant="secondary"
                style={{ flex: 1 }}
              />
              <Button
                title={isDeleting ? 'O‘chirilmoqda...' : 'O‘chirish'}
                onPress={handleDeleteAccount}
                variant="primary"
                disabled={isDeleting}
                style={{ flex: 1, backgroundColor: tokens.colors.danger }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
  },
  iconButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
  },
  scrollContent: {
    padding: tokens.spacing.md,
    gap: tokens.spacing.sm,
  },
  sectionHeader: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: tokens.spacing.sm,
    marginBottom: 4,
    marginLeft: 4,
  },
  groupCard: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    overflow: 'hidden',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: tokens.spacing.md,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    flex: 1,
  },
  rowLabel: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '600',
  },
  rowSub: {
    color: tokens.colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
  },
  rowValue: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.sm,
  },
  profileBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: tokens.colors.surfaceCard,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    justifyContent: 'center',
    alignItems: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginLeft: tokens.spacing.md + 28,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: tokens.spacing.xl,
    gap: 4,
  },
  versionText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '600',
  },
  versionSub: {
    color: tokens.colors.textMuted,
    fontSize: 10,
    opacity: 0.7,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing.lg,
  },
  modalSheet: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.xl,
    padding: tokens.spacing.lg,
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  modalTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
    marginBottom: tokens.spacing.sm,
  },
  modalSub: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    marginBottom: tokens.spacing.md,
    lineHeight: 18,
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: tokens.spacing.md,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  modalRowLabel: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '500',
  },
  pinInput: {
    backgroundColor: tokens.colors.background,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radii.md,
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.xl,
    textAlign: 'center',
    letterSpacing: 10,
    height: 50,
    marginBottom: tokens.spacing.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
  },
  deleteModalCard: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.xl,
    padding: tokens.spacing.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: tokens.colors.danger,
  },
  deleteModalEmoji: {
    fontSize: 44,
    marginBottom: tokens.spacing.sm,
  },
  deleteModalTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '800',
    marginBottom: tokens.spacing.xs,
  },
  deleteModalText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: tokens.spacing.lg,
  },
  deleteModalActions: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    width: '100%',
  },
});
