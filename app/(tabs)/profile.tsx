import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../../src/store';
import { KadrBrand } from '../../src/components/KadrLogo';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { colors, radii, spacing } from '../../src/theme/tokens';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const user = useAppStore(s => s.user);
  const activeProfile = useAppStore(s => s.activeProfile);
  const logout = useAppStore(s => s.logout);
  const downloads = useAppStore(s => s.downloads);

  const [plansModalVisible, setPlansModalVisible] = useState(false);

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
      title: 'Yuklanmalar',
      subtitle: `${downloads.length} ta yuklangan film`,
      iconName: 'cloud-download-outline' as const,
      iconColor: colors.cyan,
      badge: downloads.length > 0 ? `${downloads.length}` : undefined,
      onPress: () => router.push('/downloads'),
    },
    {
      id: 'subscription',
      title: 'Obuna va tariflar',
      subtitle: user?.isPremium ? 'Premium 4K Ultra HD faol' : 'Bepul tarif',
      iconName: 'diamond-outline' as const,
      iconColor: colors.amber,
      badge: user?.isPremium ? 'PREMIUM' : 'BEPUL',
      onPress: () => setPlansModalVisible(true),
    },
    {
      id: 'profiles',
      title: 'Profillarni boshqarish',
      subtitle: 'Bolalar rejimi va alohida akkauntlar',
      iconName: 'people-outline' as const,
      iconColor: colors.secondary,
      onPress: () => router.push('/(auth)/profiles'),
    },
    {
      id: 'wallpaper',
      title: 'Ilova kino foni',
      subtitle: 'Liquid Glass fonini o‘zgartirish',
      iconName: 'image-outline' as const,
      iconColor: colors.cyan,
      badge: 'FON',
      onPress: () => router.push('/(auth)/wallpaper' as any),
    },
    {
      id: 'settings',
      title: 'Sozlamalar va shaffoflik',
      subtitle: 'Til, sifat, bildirishnomalar',
      iconName: 'settings-outline' as const,
      iconColor: colors.primaryFixed,
      onPress: () => router.push('/settings'),
    },
  ];

  return (
    <LiquidWallpaper>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <KadrBrand size={38} />
          <Pressable
            onPress={() => router.push('/(auth)/profiles')}
            style={styles.switchProfileBtn}
          >
            <Ionicons name="swap-horizontal" size={18} color={colors.cyan} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
        >
          {/* Glass Avatar Orb Profile Header */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            style={styles.profileCard}
            contentStyle={styles.profileCardInner}
          >
            <View style={styles.avatarGlowOrb}>
              <View style={styles.avatarInnerCircle}>
                <Ionicons
                  name={activeProfile?.isKids ? 'happy' : 'person'}
                  size={36}
                  color={colors.cyan}
                />
              </View>
            </View>

            <View style={styles.profileInfoCol}>
              <Text style={styles.profileName}>
                {activeProfile?.name || 'Kinochi'}
              </Text>
              <Text style={styles.profilePhone}>
                {user?.phone || '+998 90 123 45 67'}
              </Text>
              <View style={styles.statusPillRow}>
                <View style={styles.premiumPill}>
                  <Ionicons name="sparkles" size={11} color={colors.amber} />
                  <Text style={styles.premiumPillText}>
                    {user?.isPremium ? 'PREMIUM A’ZO' : 'BEPUL TARIF'}
                  </Text>
                </View>
              </View>
            </View>
          </GlassSurface>

          {/* Menu Items with Miniature Glass Orb Icons */}
          <View style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>Hisob va sozlamalar</Text>
            <View style={styles.menuStack}>
              {menuItems.map(item => (
                <Pressable
                  key={item.id}
                  onPress={item.onPress}
                  style={styles.menuItemTouch}
                >
                  <GlassSurface
                    variant="card"
                    radius={radii.card}
                    blur={false}
                    style={styles.menuCard}
                    contentStyle={styles.menuCardInner}
                  >
                    <View style={styles.menuIconOrb}>
                      <Ionicons
                        name={item.iconName}
                        size={20}
                        color={item.iconColor}
                      />
                    </View>

                    <View style={styles.menuTextCol}>
                      <Text style={styles.menuItemTitle}>{item.title}</Text>
                      <Text style={styles.menuItemSub}>{item.subtitle}</Text>
                    </View>

                    {item.badge && (
                      <View style={styles.badgePill}>
                        <Text style={styles.badgePillText}>{item.badge}</Text>
                      </View>
                    )}

                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={colors.onSurfaceVariant}
                    />
                  </GlassSurface>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Logout Action */}
          <Pressable onPress={handleLogout} style={styles.logoutBtnWrap}>
            <GlassSurface
              variant="pill"
              radius={radii.full}
              style={styles.logoutGlass}
              contentStyle={styles.logoutInner}
            >
              <Ionicons name="log-out-outline" size={18} color={colors.error} />
              <Text style={styles.logoutText}>Hisobdan chiqish</Text>
            </GlassSurface>
          </Pressable>
        </ScrollView>

        {/* Plans Sheet Modal */}
        <Modal
          visible={plansModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setPlansModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setPlansModalVisible(false)}
            />
            <GlassSurface
              variant="sheet"
              radius={radii.sheet}
              style={styles.plansSheet}
              contentStyle={styles.plansSheetInner}
            >
              <View style={styles.sheetHandle} />

              <View style={styles.plansHeader}>
                <Text style={styles.plansTitle}>Kadr Premium Tariflari</Text>
                <Pressable onPress={() => setPlansModalVisible(false)}>
                  <Ionicons name="close" size={22} color={colors.onSurface} />
                </Pressable>
              </View>

              <Text style={styles.plansSub}>
                Barcha premyeralar, 4K HDR sifat va reklamasiz tomosha
              </Text>

              {/* Plan Card 1: 1 oylik */}
              <GlassSurface
                variant="active"
                radius={radii.card}
                style={styles.planOptionCard}
                contentStyle={styles.planOptionInner}
              >
                <View style={styles.planTopRow}>
                  <Text style={styles.planName}>1 Oylik Premium</Text>
                  <Text style={styles.planPrice}>39,000 so'm</Text>
                </View>
                <Text style={styles.planFeatures}>
                  {`\u2022 4K Ultra HD & Dolby Atmos\n`}
                  {`\u2022 4 ta qurilmada bir vaqtda\n`}
                  {`\u2022 Offline yuklab olish`}
                </Text>
              </GlassSurface>

              {/* Plan Card 2: 1 yillik */}
              <GlassSurface
                variant="card"
                radius={radii.card}
                style={styles.planOptionCard}
                contentStyle={styles.planOptionInner}
              >
                <View style={styles.planTopRow}>
                  <Text style={styles.planName}>1 Yillik VIP (Tejamkor)</Text>
                  <Text style={styles.planPrice}>299,000 so'm</Text>
                </View>
                <Text style={styles.planFeatures}>
                  {`\u2022 4 oy bepul (35% chegirma)\n`}
                  {`\u2022 Barcha imkoniyatlar to'liq ochiq`}
                </Text>
              </GlassSurface>

              <Pressable
                onPress={() => {
                  try {
                    Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Success
                    );
                  } catch {
                    // fallback
                  }
                  Alert.alert('Muvaffaqiyatli', 'Obuna sinov rejimida faollashtirildi!');
                  setPlansModalVisible(false);
                }}
                style={styles.subscribeBtn}
              >
                <Text style={styles.subscribeBtnText}>Obunani faollashtirish</Text>
              </Pressable>
            </GlassSurface>
          </View>
        </Modal>
      </View>
    </LiquidWallpaper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.20)',
    zIndex: 50,
  },
  switchProfileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: spacing.md,
  },
  profileCard: {
    width: '100%',
    position: 'relative',
    marginBottom: spacing.lg,
  },
  profileCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: 16,
  },
  avatarGlowOrb: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(76, 215, 246, 0.20)',
    borderWidth: 1.5,
    borderColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  avatarInnerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(15, 25, 45, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.2,
  },
  profilePhone: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  statusPillRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  premiumPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 185, 95, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 185, 95, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 9999,
  },
  premiumPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.amber,
    letterSpacing: 0.6,
  },
  menuSection: {
    marginBottom: spacing.lg,
  },
  menuSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  menuStack: {
    gap: 10,
  },
  menuItemTouch: {
    overflow: 'visible',
  },
  menuCard: {
    width: '100%',
    position: 'relative',
    borderRadius: radii.card,
  },
  menuCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  menuIconOrb: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextCol: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  menuItemSub: {
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  badgePill: {
    backgroundColor: 'rgba(76, 215, 246, 0.15)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.cyan,
  },
  logoutBtnWrap: {
    marginTop: spacing.md,
  },
  logoutGlass: {
    width: '100%',
    position: 'relative',
    borderRadius: radii.full,
  },
  logoutInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.error,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  plansSheet: {
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
  },
  plansSheetInner: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  plansHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  plansTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
  },
  plansSub: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.md,
  },
  planOptionCard: {
    marginBottom: 10,
  },
  planOptionInner: {
    padding: spacing.md,
  },
  planTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  planName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  planPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.cyan,
  },
  planFeatures: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.onSurfaceVariant,
  },
  subscribeBtn: {
    backgroundColor: colors.cyan,
    borderRadius: radii.full,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.md,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  subscribeBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#003640',
  },
});
