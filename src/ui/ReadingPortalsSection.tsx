import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  LIBRARY_PORTALS,
  getLibraryItemById,
} from '../data/libraryCatalog';
import { LibraryCategory } from '../types/library';
import { useAppStore } from '../store';
import { colors, spacing } from '../theme/tokens';

export interface ReadingPortalsSectionProps {
  onOpenPortal: (category: LibraryCategory) => void;
  onContinueReading: (itemId: string) => void;
}

/**
 * Variant #3 ("3 Portal Cards") — Mutolaa olami
 * Keeps Books, Manga, and Comics cleanly separated from Movies on Home.
 * Displays an optional "Mutolaani davom ettirish" mini-strip ONLY when saved reading progress exists.
 * Strict rules: Editorial Burgundy (#6B1F2E) cards, Aqua (#85CED1) accents, zero haptics, 60 FPS.
 */
export const ReadingPortalsSection = React.memo(function ReadingPortalsSection({
  onOpenPortal,
  onContinueReading,
}: ReadingPortalsSectionProps) {
  const readingProgress = useAppStore(s => s.readingProgress);

  const recentReads = useMemo(() => {
    return Object.values(readingProgress)
      .filter(entry => entry && entry.itemId)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .slice(0, 6)
      .map(entry => {
        const item = getLibraryItemById(entry.itemId);
        if (!item) return null;
        return { entry, item };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);
  }, [readingProgress]);

  return (
    <View style={styles.sectionWrap}>
      {/* Visual divider separating Cinema from Reading World */}
      <View style={styles.sectionDivider} />

      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <View style={styles.titleRow}>
          <View style={styles.aquaBar} />
          <Ionicons name="book-outline" size={18} color={colors.aqua} />
          <Text style={styles.sectionTitle}>Mutolaa olami</Text>
        </View>
        <View style={styles.totalPill}>
          <Text style={styles.totalPillText}>150+ asar</Text>
        </View>
      </View>

      {/* Conditional "Mutolaani davom ettirish" Mini-Strip (ONLY when user has saved reading progress) */}
      {recentReads.length > 0 && (
        <View style={styles.continueWrap}>
          <View style={styles.continueHeader}>
            <Ionicons name="bookmark" size={13} color={colors.aqua} />
            <Text style={styles.continueHeading}>Mutolaani davom ettirish</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.continueRail}
          >
            {recentReads.map(({ entry, item }) => (
              <Pressable
                key={item.id}
                onPress={() => onContinueReading(item.id)}
                style={({ pressed }) => [
                  styles.continueCard,
                  pressed && styles.cardPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${item.title} mutolaani davom ettirish`}
              >
                <View style={styles.continueCoverWrap}>
                  <LinearGradient
                    colors={item.coverPalette}
                    style={StyleSheet.absoluteFill}
                  />
                  <Image
                    source={{ uri: item.coverUrl }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                </View>

                <View style={styles.continueInfo}>
                  <Text style={styles.continueTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.continueMeta} numberOfLines={1}>
                    {entry.chapterTitle || `${entry.chapterIndex + 1}-bob`}
                  </Text>
                  <View style={styles.progressRow}>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${Math.max(6, entry.percent)}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressPct}>{entry.percent}%</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* 3 Dedicated Portal Cards Row */}
      <View style={styles.portalsRow}>
        {LIBRARY_PORTALS.map(portal => (
          <Pressable
            key={portal.category}
            onPress={() => onOpenPortal(portal.category)}
            style={({ pressed }) => [
              styles.portalCard,
              pressed && styles.portalCardPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${portal.title} portali, ${portal.countBadge}`}
          >
            <LinearGradient
              colors={['rgba(133, 206, 209, 0.14)', 'rgba(84, 22, 34, 0.0)', 'rgba(36, 11, 17, 0.42)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              pointerEvents="none"
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.portalTopRow}>
              <View style={styles.portalIconCircle}>
                <Ionicons name={portal.icon} size={18} color="#85CED1" />
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{portal.countBadge}</Text>
              </View>
            </View>

            <View style={styles.portalBottom}>
              <Text style={styles.portalTitle} numberOfLines={1}>
                {portal.title}
              </Text>
              <Text style={styles.portalSubtitle} numberOfLines={2}>
                {portal.subtitle}
              </Text>
            </View>

            <View style={styles.portalFooterRow}>
              <Text style={styles.portalAction}>Ochish</Text>
              <Ionicons name="arrow-forward" size={12} color="#85CED1" />
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
});

export default ReadingPortalsSection;

const styles = StyleSheet.create({
  sectionWrap: {
    marginTop: 8,
    marginBottom: 8,
  },
  sectionDivider: {
    height: 1,
    marginHorizontal: spacing.md,
    marginBottom: 12,
    backgroundColor: 'rgba(216, 212, 204, 0.14)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aquaBar: {
    width: 3.5,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#85CED1',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.onSlateCanvas,
    letterSpacing: -0.2,
  },
  totalPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
  },
  totalPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#85CED1',
  },

  // Conditional Continue Reading Mini-Strip
  continueWrap: {
    marginBottom: 14,
  },
  continueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    marginBottom: 8,
  },
  continueHeading: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.onSlateCanvasSecondary,
  },
  continueRail: {
    paddingHorizontal: spacing.md,
    gap: 10,
  },
  continueCard: {
    width: 224,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 16,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.32)',
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  continueCoverWrap: {
    width: 40,
    height: 58,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#541622',
  },
  continueInfo: {
    flex: 1,
    gap: 3,
  },
  continueTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#F6EFE4',
  },
  continueMeta: {
    fontSize: 10.5,
    color: '#D8D4CC',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#541622',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#85CED1',
  },
  progressPct: {
    fontSize: 10,
    fontWeight: '800',
    color: '#85CED1',
  },

  // 3 Portal Cards Row
  portalsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    gap: 10,
  },
  portalCard: {
    flex: 1,
    minHeight: 144,
    borderRadius: 20,
    backgroundColor: '#6B1F2E',
    borderWidth: 1.2,
    borderColor: 'rgba(133, 206, 209, 0.38)',
    padding: 12,
    justifyContent: 'space-between',
    overflow: 'hidden',
    shadowColor: '#0E1217',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  portalCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  portalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  portalIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 999,
    backgroundColor: '#85CED1',
  },
  countBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#240B11',
  },
  portalBottom: {
    marginTop: 10,
    gap: 3,
  },
  portalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F6EFE4',
    letterSpacing: -0.2,
  },
  portalSubtitle: {
    fontSize: 10.5,
    lineHeight: 14,
    color: '#D8D4CC',
  },
  portalFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(216, 212, 204, 0.14)',
  },
  portalAction: {
    fontSize: 11,
    fontWeight: '700',
    color: '#85CED1',
  },
});
