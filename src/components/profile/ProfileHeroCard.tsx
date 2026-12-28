import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

export type ProfileSheetType =
  | null
  | 'downloads'
  | 'history'
  | 'quality'
  | 'language'
  | 'devices'
  | 'logout'
  | 'plans'
  | 'notifications';

export interface DownloadItemData {
  id: string;
  movieId: string;
  title: string;
  size: string;
  quality: string;
  image: any;
  duration: string;
}

export interface HistoryItemData {
  id: string;
  movieId: string;
  title: string;
  timeText: string;
  progressPercent: number;
  image: any;
}

export interface ConnectedDeviceData {
  id: string;
  name: string;
  type: 'tv' | 'phone' | 'tablet';
  subtitle: string;
  isCurrent?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
}

interface ProfileHeroCardProps {
  userName: string;
  userPhone: string;
  avatarUri: string;
  favoritesCount: number;
  downloadList: DownloadItemData[];
  totalDownloadGbFormatted: string;
  onOpenSheet: (sheet: ProfileSheetType) => void;
  onOpenFavorites: () => void;
}

export const ProfileHeroCard = React.memo(function ProfileHeroCard({
  userName,
  userPhone,
  avatarUri,
  favoritesCount,
  downloadList,
  totalDownloadGbFormatted,
  onOpenSheet,
  onOpenFavorites,
}: ProfileHeroCardProps) {
  const handleSlug = userName.toLowerCase().replace(/\s+/g, '_');

  return (
    <>
      {/* Hero Profile Card — Solid #131922 */}
      <View style={styles.heroCard}>
        <View style={styles.heroProfileRow}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatarRing}>
              <Image
                source={{ uri: avatarUri }}
                style={styles.avatarImage}
                contentFit="cover"
                cachePolicy="memory-disk"
              />
            </View>
            <View style={styles.avatarBadge}>
              <Ionicons name="sparkles" size={11} color="#240B11" />
            </View>
          </View>

          <View style={styles.heroInfoCol}>
            <View style={styles.userNameRow}>
              <Text style={styles.userNameText} numberOfLines={1}>
                {userName}
              </Text>
              <Ionicons name="checkmark-circle" size={18} color="#85CED1" />
            </View>
            <Text style={styles.userHandleText} numberOfLines={1}>
              {`@${handleSlug} • ${userPhone}`}
            </Text>
            <View style={styles.rankPill}>
              <Ionicons name="ribbon-outline" size={12} color="#85CED1" />
              <Text style={styles.rankPillText}>Kinoman Darajasi IV</Text>
            </View>
          </View>
        </View>

        {/* PRO Subscription Sub-Card */}
        <View style={styles.proSubCard}>
          <View style={styles.proTopRow}>
            <View style={styles.proInfoLeft}>
              <View style={styles.proStarOrb}>
                <Ionicons name="star" size={16} color="#F59E0B" />
              </View>
              <View>
                <View style={styles.proBadgeRow}>
                  <Text style={styles.proTitleText}>KinoMedia PRO</Text>
                  <View style={styles.proActiveTag}>
                    <Text style={styles.proActiveTagText}>FAOL</Text>
                  </View>
                </View>
                <Text style={styles.proExpiryText}>
                  2026-yil 12-noyabrgacha amal qiladi
                </Text>
              </View>
            </View>
            <View style={styles.daysLeftPill}>
              <Text style={styles.daysLeftText}>348 kun</Text>
            </View>
          </View>

          <Pressable
            onPress={() => onOpenSheet('plans')}
            style={({ pressed }) => [
              styles.proCtaBtn,
              pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] },
            ]}
            accessibilityRole="button"
          >
            <Ionicons name="card-outline" size={16} color="#240B11" />
            <Text style={styles.proCtaText}>
              PRO'ni boshqarish / Tarifni uzaytirish
            </Text>
          </Pressable>
        </View>
      </View>

      {/* 3-Column Quick Stats Triplet */}
      <View style={styles.statsRow}>
        <Pressable
          onPress={() => onOpenSheet('history')}
          style={({ pressed }) => [styles.statCard, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <View style={styles.statIconOrb}>
            <Ionicons name="time-outline" size={18} color="#85CED1" />
          </View>
          <Text style={styles.statNumber}>148 s</Text>
          <Text style={styles.statLabel}>Tomosha vaqti</Text>
        </Pressable>

        <Pressable
          onPress={onOpenFavorites}
          style={({ pressed }) => [styles.statCard, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <View style={styles.statIconOrb}>
            <Ionicons name="heart" size={18} color="#FF4D6D" />
          </View>
          <Text style={styles.statNumber}>
            {favoritesCount > 0 ? `${favoritesCount} ta` : '18 ta'}
          </Text>
          <Text style={styles.statLabel}>Sevimlilar</Text>
        </Pressable>

        <Pressable
          onPress={() => onOpenSheet('downloads')}
          style={({ pressed }) => [styles.statCard, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <View style={styles.statIconOrb}>
            <Ionicons name="cloud-done-outline" size={18} color="#34D399" />
          </View>
          <Text style={styles.statNumber}>{totalDownloadGbFormatted}</Text>
          <Text style={styles.statLabel}>Oflayn xotira</Text>
        </Pressable>
      </View>

      {/* Offline Downloads & Storage Card */}
      <View style={styles.storageCard}>
        <View style={styles.storageTopRow}>
          <View style={styles.storageInfoLeft}>
            <View style={styles.storageIconOrb}>
              <Ionicons name="folder-outline" size={18} color="#85CED1" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.storageTitle}>Oflayn yuklanmalar</Text>
              <Text style={styles.storageSubtitle} numberOfLines={1}>
                {downloadList.length > 0
                  ? `${downloadList.length} ta film • ${downloadList.map(d => d.title.split(':')[0]).join(', ')}`
                  : "Oflayn filmlar yo'q"}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => onOpenSheet('downloads')}
            style={styles.manageBtn}
            accessibilityRole="button"
          >
            <Text style={styles.manageBtnText}>Boshqarish</Text>
          </Pressable>
        </View>

        <View style={styles.storageBarTrack}>
          <View
            style={[
              styles.storageBarPrimary,
              { width: downloadList.length > 0 ? '32%' : '0%' },
            ]}
          />
          <View style={styles.storageBarSecondary} />
        </View>

        <View style={styles.storageLegendRow}>
          <View style={styles.legendLeft}>
            <View style={styles.legendDot} />
            <Text style={styles.legendText}>
              KinoMedia Tv ({totalDownloadGbFormatted})
            </Text>
          </View>
          <Text style={styles.legendTotal}>
            64 GB dan {downloadList.length > 0 ? '22.4 GB' : '17.6 GB'} band
          </Text>
        </View>
      </View>
    </>
  );
});

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: '#6B1F2E',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    padding: 16,
    gap: 14,
  },
  heroProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#85CED1',
    padding: 2,
    backgroundColor: '#541622',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 29,
  },
  avatarBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#6B1F2E',
  },
  heroInfoCol: {
    flex: 1,
    gap: 3,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userNameText: {
    color: '#F6EFE4',
    fontSize: 19,
    fontWeight: '800',
  },
  userHandleText: {
    color: '#E6DCCB',
    fontSize: 12,
    fontWeight: '500',
  },
  rankPill: {
    alignSelf: 'flex-start',
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.42)',
    borderRadius: 9999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  rankPillText: {
    color: '#85CED1',
    fontSize: 11,
    fontWeight: '700',
  },
  proSubCard: {
    backgroundColor: '#541622',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.25)',
    padding: 13,
    gap: 12,
  },
  proTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  proInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  proStarOrb: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.40)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  proBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  proTitleText: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '800',
  },
  proActiveTag: {
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.45)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  proActiveTagText: {
    color: '#34D399',
    fontSize: 9.5,
    fontWeight: '800',
  },
  proExpiryText: {
    color: '#E6DCCB',
    fontSize: 11,
    marginTop: 2,
  },
  daysLeftPill: {
    backgroundColor: '#6B1F2E',
    borderRadius: 9999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
  },
  daysLeftText: {
    color: '#85CED1',
    fontSize: 11,
    fontWeight: '800',
  },
  proCtaBtn: {
    height: 44,
    borderRadius: 12,
    backgroundColor: '#85CED1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  proCtaText: {
    color: '#240B11',
    fontSize: 13,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#6B1F2E',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 5,
  },
  pressed: {
    opacity: 0.85,
  },
  statIconOrb: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    color: '#F6EFE4',
    fontSize: 15,
    fontWeight: '800',
  },
  statLabel: {
    color: '#E6DCCB',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  storageCard: {
    backgroundColor: '#6B1F2E',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    padding: 14,
    gap: 12,
  },
  storageTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  storageInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  storageIconOrb: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storageTitle: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '700',
  },
  storageSubtitle: {
    color: '#E6DCCB',
    fontSize: 11.5,
    marginTop: 2,
  },
  manageBtn: {
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.42)',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  manageBtnText: {
    color: '#85CED1',
    fontSize: 12,
    fontWeight: '700',
  },
  storageBarTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: '#541622',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  storageBarPrimary: {
    height: '100%',
    backgroundColor: '#85CED1',
    borderRadius: 4,
  },
  storageBarSecondary: {
    width: '14%',
    height: '100%',
    backgroundColor: 'rgba(230, 220, 203, 0.35)',
    marginLeft: 3,
    borderRadius: 4,
  },
  storageLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#85CED1',
  },
  legendText: {
    color: '#F6EFE4',
    fontSize: 11,
    fontWeight: '600',
  },
  legendTotal: {
    color: '#E6DCCB',
    fontSize: 11,
  },
});
