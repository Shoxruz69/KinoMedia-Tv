import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { Movie } from '../types';
import { MovieCard } from './MovieCard';
import { colors, spacing } from '../theme/tokens';
import { canNavigate } from '../utils/safeNavigation';

export interface RowProps {
  title: string;
  movies: Movie[];
  onMoviePress: (movie: Movie) => void;
  onSeeAllPress?: () => void;
  seeAllText?: string;
  progressMap?: Record<string, number>; // movieId -> progress 0..1
  titleColor?: string;
  seeAllColor?: string;
}

export const Row = React.memo(function Row({
  title,
  movies,
  onMoviePress,
  onSeeAllPress,
  seeAllText = 'Hammasi',
  progressMap,
  titleColor,
  seeAllColor,
}: RowProps) {
  if (!movies || movies.length === 0) return null;

  const handleSeeAll = () => {
    if (!onSeeAllPress) return;
    if (!canNavigate(`see_all:${title}`, 500)) return;
    onSeeAllPress();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, titleColor ? { color: titleColor } : null]}>{title}</Text>
        {onSeeAllPress ? (
          <Pressable
            onPress={handleSeeAll}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`${title}, ${seeAllText}`}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[styles.seeAll, seeAllColor ? { color: seeAllColor } : null]}>
              {seeAllText}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollList}
      >
        {movies.map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onPress={onMoviePress}
            style={{ marginRight: 10 }}
            progressPercent={progressMap ? progressMap[movie.id] : undefined}
          />
        ))}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: 10,
  },
  title: {
    color: colors.onCanvas,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  seeAll: {
    color: colors.onCanvasSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  scrollList: {
    paddingLeft: spacing.md,
    paddingRight: 4,
    paddingVertical: 4,
  },
});

