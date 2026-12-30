import React, { useCallback, useMemo } from 'react';
import { Text, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { BookReaderView } from '../../src/ui/BookReaderView';
import { PanelReaderView } from '../../src/ui/PanelReaderView';
import { getLibraryItemById } from '../../src/data/libraryCatalog';
import { useAppStore } from '../../src/store';
import { safeBack } from '../../src/utils/safeNavigation';

export default function ReadScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string; chapter?: string }>();

  const item = useMemo(() => getLibraryItemById(params.id), [params.id]);

  const initialChapterIndex = useMemo(() => {
    if (params.chapter !== undefined) {
      const parsed = parseInt(params.chapter, 10);
      if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
    }
    const savedProgress = params.id
      ? useAppStore.getState().readingProgress[params.id]
      : undefined;
    return savedProgress?.chapterIndex ?? 0;
  }, [params.chapter, params.id]);

  const handleBack = useCallback(() => {
    safeBack(router);
  }, [router]);

  if (!item) {
    return (
      <AppGradientBackground style={[styles.fallbackRoot, { paddingTop: insets.top }]}>
        <Ionicons name="book-outline" size={48} color="#85CED1" />
        <Text style={styles.fallbackTitle}>Asar topilmadi</Text>
        <Pressable
          onPress={handleBack}
          style={styles.fallbackBtn}
          accessibilityRole="button"
        >
          <Text style={styles.fallbackBtnText}>Ortga qaytish</Text>
        </Pressable>
      </AppGradientBackground>
    );
  }

  if (item.category === 'books') {
    return (
      <BookReaderView
        item={item}
        initialChapterIndex={initialChapterIndex}
        onBack={handleBack}
      />
    );
  }

  return (
    <PanelReaderView
      item={item}
      initialChapterIndex={initialChapterIndex}
      onBack={handleBack}
    />
  );
}

const styles = StyleSheet.create({
  fallbackRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 14,
  },
  fallbackTitle: {
    color: '#F1EFEA',
    fontSize: 18,
    fontWeight: '800',
  },
  fallbackBtn: {
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: '#85CED1',
  },
  fallbackBtnText: {
    color: '#240B11',
    fontSize: 14,
    fontWeight: '800',
  },
});
