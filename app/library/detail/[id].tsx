import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { AppGradientBackground } from '../../../src/ui/AppGradientBackground';
import { LibraryCoverCard } from '../../../src/ui/LibraryCoverCard';
import {
  getLibraryItemById,
  getLibraryItemsByCategory,
  getPortalMeta,
} from '../../../src/data/libraryCatalog';
import { LibraryItem } from '../../../src/types/library';
import { useAppStore } from '../../../src/store';
import { canNavigate, safeBack } from '../../../src/utils/safeNavigation';
import { colors } from '../../../src/theme/tokens';

export default function LibraryDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string }>();

  const item = useMemo(() => getLibraryItemById(params.id), [params.id]);
  const readingProgress = useAppStore(s => s.readingProgress);
  const libraryBookmarks = useAppStore(s => s.libraryBookmarks);
  const toggleLibraryBookmark = useAppStore(s => s.toggleLibraryBookmark);

  const progress = item ? readingProgress[item.id] : undefined;
  const isBookmarked = item ? libraryBookmarks.includes(item.id) : false;

  const relatedItems = useMemo(() => {
    if (!item) return [];
    return getLibraryItemsByCategory(item.category)
      .filter(
        other =>
          other.id !== item.id &&
          other.genres.some(g => item.genres.includes(g))
      )
      .slice(0, 8);
  }, [item]);

  const handleOpenReader = useCallback(
    (chapterIndex?: number) => {
      if (!item) return;
      const targetChapter =
        typeof chapterIndex === 'number'
          ? chapterIndex
          : progress?.chapterIndex ?? 0;
      if (!canNavigate(`read:${item.id}:${targetChapter}`)) return;
      router.push({
        pathname: '/read/[id]',
        params: { id: item.id, chapter: String(targetChapter) },
      });
    },
    [item, progress?.chapterIndex, router]
  );

  const handleOpenRelated = useCallback(
    (other: LibraryItem) => {
      if (!canNavigate(`library-detail:${other.id}`)) return;
      router.push({
        pathname: '/library/detail/[id]',
        params: { id: other.id },
      });
    },
    [router]
  );

  if (!item) {
    return (
      <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar style="dark" />
        <View style={styles.topBar}>
          <Pressable onPress={() => safeBack(router)} style={styles.circleBtn}>
            <Ionicons name="arrow-back" size={20} color="#F6EFE4" />
          </Pressable>
          <Text style={styles.topBarTitle}>Kutubxona</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.notFoundWrap}>
          <Ionicons name="book-outline" size={48} color="#85CED1" />
          <Text style={styles.notFoundTitle}>Asar topilmadi</Text>
          <Pressable
            onPress={() => safeBack(router)}
            style={styles.primaryCta}
          >
            <Text style={styles.primaryCtaText}>Ortga qaytish</Text>
          </Pressable>
        </View>
      </AppGradientBackground>
    );
  }

  const meta = getPortalMeta(item.category);
  const chapters =
    item.category === 'books'
      ? (item.bookChapters || []).map((ch, idx) => ({
          id: ch.id,
          index: idx,
          number: ch.number,
          title: ch.title,
          metaText: `~${ch.estimatedMinutes} daqiqa`,
        }))
      : (item.visualChapters || []).map((ch, idx) => ({
          id: ch.id,
          index: idx,
          number: ch.number,
          title: ch.title,
          metaText: `${ch.pagesCount} sahifa`,
        }));

  const yearLabel =
    item.year < 0 ? `Mil. avv. ${Math.abs(item.year)}` : String(item.year);

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => safeBack(router)}
          style={styles.circleBtn}
          accessibilityRole="button"
          accessibilityLabel="Orqaga"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={20} color="#F6EFE4" />
        </Pressable>

        <Text style={styles.topBarTitle} numberOfLines={1}>
          {meta.title}
        </Text>

        <Pressable
          onPress={() => toggleLibraryBookmark(item.id)}
          style={[
            styles.circleBtn,
            isBookmarked && styles.circleBtnBookmarked,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            isBookmarked ? 'Saqlanganlardan olish' : 'Saqlash'
          }
        >
          <Ionicons
            name={isBookmarked ? 'heart' : 'heart-outline'}
            size={20}
            color={isBookmarked ? '#FF4D6D' : '#F6EFE4'}
          />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 40 },
        ]}
      >
        {/* Hero Block: 2:3 Cover + Core Metadata */}
        <View style={styles.heroRow}>
          <View style={styles.heroCoverWrap}>
            <LinearGradient
              colors={item.coverPalette}
              style={StyleSheet.absoluteFill}
            />
            <Image
              source={{ uri: item.coverUrl }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={220}
            />
            <View style={styles.heroRatingPill}>
              <Ionicons name="star" size={11} color="#F5B041" />
              <Text style={styles.heroRatingText}>{item.rating.toFixed(1)}</Text>
            </View>
          </View>

          <View style={styles.heroMetaCol}>
            <View style={styles.categoryChip}>
              <Ionicons name={meta.icon} size={12} color="#85CED1" />
              <Text style={styles.categoryChipText}>{item.statusLabel}</Text>
            </View>

            <Text style={styles.titleHeading}>{item.title}</Text>
            {item.originalTitle ? (
              <Text style={styles.originalTitle}>{item.originalTitle}</Text>
            ) : null}

            <Text style={styles.authorText}>{item.author}</Text>
            {item.artist && item.artist !== item.author ? (
              <Text style={styles.artistText}>Rassom: {item.artist}</Text>
            ) : null}

            <View style={styles.metaPillsRow}>
              <View style={styles.metaMiniPill}>
                <Text style={styles.metaMiniText}>{yearLabel}</Text>
              </View>
              <View style={styles.metaMiniPill}>
                <Text style={styles.metaMiniText}>{item.language}</Text>
              </View>
              {item.hasAudio && (
                <View style={[styles.metaMiniPill, styles.metaAudioPill]}>
                  <Ionicons name="headset-outline" size={11} color="#85CED1" />
                  <Text style={styles.metaAudioText}>Audio</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Genre Tags */}
        <View style={styles.genresRow}>
          {item.genres.map(genre => (
            <View key={genre} style={styles.genreTag}>
              <Text style={styles.genreTagText}>{genre}</Text>
            </View>
          ))}
        </View>

        {/* Reading Progress Banner (if started) */}
        {progress && progress.percent > 0 && (
          <View style={styles.progressCard}>
            <View style={styles.progressCardTop}>
              <Text style={styles.progressCardLabel} numberOfLines={1}>
                Oxirgi joy: {progress.chapterTitle}
              </Text>
              <Text style={styles.progressCardPct}>{progress.percent}%</Text>
            </View>
            <View style={styles.progressBarTrack}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.max(6, progress.percent)}%` },
                ]}
              />
            </View>
          </View>
        )}

        {/* Prominent Aqua CTA Button */}
        <View style={styles.ctaRow}>
          <Pressable
            onPress={() => handleOpenReader()}
            style={({ pressed }) => [
              styles.primaryCta,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
          >
            <Ionicons name="book" size={18} color="#240B11" />
            <Text style={styles.primaryCtaText}>
              {progress && progress.percent > 0
                ? `Davom ettirish (${progress.percent}%)`
                : "O'qishni boshlash"}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => toggleLibraryBookmark(item.id)}
            style={({ pressed }) => [
              styles.secondaryBookmarkBtn,
              isBookmarked && styles.secondaryBookmarkBtnActive,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Xatcho‘pga qo‘shish"
          >
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isBookmarked ? '#85CED1' : '#F6EFE4'}
            />
          </Pressable>
        </View>

        {/* Synopsis Card */}
        <View style={styles.synopsisCard}>
          <Text style={styles.sectionHeading}>Annotatsiya</Text>
          <Text style={styles.synopsisText}>{item.description}</Text>
        </View>

        {/* Chapters / Issues List */}
        <View style={styles.chaptersSection}>
          <View style={styles.chaptersHeaderRow}>
            <View style={styles.chaptersTitleRow}>
              <View style={styles.aquaBar} />
              <Text style={styles.chaptersHeading}>
                {item.category === 'comics' ? 'Sonlar ro‘yxati' : 'Mundarija (Boblar)'}
              </Text>
            </View>
            <Text style={styles.chaptersCount}>
              {chapters.length} ta tayyor • jami {item.totalChapters}
            </Text>
          </View>

          <View style={styles.chaptersList}>
            {chapters.map(ch => {
              const isCurrent = progress?.chapterIndex === ch.index;
              return (
                <Pressable
                  key={ch.id}
                  onPress={() => handleOpenReader(ch.index)}
                  style={({ pressed }) => [
                    styles.chapterRow,
                    isCurrent && styles.chapterRowActive,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                >
                  <View
                    style={[
                      styles.chapterNumBadge,
                      isCurrent && styles.chapterNumBadgeActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chapterNumText,
                        isCurrent && styles.chapterNumTextActive,
                      ]}
                    >
                      {ch.number}
                    </Text>
                  </View>

                  <View style={styles.chapterInfo}>
                    <Text style={styles.chapterTitle} numberOfLines={1}>
                      {ch.title}
                    </Text>
                    <Text style={styles.chapterMeta}>{ch.metaText}</Text>
                  </View>

                  {isCurrent ? (
                    <View style={styles.readingBadge}>
                      <Text style={styles.readingBadgeText}>O‘qilmoqda</Text>
                    </View>
                  ) : (
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#D8D4CC"
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Related Works */}
        {relatedItems.length > 0 && (
          <View style={styles.relatedSection}>
            <View style={styles.chaptersTitleRow}>
              <View style={styles.aquaBar} />
              <Text style={styles.chaptersHeading}>O‘xshash asarlar</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedRail}
            >
              {relatedItems.map(other => (
                <LibraryCoverCard
                  key={other.id}
                  item={other}
                  width={112}
                  progress={readingProgress[other.id]}
                  isBookmarked={libraryBookmarks.includes(other.id)}
                  onPress={handleOpenRelated}
                />
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(26, 31, 38, 0.14)',
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnBookmarked: {
    borderColor: '#FF4D6D',
    backgroundColor: '#541622',
  },
  topBarTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: colors.onHeaderTop,
    marginHorizontal: 10,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    gap: 16,
  },
  heroRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  heroCoverWrap: {
    width: 126,
    height: 189,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#6B1F2E',
    borderWidth: 1.5,
    borderColor: 'rgba(133, 206, 209, 0.45)',
    shadowColor: '#0B0E14',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 7,
  },
  heroRatingPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(36, 11, 17, 0.88)',
  },
  heroRatingText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F6EFE4',
  },
  heroMetaCol: {
    flex: 1,
    gap: 5,
    paddingTop: 2,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.38)',
  },
  categoryChipText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#85CED1',
  },
  titleHeading: {
    fontSize: 21,
    fontWeight: '900',
    color: '#F1EFEA',
    lineHeight: 26,
    textShadowColor: 'rgba(26, 31, 38, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  originalTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D8D4CC',
  },
  authorText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#85CED1',
    marginTop: 2,
  },
  artistText: {
    fontSize: 12,
    color: '#D8D4CC',
  },
  metaPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  metaMiniPill: {
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
    backgroundColor: 'rgba(107, 31, 46, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.18)',
  },
  metaMiniText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F6EFE4',
  },
  metaAudioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderColor: 'rgba(133, 206, 209, 0.45)',
  },
  metaAudioText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#85CED1',
  },
  genresRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genreTag: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.2)',
  },
  genreTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F6EFE4',
  },
  progressCard: {
    backgroundColor: '#6B1F2E',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    gap: 8,
  },
  progressCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  progressCardLabel: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: '#F6EFE4',
  },
  progressCardPct: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#85CED1',
  },
  progressBarTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: '#541622',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#85CED1',
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryCta: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#85CED1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryCtaText: {
    color: '#240B11',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryBookmarkBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBookmarkBtnActive: {
    borderColor: '#85CED1',
    backgroundColor: '#541622',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  synopsisCard: {
    backgroundColor: '#6B1F2E',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.18)',
    gap: 8,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#85CED1',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  synopsisText: {
    fontSize: 13.5,
    lineHeight: 21,
    color: '#F6EFE4',
  },
  chaptersSection: {
    gap: 10,
  },
  chaptersHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chaptersTitleRow: {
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
  chaptersHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F1EFEA',
  },
  chaptersCount: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#D8D4CC',
  },
  chaptersList: {
    gap: 8,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 15,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.16)',
  },
  chapterRowActive: {
    borderColor: '#85CED1',
    backgroundColor: '#541622',
  },
  chapterNumBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#541622',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumBadgeActive: {
    backgroundColor: '#85CED1',
  },
  chapterNumText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F6EFE4',
  },
  chapterNumTextActive: {
    color: '#240B11',
  },
  chapterInfo: {
    flex: 1,
    gap: 2,
  },
  chapterTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#F6EFE4',
  },
  chapterMeta: {
    fontSize: 11.5,
    color: '#D8D4CC',
  },
  readingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(133, 206, 209, 0.18)',
    borderWidth: 1,
    borderColor: '#85CED1',
  },
  readingBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#85CED1',
  },
  relatedSection: {
    gap: 12,
    marginTop: 4,
  },
  relatedRail: {
    gap: 10,
    paddingVertical: 2,
  },
  notFoundWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 14,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F1EFEA',
  },
});
