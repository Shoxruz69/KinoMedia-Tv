import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/tokens';
import {
  AccordionHeroBanner,
  AccordionHeroMovie,
} from './AccordionHeroBanner';

export type AccordionTopTenMovie = AccordionHeroMovie;

export interface AccordionTopTenProps {
  title?: string;
  movies: AccordionTopTenMovie[];
  onSelectMovie: (movieId: string) => void;
  onSeeAllPress?: () => void;
}

/**
 * "TOP-10 hafta" Section featuring the compact 60 FPS UI-thread Accordion showcase
 * - Section Header: bold #FFFFFF title + Electric Cyan "Barchasi >" action
 * - Renders up to 5 movies side-by-side (height 184, 6px gap, borderRadius 18, ~58% active card)
 * - Crisp 1-5 rank badge on every card (readable both collapsed and expanded)
 * - Zero JS re-renders during drag/tap; fast 190ms cubic ease-out; zero autoplay; vertical scroll safe
 */
export const AccordionTopTen = React.memo(function AccordionTopTen({
  title = 'TOP-10 hafta',
  movies,
  onSelectMovie,
  onSeeAllPress,
}: AccordionTopTenProps) {
  if (!movies || movies.length === 0) return null;

  return (
    <View style={styles.sectionWrap}>
      <View style={styles.sectionHeader}>
        <View style={styles.titleRow}>
          <View style={styles.cyanAccentBar} />
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>

        {onSeeAllPress && (
          <Pressable
            onPress={onSeeAllPress}
            style={styles.seeAllLink}
            accessibilityRole="button"
            accessibilityLabel={`${title} barchasi`}
          >
            <Text style={styles.seeAllText}>Barchasi</Text>
            <Ionicons name="chevron-forward" size={14} color={colors.onSlateCanvasSecondary} />
          </Pressable>
        )}
      </View>

      <AccordionHeroBanner
        movies={movies}
        onSelectMovie={onSelectMovie}
        showRankBadges
      />
    </View>
  );
});

export default AccordionTopTen;

const styles = StyleSheet.create({
  sectionWrap: {
    marginVertical: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cyanAccentBar: {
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
  seeAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.onSlateCanvasSecondary,
  },
});
