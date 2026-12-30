import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { LibraryItem, ReadingProgressEntry } from '../types/library';

export interface LibraryCoverCardProps {
  item: LibraryItem;
  width: number;
  progress?: ReadingProgressEntry;
  isBookmarked?: boolean;
  onPress: (item: LibraryItem) => void;
}

/**
 * 2:3 Aspect-Ratio Book / Manga / Comic Cover Card
 * - GPU-friendly expo-image with memory-disk cache + editorial gradient fallback
 * - Displays rating badge, chapter/issue count, bookmark dot, and reading progress bar
 * - Zero haptics, React.memo for 60 FPS virtualized FlatList scrolling
 */
export const LibraryCoverCard = React.memo(function LibraryCoverCard({
  item,
  width,
  progress,
  isBookmarked = false,
  onPress,
}: LibraryCoverCardProps) {
  const height = Math.round(width * 1.5);
  const unitLabel = item.category === 'comics' ? 'son' : 'bob';
  const countLabel = `${item.totalChapters} ${unitLabel}`;

  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [
        styles.wrapper,
        { width },
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${item.author}`}
    >
      <View style={[styles.coverBox, { width, height }]}>
        <LinearGradient
          colors={item.coverPalette}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <Image
          source={{ uri: item.coverUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={160}
        />

        <LinearGradient
          colors={[
            'rgba(26, 31, 38, 0.36)',
            'transparent',
            'rgba(36, 11, 17, 0.62)',
            'rgba(26, 15, 20, 0.94)',
          ]}
          locations={[0, 0.35, 0.68, 1]}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        />

        {/* Top Row: Rating + Bookmark */}
        <View style={styles.topOverlay}>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={9} color="#F5B041" />
            <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
          </View>

          {isBookmarked && (
            <View style={styles.bookmarkDot}>
              <Ionicons name="bookmark" size={10} color="#85CED1" />
            </View>
          )}
        </View>

        {/* Bottom Overlay: Title + Chapter/Issue Pill + Progress Bar */}
        <View style={styles.bottomOverlay}>
          <View style={styles.chapterPill}>
            <Text style={styles.chapterPillText} numberOfLines={1}>
              {countLabel}
            </Text>
          </View>

          <Text style={styles.titleText} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.authorText} numberOfLines={1}>
            {item.author}
          </Text>
        </View>

        {progress && progress.percent > 0 && (
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(8, Math.min(100, progress.percent))}%` },
              ]}
            />
          </View>
        )}
      </View>
    </Pressable>
  );
});

export default LibraryCoverCard;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 4,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  coverBox: {
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.28)',
    justifyContent: 'space-between',
    position: 'relative',
  },
  topOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingTop: 6,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 8,
    backgroundColor: 'rgba(36, 11, 17, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(245, 176, 65, 0.35)',
  },
  ratingText: {
    color: '#F6EFE4',
    fontSize: 9.5,
    fontWeight: '800',
  },
  bookmarkDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(84, 22, 34, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomOverlay: {
    paddingHorizontal: 7,
    paddingBottom: 8,
    gap: 2,
  },
  chapterPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 5.5,
    paddingVertical: 1.5,
    borderRadius: 6,
    backgroundColor: 'rgba(107, 31, 46, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.38)',
    marginBottom: 2,
  },
  chapterPillText: {
    color: '#85CED1',
    fontSize: 8.5,
    fontWeight: '800',
  },
  titleText: {
    color: '#F6EFE4',
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 14,
  },
  authorText: {
    color: '#D8D4CC',
    fontSize: 9.5,
    fontWeight: '500',
  },
  progressTrack: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3.5,
    backgroundColor: 'rgba(84, 22, 34, 0.9)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#85CED1',
  },
});
