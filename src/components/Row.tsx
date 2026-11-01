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
import { colors, spacing, typography } from '../theme/tokens';

export interface RowProps {
  title: string;
  movies: Movie[];
  onMoviePress: (movie: Movie) => void;
  onSeeAllPress?: () => void;
  seeAllText?: string;
  progressMap?: Record<string, number>; // movieId -> progress 0..1
}

export function Row({
  title,
  movies,
  onMoviePress,
  onSeeAllPress,
  seeAllText = 'Hammasi',
  progressMap,
}: RowProps) {
  if (!movies || movies.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {onSeeAllPress ? (
          <Pressable
            onPress={onSeeAllPress}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`${title}, ${seeAllText}`}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.seeAll}>{seeAllText}</Text>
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
            progressPercent={progressMap ? progressMap[movie.id] : undefined}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.fontWeights.bold,
  },
  seeAll: {
    color: colors.gold,
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.semibold,
  },
  scrollList: {
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
});

