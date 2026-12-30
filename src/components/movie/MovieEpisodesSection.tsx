import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

export interface EpisodeCardItem {
  number: number;
  title: string;
  runtime: string;
  sub: string;
  isCurrent: boolean;
  isLocked: boolean;
  image: string;
}

export const DEFAULT_EPISODES: EpisodeCardItem[] = [
  {
    number: 1,
    title: '1-Qism (Boshlanish)',
    runtime: '42:15',
    sub: 'BEPUL • 1080p',
    isCurrent: true,
    isLocked: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA4GCRMW80d-YY_Oya7TscW9z8snRKpurgjplGPzJaQ50G7j2ng1ZdxpE4T7j-JA7_8_u0ucUyOuP06hNniYBXpK1CjcwOxQMr1sdaGqVY1aBMLt0RSgBr6BjdmTonhdSOjwAWTnyzVunOduipJZrQrbsefIq1PSGZzKhCzjhUbm1rtI6nHDZSPrvzJVPy8DXrqbAzziYzrjDEAG3M9ak9P9Qy5e_VISwxmfxjQAIwH',
  },
  {
    number: 2,
    title: '2-Qism (Jang maydoni)',
    runtime: '48:00',
    sub: 'BEPUL • 1080p',
    isCurrent: false,
    isLocked: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDLeAHVVM-h1sbCXdKTKHzl0s1s2zYDL8sJ5NoJQaWKFy4elndXbNin5t85rVNMeUM0FZnML2A2Cvg4TFUlUbh8BHHiDvrwj4gA9aYLHmXlUpSR91OotJFVWe11NqyEgZQdJltvmYDm0KCGZx3yJ2RfQGgLU-xuB4_hwGLscB09t76UZ0JLxueEY8sg3_KM_DrHifLwcQEmYrZOYWF2V95yjeA1x83Rk0QpLoIb78jV',
  },
  {
    number: 3,
    title: '3-Qism (Qum qurtlari)',
    runtime: '51:30',
    sub: 'BEPUL • 1080p',
    isCurrent: false,
    isLocked: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD6pV21rbQ8VhYMXRAxOP2y3Bd-s-5dNSFKxA2yvsaGsZs4nSS-l0aCUhX0npMkuXrML1EBR26Xo2-fhnEqJhvScNQRLKzGyOYWxuatMdIyjk0oqR2sNt5RK5RQ2KAvDQXgR5Ygtm7P40afQ2Z0KImb6IigiD3e3yzfzvuX4CCk_HnlJjlR_cCJYZYQpf9MpKPVCpyWs19O58KIG72B-Iz6Oiqi_IjIt5gDuTj6WmSp',
  },
  {
    number: 4,
    title: '4-Qism (Hukmdor)',
    runtime: '55:10',
    sub: 'OBUNA • 4K HDR',
    isCurrent: false,
    isLocked: true,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA4GCRMW80d-YY_Oya7TscW9z8snRKpurgjplGPzJaQ50G7j2ng1ZdxpE4T7j-JA7_8_u0ucUyOuP06hNniYBXpK1CjcwOxQMr1sdaGqVY1aBMLt0RSgBr6BjdmTonhdSOjwAWTnyzVunOduipJZrQrbsefIq1PSGZzKhCzjhUbm1rtI6nHDZSPrvzJVPy8DXrqbAzziYzrjDEAG3M9ak9P9Qy5e_VISwxmfxjQAIwH',
  },
];

interface MovieEpisodesSectionProps {
  activeSeasonNumber: number;
  episodes?: EpisodeCardItem[];
  onOpenSeasons: () => void;
  onWatchEpisode: (ep: EpisodeCardItem) => void;
  onOpenPlans: () => void;
}

