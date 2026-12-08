import React from 'react';
import {
  View,
  Text,
  FlatList,
  Platform,
  Pressable,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MovieCard } from './MovieCard';
import { CatalogMovie } from '../data/kadrCatalog';

export type MovieItem =
  | CatalogMovie
  | {
      id: string;
      title: string;
      rating?: number;
      posterBg?: string;
      year?: number;
      tier?: string;
      isFree?: boolean;
      access?: 'free' | 'premium' | 'subscription';
      [key: string]: any;
    };

interface CategoryMoviesScreenProps {
  title: string;
  movies: MovieItem[];
  onBack: () => void;
  onSelectMovie: (movieId: string) => void;
}

export function CategoryMoviesScreen({
  title,
  movies,
  onBack,
  onSelectMovie,
}: CategoryMoviesScreenProps) {
  const { width: screenWidth } = useWindowDimensions();

  // Exact 3-column math so 3 cards span 100% screen width evenly with 8px gaps
  const horizontalPad = 12;
  const gap = 8;
  const cardWidth = Math.floor((screenWidth - horizontalPad * 2 - gap * 2) / 3);
  const cardHeight = Math.round(cardWidth * 1.52);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Orqaga"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.headerSub}>{movies.length} ta film</Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      {/* Strict 3-Column Movie Grid */}
      <FlatList
        key="kinomedia-3-col-grid"
        data={movies}
        keyExtractor={item => item.id}
        numColumns={3}
        initialNumToRender={12}
        maxToRenderPerBatch={9}
        windowSize={5}
        removeClippedSubviews={Platform.OS === 'android'}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={{ gap, marginBottom: 10 }}
        contentContainerStyle={{
          paddingHorizontal: horizontalPad,
          paddingTop: 12,
          paddingBottom: 108,
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="film-outline" size={48} color="#8492A6" />
            <Text style={styles.emptyTitle}>Filmlar topilmadi</Text>
            <Text style={styles.emptySubtitle}>
              Ushbu bo‘limda hozircha filmlar mavjud emas. Tez orada yangi premyerlar qo‘shiladi.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <MovieCard
            movie={item}
            width={cardWidth}
            height={cardHeight}
            style={{ marginRight: 0 }}
            onPress={() => onSelectMovie(item.id)}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080C12',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 12,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  headerSub: {
    color: '#1AD2F3',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8492A6',
    textAlign: 'center',
    lineHeight: 20,
  },
});
