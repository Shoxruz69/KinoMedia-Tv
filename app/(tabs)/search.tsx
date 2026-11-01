import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  Modal,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { MovieCard } from '../../src/components/MovieCard';
import { Chip } from '../../src/components/Chip';
import { Button } from '../../src/components/Button';
import { EmptyState } from '../../src/components/EmptyState';
import { apiClient } from '../../src/api/client';
import { SearchResponseSchema } from '../../src/api/schemas';
import { Movie, Genre } from '../../src/types';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

const GENRE_OPTIONS: Array<{ key: Genre; label: string; count: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: 'action', label: 'Jangari', count: '240+ film', icon: 'flash-outline' },
  { key: 'comedy', label: 'Kulgi', count: '180+ film', icon: 'happy-outline' },
  { key: 'horror', label: 'Triller & Qo‘rqinch', count: '145+ film', icon: 'skull-outline' },
  { key: 'animation', label: 'Animatsiya', count: '95+ film', icon: 'color-palette-outline' },
  { key: 'drama', label: 'Drama', count: '210+ film', icon: 'film-outline' },
  { key: 'romance', label: 'Romantika', count: '110+ film', icon: 'heart-outline' },
];

const POPULAR_TAGS = ['#1 Kristofer Nolan', '#2 Marvel Olami', '#3 Koreys Dramalari', '#4 O‘zbek Kinosi'];

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [minRating, setMinRating] = useState<number | undefined>(undefined);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Abdullajon',
    'Shaytanat',
    'Dune',
  ]);

  // Debounce search input (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query.trim());
      if (query.trim() && !recentSearches.includes(query.trim())) {
        setRecentSearches(prev => [query.trim(), ...prev.slice(0, 4)]);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  // Query search endpoint
  const { data, isLoading } = useQuery({
    queryKey: ['search', debouncedQuery, selectedGenre, minRating],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedQuery) params.append('q', debouncedQuery);
      if (selectedGenre) params.append('genre', selectedGenre);
      if (minRating) params.append('minRating', minRating.toString());
      return apiClient(`/search?${params.toString()}`, SearchResponseSchema);
    },
  });

  const handleMoviePress = (movie: Movie) => {
    router.push({
      pathname: '/movie/[id]',
      params: { id: movie.id },
    });
  };

  const handleClearHistory = () => {
    setRecentSearches([]);
  };

  const activeFiltersCount = (selectedGenre ? 1 : 0) + (minRating ? 1 : 0);

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.xs }]}>
      {/* Search Input Bar */}
      <View style={styles.searchBar}>
        <View style={styles.inputContainer}>
          <Ionicons name="search" size={18} color={colors.gold} style={styles.searchIcon} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('search.placeholder', 'Kino, serial yoki aktyor qidiring...')}
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={() => setShowFilterModal(true)}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('search.filters', 'Filtrlar')}
          style={[styles.filterBtn, activeFiltersCount > 0 && styles.filterBtnActive]}
        >
          <Ionicons
            name="options-outline"
            size={20}
            color={activeFiltersCount > 0 ? '#110307' : colors.cream}
          />
          {activeFiltersCount > 0 ? (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {/* Discovery View when Query is Empty */}
      {!query && !selectedGenre && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.discoveryScroll}>
          {/* Quick Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickChipsRow}
          >
            {['Barchasi', 'O‘zbekcha Dublyaj', '4K Ultra HD', '2024 Premyeralar'].map((tag, idx) => (
              <View
                key={tag}
                style={[styles.quickChip, idx === 0 && styles.quickChipActive]}
              >
                <Text
                  style={[
                    styles.quickChipText,
                    idx === 0 && styles.quickChipTextActive,
                  ]}
                >
                  {tag}
                </Text>
              </View>
            ))}
          </ScrollView>

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <View style={styles.recentSection}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>{t('search.recentSearches', 'So‘nggi qidiruvlar')}</Text>
                <Pressable onPress={handleClearHistory}>
                  <Text style={styles.clearHistoryText}>{t('search.clearHistory', 'Tozalash')}</Text>
                </Pressable>
              </View>
              <View style={styles.tagWrap}>
                {recentSearches.map(term => (
                  <Pressable
                    key={term}
                    onPress={() => setQuery(term)}
                    style={styles.recentTag}
                  >
                    <Ionicons name="time-outline" size={13} color={colors.textMuted} style={{ marginRight: 4 }} />
                    <Text style={styles.recentTagText}>{term}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Popular Searches */}
          <View style={styles.recentSection}>
            <Text style={styles.sectionEyebrow}>OMMABOP QIDIRUVLAR</Text>
            <View style={styles.tagWrap}>
              {POPULAR_TAGS.map(tag => (
                <Pressable
                  key={tag}
                  onPress={() => setQuery(tag.replace(/#\d+\s*/, ''))}
                  style={styles.popularTag}
                >
                  <Text style={styles.popularTagText}>{tag}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Genre Discovery Cards (Screen 2 Spec) */}
          <View style={styles.genresSection}>
            <Text style={styles.sectionTitle}>Janrlar bo‘yicha kashf qilish</Text>
            <View style={styles.genreGrid}>
              {GENRE_OPTIONS.map(g => (
                <Pressable
                  key={g.key}
                  onPress={() => setSelectedGenre(g.key)}
                  style={styles.genreCard}
                >
                  <View style={styles.genreCardTop}>
                    <Text style={styles.genreCardTitle}>{g.label}</Text>
                    <Ionicons name={g.icon} size={18} color={colors.gold} />
                  </View>
                  <Text style={styles.genreCardCount}>{g.count}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      )}

      {/* Search Results Grid with FlashList */}
      {(query || selectedGenre) && (
        <View style={styles.resultsContainer}>
          {isLoading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color={colors.gold} />
            </View>
          ) : data?.results && data.results.length === 0 ? (
            <EmptyState
              title={t('search.emptyTitle', 'Hech narsa topilmadi')}
              subtitle={t('search.emptySubtitle', 'Boshqa so‘z bilan qidirib ko‘ring yoki filtrlarni tozalang')}
              actionTitle={t('search.clearHistory', 'Filtrlarni tozalash')}
              onAction={() => {
                setQuery('');
                setSelectedGenre('');
                setMinRating(undefined);
              }}
            />
          ) : (
            <FlashList
              data={data?.results || []}
              keyExtractor={item => item.id}
              numColumns={2}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => (
                <View style={styles.gridItem}>
                  <MovieCard
                    movie={item}
                    onPress={handleMoviePress}
                    width={160}
                    height={240}
                  />
                </View>
              )}
            />
          )}
        </View>
      )}

      {/* Filters Modal Sheet */}
      <Modal visible={showFilterModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('search.filters', 'Filtrlar')}</Text>

            {/* Genre section */}
            <Text style={styles.filterSectionTitle}>{t('search.genre', 'Janr')}</Text>
            <View style={styles.chipsRow}>
              {GENRE_OPTIONS.map(g => (
                <Chip
                  key={g.key}
                  label={g.label}
                  selected={selectedGenre === g.key}
                  onPress={() => setSelectedGenre(prev => (prev === g.key ? '' : g.key))}
                  style={styles.modalChip}
                />
              ))}
            </View>

            {/* Min Rating section */}
            <Text style={styles.filterSectionTitle}>{t('search.minRating', 'Minimal reyting')}</Text>
            <View style={styles.chipsRow}>
              {[8.0, 8.5, 9.0].map(r => (
                <Chip
                  key={r}
                  label={`Reyting: ${r}+`}
                  selected={minRating === r}
                  onPress={() => setMinRating(prev => (prev === r ? undefined : r))}
                  style={styles.modalChip}
                />
              ))}
            </View>

            <View style={styles.modalActions}>
              <Button
                title="Tozalash"
                variant="secondary"
                onPress={() => {
                  setSelectedGenre('');
                  setMinRating(undefined);
                  setShowFilterModal(false);
                }}
                style={styles.modalActionBtn}
              />
              <Button
                title={t('common.done', 'Tayyor')}
                variant="primary"
                onPress={() => setShowFilterModal(false)}
                style={styles.modalActionBtn}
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
    backgroundColor: colors.bg,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingHorizontal: spacing.sm,
    height: 48,
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: typography.sizes.body,
  },
  clearBtn: {
    padding: spacing.xxs,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.control,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterBtnActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.bordo,
    borderRadius: radii.full,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.gold,
  },
  filterBadgeText: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '700',
  },
  discoveryScroll: {
    paddingBottom: spacing.xl,
  },
  quickChipsRow: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: 8,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(74, 26, 42, 0.6)',
  },
  quickChipActive: {
    backgroundColor: colors.gold,
    borderColor: 'transparent',
  },
  quickChipText: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  quickChipTextActive: {
    color: '#120308',
    fontWeight: '700',
  },
  recentSection: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  sectionEyebrow: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: spacing.xs,
  },
  clearHistoryText: {
    color: colors.gold,
    fontSize: typography.sizes.caption,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  recentTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recentTagText: {
    color: colors.text,
    fontSize: 12,
  },
  popularTag: {
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  popularTagText: {
    color: colors.cream,
    fontSize: 11,
    fontWeight: '600',
  },
  genresSection: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  genreCard: {
    width: '48.5%',
    backgroundColor: '#2A0F19',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
  },
  genreCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  genreCardTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  genreCardCount: {
    color: colors.textMuted,
    fontSize: 10,
  },
  resultsContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xl,
  },
  gridItem: {
    padding: spacing.xs,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    color: colors.text,
    fontSize: typography.sizes.h2,
    fontWeight: typography.fontWeights.bold,
    marginBottom: spacing.md,
  },
  filterSectionTitle: {
    color: colors.gold,
    fontSize: typography.sizes.body,
    fontWeight: typography.fontWeights.semibold,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  modalChip: {
    marginRight: spacing.xxs,
    marginBottom: spacing.xxs,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  modalActionBtn: {
    flex: 1,
  },
});
