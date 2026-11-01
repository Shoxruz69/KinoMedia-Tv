import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../src/store';
import { Button } from '../../src/components/Button';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const user = useAppStore(s => s.user);
  const activeProfile = useAppStore(s => s.activeProfile);
  const logout = useAppStore(s => s.logout);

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
      icon: '⬇️',
      onPress: () => router.push('/downloads'),
    },
    {
      id: 'subscription',
      title: t('profile.subscription', 'Obuna va tariflar'),
      icon: '💎',
      badge: user?.isPremium ? 'PREMIUM' : 'BEPUL',
      onPress: () => router.push('/plans'),
    },
    {
      id: 'settings',
      title: t('profile.settings', 'Sozlamalar'),
      icon: '⚙️',
      onPress: () => router.push('/settings'),
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + spacing.md }]}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.headerTitle}>{t('profile.title', 'Profil')}</Text>

      {/* Active Profile Card */}
      <View style={styles.profileHeaderCard}>
        <View
          style={[
            styles.avatarCircle,
            { backgroundColor: activeProfile?.isKids ? '#3DDC84' : colors.bordo },
          ]}
        >
          <Text style={styles.avatarEmoji}>
            {activeProfile?.isKids ? '👶' : '👤'}
          </Text>
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{activeProfile?.name || 'Foydalanuvchi'}</Text>
          <Text style={styles.phoneText}>{user?.phone || '+998 90 ••• •• ••'}</Text>
          {activeProfile?.isKids ? (
            <View style={styles.kidsPill}>
              <Text style={styles.kidsPillText}>{t('profile.isKids', 'Bolalar rejimi')}</Text>
            </View>
          ) : null}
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

      {/* Premium Status Banner */}
      <Pressable
        onPress={() => router.push('/plans')}
        style={[styles.premiumCard, user?.isPremium ? styles.premiumActive : styles.premiumUpgrade]}
      >
        <Text style={styles.premiumIcon}>{user?.isPremium ? '👑' : '⚡'}</Text>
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
        <Text style={styles.arrowIcon}>→</Text>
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
              <Text style={styles.menuIcon}>{item.icon}</Text>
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
              <Text style={styles.arrowIcon}>›</Text>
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
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  headerTitle: {
    color: colors.text,
    fontSize: typography.sizes.h1,
    fontWeight: typography.fontWeights.bold,
    marginBottom: spacing.md,
  },
  profileHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: radii.control,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  avatarEmoji: {
    fontSize: 30,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
  },
  phoneText: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  kidsPill: {
    backgroundColor: 'rgba(61, 220, 132, 0.2)',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  kidsPillText: {
    color: '#3DDC84',
    fontSize: 9,
    fontWeight: typography.fontWeights.bold,
  },
  switchBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchBtnText: {
    color: colors.gold,
    fontSize: typography.sizes.caption,
    fontWeight: typography.fontWeights.semibold,
  },
  premiumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.card,
    marginBottom: spacing.md,
  },
  premiumActive: {
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  premiumUpgrade: {
    backgroundColor: colors.bordo,
  },
  premiumIcon: {
    fontSize: 26,
    marginRight: spacing.sm,
  },
  premiumTextContainer: {
    flex: 1,
  },
  premiumTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.fontWeights.bold,
  },
  premiumSubtitle: {
    color: colors.cream,
    fontSize: typography.sizes.caption,
    marginTop: 2,
    lineHeight: 16,
  },
  arrowIcon: {
    color: colors.textMuted,
    fontSize: 20,
    marginLeft: spacing.xs,
  },
  menuList: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuItemPressed: {
    backgroundColor: colors.surfaceHigh,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  menuTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.fontWeights.semibold,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radii.xs,
    marginRight: spacing.xs,
  },
  badgePremium: {
    backgroundColor: colors.gold,
  },
  badgeFree: {
    backgroundColor: colors.surfaceHigh,
  },
  badgeText: {
    color: colors.textDark,
    fontSize: 9,
    fontWeight: typography.fontWeights.bold,
  },
  logoutBtn: {
    width: '100%',
  },
});

