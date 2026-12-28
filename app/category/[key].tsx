import React, { useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { CategoryMoviesScreen } from '../../src/components/CategoryMoviesScreen';
import { fetchCategoryMovies } from '../../src/api/catalog';
import {
  CatalogMovie,
  getCatalogMovie,
  getMoviesByCategory,
  getCategoryTitle,
} from '../../src/data/kadrCatalog';
import { useAppStore } from '../../src/store';
import { canNavigate, safeBack } from '../../src/utils/safeNavigation';

/**
 * Category / Section Full List Screen Route
 * Strict 3-column movie grid for "Barchasi >" section links.
 */
export default function CategoryScreenRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    key: string;
    title?: string;
    movieId?: string;
  }>();

  const sectionKey = params.key || 'trending';
  const watchProgress = useAppStore(s => s.watchProgress);
  const displayTitle = useMemo(
    () => getCategoryTitle(sectionKey, params.title),
    [sectionKey, params.title]
  );

  const fallbackMovies = useMemo(() => {
    const norm = sectionKey.toLowerCase().trim();
    if (norm === 'continue-watching' || norm === 'davom-ettirish') {
      const localWatched = Object.entries(watchProgress)
        .filter(([, entry]) => entry && entry.positionSeconds > 0 && !entry.isCompleted)
        .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
        .map(([movieId]) => getCatalogMovie(movieId))
        .filter(Boolean) as CatalogMovie[];
      if (localWatched.length > 0) return localWatched;
    }
    return getMoviesByCategory(sectionKey, params.movieId);
  }, [sectionKey, params.movieId, watchProgress]);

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
