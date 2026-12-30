import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppGradientBackground } from '../../ui/AppGradientBackground';
import { MovieCard } from '../MovieCard';
import { CatalogMovie } from '../../data/kadrCatalog';

interface MovieDetailModalsProps {
  topInset: number;
  bottomInset: number;
  cardWidth3Col: number;
  cardHeight3Col: number;
  selectedGenreModal: string | null;
  genreMovies: CatalogMovie[];
  onCloseGenreModal: () => void;
  onSelectGenreMovie: (movieId: string) => void;
  seasonsModalVisible: boolean;
  activeSeasonNumber: number;
  onCloseSeasonsModal: () => void;
  onSelectSeason: (seasonNum: number) => void;
}

export const MovieDetailModals = React.memo(function MovieDetailModals({
  topInset,
  bottomInset,
  cardWidth3Col,
  cardHeight3Col,
  selectedGenreModal,
  genreMovies,
  onCloseGenreModal,
  onSelectGenreMovie,
  seasonsModalVisible,
  activeSeasonNumber,
  onCloseSeasonsModal,
  onSelectSeason,
}: MovieDetailModalsProps) {
  return (
    <>
      {/* 1. Dedicated Genre Movies 3-Column Grid Modal */}
      <Modal
        visible={selectedGenreModal !== null}
        animationType="slide"
        transparent={false}
        onRequestClose={onCloseGenreModal}
      >
        <AppGradientBackground style={[styles.genreModalContainer, { paddingTop: topInset }]}>
          <View style={styles.genreModalHeader}>
            <Pressable
              onPress={onCloseGenreModal}
              style={styles.backBtn}
              accessibilityRole="button"
              accessibilityLabel="Yopish"
            >
              <Ionicons name="arrow-back" size={20} color="#F6EFE4" />
            </Pressable>

            <View style={styles.genreModalTitleCol}>
              <Text style={styles.genreModalTitle} numberOfLines={1}>
                {selectedGenreModal ? `${selectedGenreModal} filmlari` : 'Filmlar'}
              </Text>
              <Text style={styles.genreModalSubtitle}>
                {`${genreMovies.length} ta film mavjud`}
              </Text>
            </View>

            <View style={{ width: 40 }} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.genreModalScroll,
              { paddingBottom: bottomInset + 32 },
            ]}
          >
            {genreMovies.length === 0 ? (
              <View style={styles.genreModalEmpty}>
                <Ionicons name="film-outline" size={44} color="#D8D4CC" />
                <Text style={styles.genreModalEmptyTitle}>
                  Ushbu janrda filmlar topilmadi
                </Text>
              </View>
            ) : (
              <View style={styles.genreModalGrid}>
                {genreMovies.map(item => (
                  <MovieCard
                    key={item.id}
                    movie={{
                      id: item.id,
                      title: item.title,
                      rating: item.rating,
                      posterBg: item.posterBg,
                      year: item.year,
                      tier: item.tier,
                      isFree: item.isFree,
                    }}
                    width={cardWidth3Col}
                    height={cardHeight3Col}
                    style={{ marginRight: 0 }}
                    onPress={() => onSelectGenreMovie(item.id)}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        </AppGradientBackground>
      </Modal>

      {/* 2. Solid Obsidian Dark Seasons Modal (#111822) */}
      <Modal
        visible={seasonsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={onCloseSeasonsModal}
      >
        <View style={styles.seasonsModalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onCloseSeasonsModal}
          />
          <View
            style={[
              styles.seasonsModalSheet,
              { paddingBottom: Math.max(bottomInset, 16) + 8 },
            ]}
          >
            <View style={styles.seasonsSheetHeader}>
              <Text style={styles.seasonsSheetTitle}>Faslni tanlang</Text>
              <Pressable
                onPress={onCloseSeasonsModal}
                style={styles.backBtn}
                accessibilityRole="button"
                accessibilityLabel="Yopish"
              >
                <Ionicons name="close" size={20} color="#F6EFE4" />
              </Pressable>
            </View>
            {[1, 2].map(seasonNum => {
              const isSelected = activeSeasonNumber === seasonNum;
              return (
                <Pressable
                  key={seasonNum}
                  onPress={() => onSelectSeason(seasonNum)}
                  style={[
                    styles.seasonOptionRow,
                    isSelected && styles.seasonOptionRowActive,
                  ]}
                  accessibilityRole="button"
                >
                  <View>
                    <Text
                      style={[
                        styles.seasonOptionTitle,
                        isSelected && { color: '#85CED1' },
                      ]}
                    >
                      {`${seasonNum}-Fasl`}
                    </Text>
                    <Text style={styles.seasonOptionSub}>
                      {seasonNum === 1
                        ? '4 ta qism • 1080p / 4K HDR'
                        : 'Tez kunda • Premyera'}
                    </Text>
                  </View>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={22} color="#85CED1" />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </>
  );
});

const styles = StyleSheet.create({
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  genreModalContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  genreModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(26, 31, 38, 0.16)',
  },
  genreModalTitleCol: {
    alignItems: 'center',
    flex: 1,
  },
  genreModalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1A1F26',
  },
  genreModalSubtitle: {
    fontSize: 12,
    color: '#2B323C',
    marginTop: 2,
  },
  genreModalScroll: {
    paddingHorizontal: 12,
    paddingTop: 14,
  },
  genreModalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genreModalEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 12,
  },
  genreModalEmptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#D8D4CC',
  },
  seasonsModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(36, 11, 17, 0.72)',
    justifyContent: 'flex-end',
  },
  seasonsModalSheet: {
    backgroundColor: '#6B1F2E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.32)',
    paddingHorizontal: 18,
    paddingTop: 16,
    gap: 10,
  },
  seasonsSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  seasonsSheetTitle: {
    color: '#F6EFE4',
    fontSize: 18,
    fontWeight: '800',
  },
  seasonOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(230, 220, 203, 0.16)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  seasonOptionRowActive: {
    borderColor: '#85CED1',
    backgroundColor: '#541622',
  },
  seasonOptionTitle: {
    color: '#F6EFE4',
    fontSize: 15,
    fontWeight: '700',
  },
  seasonOptionSub: {
    color: '#E6DCCB',
    fontSize: 12,
    marginTop: 2,
  },
});
