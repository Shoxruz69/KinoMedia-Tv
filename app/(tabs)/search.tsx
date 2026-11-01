import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FlashList } from '@shopify/flash-list';
import { MovieCard } from '../../src/components/MovieCard';
import { Chip } from '../../src/components/Chip';
import { Button } from '../../src/components/Button';
import { EmptyState } from '../../src/components/EmptyState';
import { apiClient } from '../../src/api/client';
import { SearchResponseSchema } from '../../src/api/schemas';
import { Movie, Genre } from '../../src/types';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

const GENRE_OPTIONS: Array<{ key: Genre; label: string }> = [
  { key: 'comedy', label: 'Kulgi' },
  { key: 'action', label: 'Jangari' },
  { key: 'drama', label: 'Drama' },
  { key: 'romance', label: 'Romantik' },
  { key: 'horror', label: 'Qo‘rqinch' },
  { key: 'animation', label: 'Multfilm' },
];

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
    'Super kelinchak',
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
          <Text style={styles.searchIcon}>🔍</Text>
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
              <Text style={styles.clearIcon}>✕</Text>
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
          <Text style={styles.filterIcon}>⚙️</Text>
          {activeFiltersCount > 0 ? (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {/* Recent Searches (when query is empty) */}
      {!query && recentSearches.length > 0 ? (
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>{t('search.recentSearches', 'So‘nggi qidiruvlar')}</Text>
            <Pressable onPress={handleClearHistory}>
              <Text style={styles.clearHistoryText}>{t('search.clearHistory', 'Tozalash')}</Text>
            </Pressable>
          </View>
          <View style={styles.recentChips}>
            {recentSearches.map(term => (
              <Chip
                key={term}
                label={term}
                onPress={() => setQuery(term)}
                style={styles.recentChip}
              />
            ))}
          </View>
        </View>
      ) : null}

      {/* Search Results Grid with FlashList */}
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
                  label={`★ ${r}+`}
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
    marginBottom: spacing.xs,
    gap: spacing.xs,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    height: 48,
  },
  searchIcon: {
    fontSize: 16,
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
  clearIcon: {
    color: colors.textMuted,
    fontSize: 14,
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
    borderColor: colors.gold,
  },
  filterIcon: {
    fontSize: 18,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.gold,
    width: 18,
    height: 18,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: colors.textDark,
    fontSize: 10,
    fontWeight: typography.fontWeights.bold,
  },
  recentSection: {
    paddingHorizontal: spacing.md,
    marginVertical: spacing.sm,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  recentTitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  clearHistoryText: {
    color: colors.gold,
    fontSize: typography.sizes.caption,
  },
  recentChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  recentChip: {
    marginBottom: spacing.xxs,
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
  gridItem: {
    flex: 1,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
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
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
    marginBottom: spacing.md,
  },
  filterSectionTitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.sub,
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
