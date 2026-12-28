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
        <View style={[styles.genreModalContainer, { paddingTop: topInset }]}>
          <View style={styles.genreModalHeader}>
            <Pressable
              onPress={onCloseGenreModal}
              style={styles.backBtn}
              accessibilityRole="button"
              accessibilityLabel="Yopish"
            >
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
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
                <Ionicons name="film-outline" size={44} color="#8492A6" />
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
        </View>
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
                <Ionicons name="close" size={20} color="#FFFFFF" />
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
                        isSelected && { color: '#1AD2F3' },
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
                    <Ionicons name="checkmark-circle" size={22} color="#1AD2F3" />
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
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  genreModalContainer: {
    flex: 1,
    backgroundColor: '#080C12',
  },
  genreModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  genreModalTitleCol: {
    alignItems: 'center',
    flex: 1,
  },
  genreModalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  genreModalSubtitle: {
    fontSize: 12,
    color: '#8492A6',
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
    color: '#8492A6',
  },
  seasonsModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 7, 11, 0.80)',
    justifyContent: 'flex-end',
  },
  seasonsModalSheet: {
    backgroundColor: '#111822',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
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
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  seasonOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  seasonOptionRowActive: {
    borderColor: '#1AD2F3',
    backgroundColor: '#10202C',
  },
  seasonOptionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  seasonOptionSub: {
    color: '#8492A6',
    fontSize: 12,
    marginTop: 2,
  },
});
