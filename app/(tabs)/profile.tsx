import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/store';
import { Button } from '../../src/components/Button';
import { KadrLogo } from '../../src/components/KadrLogo';
import { tokens } from '../../src/theme/tokens';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const user = useAppStore(s => s.user);
  const activeProfile = useAppStore(s => s.activeProfile);
  const logout = useAppStore(s => s.logout);
  const downloads = useAppStore(s => s.downloads);

  const [activeTab, setActiveTab] = useState<'saved' | 'downloads' | 'history'>('saved');

  const handleLogout = () => {
    Alert.alert(
      t('profile.logout', 'Chiqish'),
      t('profile.logoutConfirm', 'Haqiqatan ham hisobdan chiqmoqchimisiz?'),
      [
        { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
        {
          text: t('profile.logout', 'Chiqish'),
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/welcome');
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      id: 'downloads',
      title: t('profile.downloads', 'Yuklanmalar'),
      iconName: 'cloud-download-outline' as const,
      badge: downloads.length > 0 ? `${downloads.length}` : undefined,
      onPress: () => router.push('/downloads'),
    },
    {
      id: 'subscription',
      title: t('profile.subscription', 'Obuna va tariflar'),
      iconName: 'diamond-outline' as const,
      badge: user?.isPremium ? 'PREMIUM' : 'BEPUL',
      onPress: () => router.push('/plans'),
    },
    {
      id: 'settings',
      title: t('profile.settings', 'Sozlamalar'),
      iconName: 'settings-outline' as const,
      onPress: () => router.push('/settings'),
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + tokens.spacing.sm }]}
      contentContainerStyle={styles.content}
    >
      {/* Top Header matching Screen 8: RO‘YXATIM */}
      <View style={styles.topBar}>
        <View style={styles.topLogoRow}>
          <KadrLogo size={24} />
          <Text style={styles.topBarTitle}>RO‘YXATIM</Text>
        </View>
        <TouchableOpacity
          style={styles.avatarButton}
          onPress={() => router.push('/(auth)/profiles')}
          accessibilityLabel="Profilni almashtirish"
        >
          <Ionicons
            name={activeProfile?.isKids ? 'happy' : 'person'}
            size={16}
            color={tokens.colors.gold}
          />
        </TouchableOpacity>
      </View>

      {/* Screen 8: Profile Header Mini */}
      <View style={styles.profileHeaderCard}>
        <View
          style={[
            styles.avatarCircle,
            { backgroundColor: activeProfile?.isKids ? '#3DDC84' : tokens.colors.bordo },
          ]}
        >
          <Ionicons
            name={activeProfile?.isKids ? 'happy-outline' : 'person'}
            size={24}
            color={activeProfile?.isKids ? '#120308' : tokens.colors.gold}
          />
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{activeProfile?.name || 'Foydalanuvchi'}</Text>
          <Text style={styles.vipBadge}>
            {user?.isPremium ? 'KADR PREMIUM VIP' : 'KADR STANDART'}
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/(auth)/profiles')}
          style={styles.switchBtn}
          accessibilityRole="button"
          accessibilityLabel={t('profile.switchProfile', 'Profilni almashtirish')}
        >
          <Text style={styles.switchBtnText}>{t('profile.switchProfile', 'Almashtirish')}</Text>
        </Pressable>
      </View>

      {/* Screen 8: Library Tabs */}
      <View style={styles.chipRow}>
        <TouchableOpacity
          style={[styles.chip, activeTab === 'saved' && styles.chipActive]}
          onPress={() => setActiveTab('saved')}
        >
          <Text style={[styles.chipText, activeTab === 'saved' && styles.chipTextActive]}>
            Saqlanganlar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.chip, activeTab === 'downloads' && styles.chipActive]}
          onPress={() => {
            setActiveTab('downloads');
            router.push('/downloads');
          }}
        >
          <Text style={[styles.chipText, activeTab === 'downloads' && styles.chipTextActive]}>
            Yuklanganlar ({downloads.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.chip, activeTab === 'history' && styles.chipActive]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.chipText, activeTab === 'history' && styles.chipTextActive]}>
            Ko‘rilganlar
          </Text>
        </TouchableOpacity>
      </View>

      {/* Screen 8: Storage meter */}
      <View style={styles.storageMeterCard}>
        <View style={styles.storageHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="phone-portrait-outline" size={14} color={tokens.colors.gold} />
            <Text style={styles.storageTitle}>Qurilma xotirasi</Text>
          </View>
          <Text style={styles.storageValue}>24.6 GB bo‘sh / 64 GB</Text>
        </View>
        <View style={styles.progressBarTrack}>
          <View style={styles.progressBarFill} />
        </View>
      </View>

      {/* Premium Status Banner */}
      <Pressable
        onPress={() => router.push('/plans')}
        style={[styles.premiumCard, user?.isPremium ? styles.premiumActive : styles.premiumUpgrade]}
      >
        <Ionicons
          name={user?.isPremium ? 'ribbon' : 'flash'}
          size={22}
          color={tokens.colors.gold}
          style={{ marginRight: tokens.spacing.sm }}
        />
        <View style={styles.premiumTextContainer}>
          <Text style={styles.premiumTitle}>
            {user?.isPremium ? 'Premium obunangiz faol' : 'Kadr Premiumga obuna bo‘ling'}
          </Text>
          <Text style={styles.premiumSubtitle}>
            {user?.isPremium
              ? `Amal qilish muddati: ${new Date(user.premiumExpiresAt || Date.now() + 30 * 86400000).toLocaleDateString()}`
              : 'Reklamasiz, barcha premyeralar va cheksiz yuklab olish imkoniyati'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={tokens.colors.textMuted} />
      </Pressable>

      {/* Navigation List */}
      <View style={styles.menuList}>
        {menuItems.map(item => (
          <Pressable
            key={item.id}
            onPress={item.onPress}
            style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={item.title}
          >
            <View style={styles.menuLeft}>
              <Ionicons
                name={item.iconName}
                size={20}
                color={tokens.colors.gold}
                style={{ marginRight: tokens.spacing.sm }}
              />
              <Text style={styles.menuTitle}>{item.title}</Text>
            </View>
            <View style={styles.menuRight}>
              {item.badge ? (
                <View
                  style={[
                    styles.badge,
                    item.badge === 'PREMIUM' ? styles.badgePremium : styles.badgeFree,
                  ]}
                >
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              ) : null}
              <Ionicons name="chevron-forward" size={18} color={tokens.colors.textMuted} />
            </View>
          </Pressable>
        ))}
      </View>

      {/* Logout Button */}
      <Button
        title={t('profile.logout', 'Hisobdan chiqish')}
        onPress={handleLogout}
        variant="danger"
        style={styles.logoutBtn}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  content: {
    paddingHorizontal: tokens.spacing.md,
    paddingBottom: tokens.spacing.xxl,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing.md,
  },
  topLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topBarTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  avatarButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: tokens.colors.surfaceCard,
    borderWidth: 1.5,
    borderColor: tokens.colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.surfaceCard,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    padding: tokens.spacing.md,
    marginBottom: tokens.spacing.md,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: tokens.spacing.sm,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
  },
  vipBadge: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  switchBtn: {
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 6,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.sm,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
  },
  switchBtnText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: tokens.spacing.md,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: tokens.radii.full,
    backgroundColor: tokens.colors.surfaceCard,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
  },
  chipActive: {
    backgroundColor: tokens.colors.gold,
    borderColor: tokens.colors.gold,
  },
  chipText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#120308',
    fontWeight: '700',
  },
  storageMeterCard: {
    backgroundColor: '#200E13',
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    borderRadius: tokens.radii.md,
    padding: tokens.spacing.sm,
    marginBottom: tokens.spacing.md,
  },
  storageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  storageTitle: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
  storageValue: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  progressBarTrack: {
    height: 5,
    backgroundColor: '#3A1420',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    width: '58%',
    height: '100%',
    backgroundColor: tokens.colors.gold,
    borderRadius: 3,
  },
  premiumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.lg,
    marginBottom: tokens.spacing.md,
  },
  premiumActive: {
    backgroundColor: tokens.colors.surfaceCard,
    borderWidth: 1,
    borderColor: tokens.colors.gold,
  },
  premiumUpgrade: {
    backgroundColor: tokens.colors.bordo,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
  },
  premiumTextContainer: {
    flex: 1,
  },
  premiumTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
  },
  premiumSubtitle: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    marginTop: 2,
    lineHeight: 16,
  },
  menuList: {
    backgroundColor: tokens.colors.surfaceCard,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    overflow: 'hidden',
    marginBottom: tokens.spacing.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.borderBordo,
  },
  menuItemPressed: {
    backgroundColor: tokens.colors.surface,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '600',
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
  },
  badge: {
    paddingHorizontal: tokens.spacing.xs,
    paddingVertical: 2,
    borderRadius: tokens.radii.sm,
  },
  badgePremium: {
    backgroundColor: 'rgba(255, 194, 26, 0.2)',
  },
  badgeFree: {
    backgroundColor: tokens.colors.surface,
  },
  badgeText: {
    color: tokens.colors.gold,
    fontSize: 10,
    fontWeight: '700',
  },
  logoutBtn: {
    width: '100%',
  },
});