export const MovieEpisodesSection = React.memo(function MovieEpisodesSection({
  activeSeasonNumber,
  episodes = DEFAULT_EPISODES,
  onOpenSeasons,
  onWatchEpisode,
  onOpenPlans,
}: MovieEpisodesSectionProps) {
  const { width: screenWidth } = useWindowDimensions();
  const episodeCardWidth = Math.floor((screenWidth - 32 - 10) / 2);

  return (
    <View style={styles.episodesSection}>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionHeaderLeft}>
          <View style={styles.verticalCyanBar} />
          <Text style={styles.sectionTitle}>Fasllar va Qismlar</Text>
          <Pressable
            onPress={onOpenSeasons}
            style={styles.activeSeasonPill}
            accessibilityRole="button"
            accessibilityLabel="Faslni tanlash"
          >
            <Text style={styles.activeSeasonText}>
              {`${activeSeasonNumber}-Fasl faol ▾`}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.sectionCountText}>{`${episodes.length} qism`}</Text>
      </View>

      <View style={styles.episodesGrid}>
        {episodes.map(ep => (
          <Pressable
            key={ep.number}
            onPress={() => {
              if (ep.isLocked) {
                Alert.alert(
                  'Premium Obuna',
                  'Ushbu qismni tomosha qilish uchun Premium obunani faollashtiring.',
                  [
                    { text: 'Bekor qilish', style: 'cancel' },
                    { text: 'Tariflar', onPress: onOpenPlans },
                  ]
                );
              } else {
                onWatchEpisode(ep);
              }
            }}
            style={[styles.episodeCardCol, { width: episodeCardWidth }]}
            accessibilityRole="button"
            accessibilityLabel={ep.title}
          >
            <View style={styles.episodeThumbWrap}>
              <Image
                source={{ uri: ep.image }}
                style={styles.episodeThumbImage}
                contentFit="cover"
                cachePolicy="memory-disk"
              />
              <LinearGradient
                colors={['transparent', 'rgba(36, 11, 17, 0.90)']}
                style={StyleSheet.absoluteFill}
              />

              <View
                style={[
                  styles.episodeTierBadge,
                  ep.isLocked ? styles.badgeObuna : styles.badgeBepul,
                ]}
              >
                <Text
                  style={[
                    styles.episodeTierText,
                    ep.isLocked ? styles.textObuna : styles.textBepul,
                  ]}
                >
                  {ep.isLocked ? 'OBUNA' : 'BEPUL'}
                </Text>
              </View>

              <View style={styles.episodeCenterOrb}>
                <Ionicons
                  name={ep.isLocked ? 'lock-closed' : 'play'}
                  size={14}
                  color={ep.isLocked ? '#F5B041' : '#FFFFFF'}
                  style={!ep.isLocked ? { marginLeft: 2 } : undefined}
                />
              </View>

              <View style={styles.episodeDurationBadge}>
                <Text style={styles.episodeDurationText}>{ep.runtime}</Text>
              </View>
            </View>

            <Text style={styles.episodeTitleText} numberOfLines={1}>
              {ep.title}
            </Text>
            <Text
              style={[
                styles.episodeSubText,
                ep.isLocked && styles.episodeSubLocked,
              ]}
              numberOfLines={1}
            >
              {ep.sub}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  episodesSection: {
    marginTop: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verticalCyanBar: {
    width: 3.5,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#85CED1',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F1EFEA',
  },
  sectionCountText: {
    fontSize: 13,
    color: '#D8D4CC',
  },
  activeSeasonPill: {
    backgroundColor: '#85CED1',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  activeSeasonText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#240B11',
  },
  episodesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 10,
  },
  episodeCardCol: {
    marginBottom: 4,
  },
  episodeThumbWrap: {
    width: '100%',
    height: 94,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#6B1F2E',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
  },
  episodeThumbImage: {
    width: '100%',
    height: '100%',
  },
  episodeTierBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeBepul: {
    backgroundColor: 'rgba(84, 22, 34, 0.88)',
    borderColor: '#85CED1',
  },
  badgeObuna: {
    backgroundColor: 'rgba(84, 22, 34, 0.88)',
    borderColor: '#F5B041',
  },
  episodeTierText: {
    fontSize: 9,
    fontWeight: '800',
  },
  textBepul: {
    color: '#85CED1',
  },
  textObuna: {
    color: '#F5B041',
  },
  episodeCenterOrb: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -15,
    marginTop: -15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(84, 22, 34, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  episodeDurationBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(36, 11, 17, 0.82)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  episodeDurationText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#F6EFE4',
  },
  episodeTitleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F1EFEA',
    marginTop: 6,
  },
  episodeSubText: {
    fontSize: 11,
    color: '#D8D4CC',
    marginTop: 2,
  },
  episodeSubLocked: {
    color: '#F5B041',
    fontWeight: '700',
  },
});
