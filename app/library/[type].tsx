import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  Platform,
  BackHandler,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { LibraryCoverCard } from '../../src/ui/LibraryCoverCard';
import {
  normalizeLibraryCategory,
  getPortalMeta,
  getGenresForCategory,
  filterLibraryItems,
} from '../../src/data/libraryCatalog';
import { LibraryItem } from '../../src/types/library';
import { useAppStore } from '../../src/store';
import { canNavigate, safeBack } from '../../src/utils/safeNavigation';
import { colors } from '../../src/theme/tokens';

export default function LibraryHubScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const params = useLocalSearchParams<{ type: string }>();

  const category = normalizeLibraryCategory(params.type);
  const meta = getPortalMeta(category);

  const readingProgress = useAppStore(s => s.readingProgress);
  const libraryBookmarks = useAppStore(s => s.libraryBookmarks);

  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Barchasi');
  const [savedOnly, setSavedOnly] = useState(false);

  const genres = useMemo(() => getGenresForCategory(category), [category]);

  const bookmarkSet = useMemo(
    () => new Set(libraryBookmarks),
    [libraryBookmarks]
  );

  const savedInCategoryCount = useMemo(() => {
    const allInCategory = filterLibraryItems(category, '', 'Barchasi');
    return allInCategory.filter(item => bookmarkSet.has(item.id)).length;
  }, [category, bookmarkSet]);

  const filteredItems = useMemo(() => {
    const base = filterLibraryItems(category, query, selectedGenre);
    if (!savedOnly) return base;
    return base.filter(item => bookmarkSet.has(item.id));
  }, [category, query, selectedGenre, savedOnly, bookmarkSet]);

  const handleBackPress = useCallback(() => {
    if (savedOnly) {
      setSavedOnly(false);
      return true;
    }
    safeBack(router);
    return true;
  }, [savedOnly, router]);

  // Android hardware Back button exits Saved filter first before popping route
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (savedOnly) {
        setSavedOnly(false);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [savedOnly]);

  const horizontalPad = 14;
  const columnGap = 9;
  const numColumns = screenWidth >= 768 ? 4 : 3;
  const cardWidth = Math.floor(
    (screenWidth - horizontalPad * 2 - columnGap * (numColumns - 1)) / numColumns
  );

  const handleOpenDetail = useCallback(
    (item: LibraryItem) => {
      if (!canNavigate(`library-detail:${item.id}`)) return;
      router.push({
        pathname: '/library/detail/[id]',
        params: { id: item.id },
      });
    },
    [router]
  );

  const renderItem = useCallback(
    ({ item }: { item: LibraryItem }) => (
      <LibraryCoverCard
        item={item}
        width={cardWidth}
        progress={readingProgress[item.id]}
        isBookmarked={bookmarkSet.has(item.id)}
        onPress={handleOpenDetail}
      />
    ),
    [cardWidth, readingProgress, bookmarkSet, handleOpenDetail]
  );

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      {/* Top Header over #D8D4CC */}
      <View style={styles.header}>
        <Pressable
          onPress={handleBackPress}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel={savedOnly ? 'Saqlanganlardan chiqish' : 'Orqaga'}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={20} color="#F6EFE4" />
        </Pressable>

        <View style={styles.headerCenter}>
          <View style={styles.headerTitleRow}>
            <Ionicons
              name={savedOnly ? 'bookmark' : meta.icon}
              size={18}
              color="#6B1F2E"
            />
            <Text style={styles.headerTitle} numberOfLines={1}>
              {savedOnly ? `${meta.title} • Saqlangan` : meta.title}
            </Text>
          </View>
          <Text style={styles.headerSubtitle}>
            {savedOnly
              ? `${filteredItems.length} ta saqlangan asar`
              : `${filteredItems.length} ta asar • ${meta.subtitle}`}
          </Text>
        </View>

        <Pressable
          onPress={() => setSavedOnly(v => !v)}
          style={[
            styles.bookmarkToggleBtn,
            savedOnly && styles.bookmarkToggleBtnActive,
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected: savedOnly }}
          accessibilityLabel="Faqat saqlanganlar"
        >
          <Ionicons
            name={savedOnly ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={savedOnly ? '#240B11' : '#85CED1'}
          />
        </Pressable>
      </View>

      {/* Instant Search Bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#85CED1" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={meta.searchPlaceholder}
            placeholderTextColor="rgba(216, 212, 204, 0.72)"
            style={styles.searchInput}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Qidiruvni tozalash"
            >
              <Ionicons name="close-circle" size={18} color="#D8D4CC" />
            </Pressable>
          )}
        </View>
      </View>

      {/* Horizontal Genre Filter Chips (+ Compact Active Saved Pill) */}
      <View style={styles.chipsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRail}
        >
          {savedOnly && (
            <Pressable
              onPress={() => setSavedOnly(false)}
              style={styles.savedActiveChip}
              accessibilityRole="button"
              accessibilityLabel="Saqlanganlar filtrini yopish"
            >
              <Ionicons name="bookmark" size={12} color="#240B11" />
              <Text style={styles.savedActiveChipText}>
                Saqlanganlar ({savedInCategoryCount})
              </Text>
              <Ionicons name="close" size={13} color="#240B11" />
            </Pressable>
          )}
          {genres.map(genre => {
            const active = selectedGenre === genre;
            return (
              <Pressable
                key={genre}
                onPress={() => setSelectedGenre(genre)}
                style={[styles.genreChip, active && styles.genreChipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text
                  style={[
                    styles.genreChipText,
                    active && styles.genreChipTextActive,
                  ]}
                >
                  {genre}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Virtualized 60 FPS Cover Grid */}
      <FlatList
        key={`library-grid-${category}-${numColumns}`}
        data={filteredItems}
        keyExtractor={item => item.id}
        numColumns={numColumns}
        renderItem={renderItem}
        initialNumToRender={12}
        maxToRenderPerBatch={9}
        windowSize={5}
        removeClippedSubviews={Platform.OS === 'android'}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        columnWrapperStyle={{ gap: columnGap, marginBottom: 10 }}
        contentContainerStyle={{
          paddingHorizontal: horizontalPad,
          paddingTop: 10,
          paddingBottom: insets.bottom + 36,
        }}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name={meta.icon} size={32} color="#85CED1" />
            </View>
            <Text style={styles.emptyTitle}>Hech narsa topilmadi</Text>
            <Text style={styles.emptySub}>
              Qidiruv so‘zini o‘zgartiring yoki janr filtrini tozalang.
            </Text>
            <Pressable
              onPress={() => {
                setQuery('');
                setSelectedGenre('Barchasi');
                setSavedOnly(false);
              }}
              style={styles.resetBtn}
              accessibilityRole="button"
            >
              <Text style={styles.resetBtnText}>
                {savedOnly ? 'Barchasini ko‘rish' : 'Filtrlarni tozalash'}
              </Text>
            </Pressable>
          </View>
        }
      />
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(26, 31, 38, 0.14)',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.onHeaderTop,
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.onHeaderTopSecondary,
    marginTop: 2,
  },
  bookmarkToggleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookmarkToggleBtnActive: {
    backgroundColor: '#85CED1',
    borderColor: '#85CED1',
  },
  searchWrap: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  searchBar: {
    height: 46,
    borderRadius: 15,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.34)',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#F6EFE4',
    fontSize: 13.5,
    height: '100%',
  },
  chipsWrap: {
    marginTop: 10,
    marginBottom: 4,
  },
  chipsRail: {
    paddingHorizontal: 14,
    gap: 8,
    paddingVertical: 2,
  },
  genreChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.22)',
  },
  genreChipActive: {
    backgroundColor: '#85CED1',
    borderColor: '#85CED1',
  },
  genreChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F6EFE4',
  },
  genreChipTextActive: {
    color: '#240B11',
    fontWeight: '800',
  },
  savedActiveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#85CED1',
    borderWidth: 1,
    borderColor: '#85CED1',
  },
  savedActiveChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#240B11',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 72,
    paddingHorizontal: 28,
    gap: 8,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.38)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F1EFEA',
  },
  emptySub: {
    fontSize: 13,
    color: '#D8D4CC',
    textAlign: 'center',
    lineHeight: 18,
  },
  resetBtn: {
    marginTop: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#85CED1',
  },
  resetBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#240B11',
  },
});
