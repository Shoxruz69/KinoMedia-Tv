import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { tokens } from '../src/theme/tokens';
import { AppGradientBackground } from '../src/ui/AppGradientBackground';
import { useAppStore, DownloadItem } from '../src/store';
import { EmptyState } from '../src/components/EmptyState';

export default function DownloadsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { downloads, removeDownload, updateDownloadProgress } = useAppStore();

  const totalBytes = downloads.reduce((acc, curr) => acc + (curr.sizeBytes || 0), 0);
  const totalMb = Math.round(totalBytes / (1024 * 1024));

  const handlePlayOffline = (item: DownloadItem) => {
    router.push(`/watch/${item.movieId}`);
  };

  const handleTogglePause = (item: DownloadItem) => {
    if (item.status === 'downloading') {
      updateDownloadProgress(item.id, item.progress, 'paused');
    } else if (item.status === 'paused') {
      updateDownloadProgress(item.id, item.progress, 'downloading');
    }
  };

  const handleDelete = (item: DownloadItem) => {
    Alert.alert(
      "O'chirish",
      `"${item.movieTitle}" filmini xotiradan o'chirmoqchimisiz?`,
      [
        { text: 'Bekor qilish', style: 'cancel' },
        {
          text: "O'chirish",
          style: 'destructive',
          onPress: () => removeDownload(item.id),
        },
      ]
    );
  };

  const handleClearAll = () => {
    if (downloads.length === 0) return;
    Alert.alert(
      "Barchasini o'chirish",
      "Barcha yuklab olingan videolarni xotiradan o'chirmoqchimisiz?",
      [
        { text: 'Bekor qilish', style: 'cancel' },
        {
          text: "Hammasini o'chirish",
          style: 'destructive',
          onPress: () => {
            downloads.forEach(d => removeDownload(d.id));
          },
        },
      ]
    );
  };

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          accessibilityLabel="Orqaga"
        >
          <Ionicons name="arrow-back" size={24} color={tokens.colors.onHeaderTop} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Yuklab olinganlar</Text>

        {downloads.length > 0 ? (
          <TouchableOpacity style={styles.clearButton} onPress={handleClearAll}>
            <Ionicons name="trash-outline" size={20} color={tokens.colors.danger} />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconButton} />
        )}
      </View>

      {/* Storage Information Card */}
      <View style={styles.storageCard}>
        <View style={styles.storageRow}>
          <Ionicons name="phone-portrait-outline" size={20} color={tokens.colors.gold} />
          <Text style={styles.storageLabel}>Band joy:</Text>
          <Text style={styles.storageValue}>
            {totalMb > 1024 ? `${(totalMb / 1024).toFixed(1)} GB` : `${totalMb} MB`}
          </Text>
        </View>

        <View style={styles.storageBarBg}>
          <View
            style={[
              styles.storageBarFill,
              { width: `${Math.min(100, Math.max(5, (totalMb / 4000) * 100))}%` },
            ]}
          />
        </View>
        <Text style={styles.storageSub}>
          Oflayn rejimda internetsiz tomosha qilish mumkin
        </Text>
      </View>

      {/* Downloads List or Empty State */}
      {downloads.length === 0 ? (
        <View style={styles.emptyContainer}>
          <EmptyState
            title="Hali yuklab olingan filmlar yo‘q"
            subtitle="Istalgan filmni oflayn ko‘rish uchun saqlab oling va yo‘lda internetsiz tomosha qiling"
            actionTitle="Katalogni ko‘rish"
            onAction={() => router.push('/(tabs)')}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {downloads.map(item => (
            <View key={item.id} style={styles.downloadCard}>
              <Image
                source={{ uri: item.posterBg }}
                style={styles.cardPoster}
                contentFit="cover"
              />

              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.movieTitle}
                </Text>
                <Text style={styles.cardSize}>
                  {item.formattedSize || `${Math.round(item.sizeBytes / (1024 * 1024))} MB`}
                </Text>

                {item.status !== 'completed' && (
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBarBg}>
                      <View
                        style={[styles.progressBarFill, { width: `${item.progress}%` }]}
                      />
                    </View>
                    <Text style={styles.progressText}>
                      {item.status === 'paused' ? 'To‘xtatilgan' : `${item.progress}%`}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.cardActions}>
                {item.status === 'completed' ? (
                  <TouchableOpacity
                    style={styles.playButton}
                    onPress={() => handlePlayOffline(item)}
                    accessibilityLabel="Tomosha qilish"
                  >
                    <Ionicons name="play" size={20} color={tokens.colors.background} />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.pauseButton}
                    onPress={() => handleTogglePause(item)}
                  >
                    <Ionicons
                      name={item.status === 'paused' ? 'play' : 'pause'}
                      size={18}
                      color={tokens.colors.gold}
                    />
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(item)}
                  accessibilityLabel="O‘chirish"
                >
                  <Ionicons name="trash-outline" size={18} color={tokens.colors.onCardSecondary} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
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
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
  },
  iconButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: tokens.colors.onHeaderTop,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
  },
  clearButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storageCard: {
    backgroundColor: tokens.colors.surface,
    marginHorizontal: tokens.spacing.md,
    marginVertical: tokens.spacing.xs,
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  storageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    marginBottom: tokens.spacing.xs,
  },
  storageLabel: {
    color: tokens.colors.onCardSecondary,
    fontSize: tokens.fontSizes.sm,
  },
  storageValue: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
  },
  storageBarBg: {
    height: 6,
    backgroundColor: 'rgba(246, 239, 228, 0.22)',
    borderRadius: 3,
    overflow: 'hidden',
    marginVertical: 4,
  },
  storageBarFill: {
    height: '100%',
    backgroundColor: tokens.colors.gold,
    borderRadius: 3,
  },
  storageSub: {
    color: tokens.colors.onCardSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing.lg,
  },
  listContent: {
    padding: tokens.spacing.md,
    gap: tokens.spacing.sm,
  },
  downloadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.lg,
    padding: tokens.spacing.sm,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    gap: tokens.spacing.sm,
  },
  cardPoster: {
    width: 60,
    height: 84,
    borderRadius: tokens.radii.sm,
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitle: {
    color: tokens.colors.onCard,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
    marginBottom: 2,
  },
  cardSize: {
    color: tokens.colors.onCardSecondary,
    fontSize: tokens.fontSizes.xs,
  },
  progressContainer: {
    marginTop: tokens.spacing.xs,
    gap: 2,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: tokens.colors.background,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: tokens.colors.gold,
  },
  progressText: {
    color: tokens.colors.gold,
    fontSize: 9,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: tokens.colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pauseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 194, 26, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
