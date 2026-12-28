import React, { useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { CategoryMoviesScreen } from '../../src/components/CategoryMoviesScreen';
import { fetchCategoryMovies } from '../../src/api/catalog';
import { getMoviesByCategory, getCategoryTitle } from '../../src/data/kadrCatalog';
import { canNavigate, safeBack } from '../../src/utils/safeNavigation';

/**
 * Category / Section Full List Screen Route (Matching Yangi TV in video_2.mp4)
 * Strict 3-column movie grid for "Barchasi >" section links.
 * Solid Obsidian Dark (#080C12) theme (Zero Liquid Glass).
 */
export default function CategoryScreenRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    key: string;
    title?: string;
    movieId?: string;
  }>();

  const sectionKey = params.key || 'trending';
  const displayTitle = useMemo(
    () => getCategoryTitle(sectionKey, params.title),
    [sectionKey, params.title]
  );

  const fallbackMovies = useMemo(
    () => getMoviesByCategory(sectionKey, params.movieId),
    [sectionKey, params.movieId]
  );

  const { data: movies = fallbackMovies } = useQuery({
    queryKey: ['category', sectionKey, params.movieId],
    queryFn: () => fetchCategoryMovies(sectionKey, params.movieId),
    initialData: fallbackMovies,
  });

  const handleMoviePress = (movieId: string) => {
    if (!canNavigate(`movie:${movieId}`)) return;
    router.push({
      pathname: '/movie/[id]',
      params: { id: movieId },
    });
  };

  const handleSafeBack = () => {
    safeBack(router);
  };

  return (
    <CategoryMoviesScreen
      title={displayTitle}
      movies={movies}
      onBack={handleSafeBack}
      onSelectMovie={handleMoviePress}
    />
  );
}
