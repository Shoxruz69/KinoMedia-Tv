import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Clipboard from 'expo-clipboard';
import { tokens } from '../../src/theme/tokens';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { client } from '../../src/api/client';
import { useAppStore } from '../../src/store';
import { TallyResult } from '../../src/features/night/tally';
import { Movie } from '../../src/api/schemas';
import { Button } from '../../src/components/Button';
import { ErrorState } from '../../src/components/ErrorState';

interface ProposalItem {
  movieId: string;
  proposedByUserId: string;
  movie?: Movie;
}

interface NightData {
  code: string;
  hostId: string;
  proposals: ProposalItem[];
  votes: Record<string, string>;
  deadlineTs: number;
  status: 'voting' | 'finished';
  winnerMovieId?: string;
}

export default function MovieNightScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAppStore();

  const [night, setNight] = useState<NightData | null>(null);
  const [tally, setTally] = useState<TallyResult | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(60);
  const [isLoading, setIsLoading] = useState(true);
  const [isVoting, setIsVoting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Propose modal state
  const [proposeModalVisible, setProposeModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const userId = user?.id || 'demo_user';
  const myVotedMovieId = night?.votes[userId];

  // Fetch night details
  const fetchNight = async () => {
    if (!code) return;
    try {
      const res: any = await client.get(`/nights/${code}`);
      if (res.night) {
        setNight(res.night);
        setTally(res.tally);

        const left = Math.max(0, Math.ceil((res.night.deadlineTs - Date.now()) / 1000));
        setSecondsRemaining(left);
      }
    } catch (err: any) {
      setError(err?.message || 'Xonani yuklashda xatolik');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNight();
    // Poll every 2 seconds during voting
    const pollInterval = setInterval(() => {
      fetchNight();
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [code]);

  // Local second countdown ticker
  useEffect(() => {
    if (secondsRemaining <= 0 || night?.status === 'finished') return;

    const timer = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          fetchNight();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsRemaining, night?.status]);

  // Cast vote
  const handleVote = async (movieId: string) => {
    if (!code || isVoting || night?.status === 'finished') return;
    setIsVoting(true);
    try {
      const res: any = await client.post(`/nights/${code}/vote`, { movieId });
      if (res.night) {
        setNight(res.night);
        setTally(res.tally);
      }
    } catch {
      //
    } finally {
      setIsVoting(false);
    }
  };

  // Search catalog for proposing
  const handleSearchMovies = async (q: string) => {
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const res: any = await client.get(`/search?q=${encodeURIComponent(q)}`);
      setSearchResults(res.results || []);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Propose a movie
  const handleProposeMovie = async (movieId: string) => {
    if (!code) return;
    try {
      const res: any = await client.post(`/nights/${code}/propose`, { movieId });
      if (res.night) {
        setNight(res.night);
        setTally(res.tally);
      }
      setProposeModalVisible(false);
      setSearchQuery('');
    } catch {
      //
    }
  };

  const handleCopyCode = async () => {
    if (!code) return;
    await Clipboard.setStringAsync(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  if (isLoading) {
    return (
      <AppGradientBackground style={styles.centerContainer}>
        <ActivityIndicator size="large" color={tokens.colors.gold} />
        <Text style={styles.loadingText}>Kino kechasi yuklanmoqda...</Text>
      </AppGradientBackground>
    );
  }

  if (error || !night) {
    return (
      <AppGradientBackground style={styles.container}>
        <ErrorState
          message={error || 'Kino kechasi xonasi topilmadi'}
          onRetry={fetchNight}
        />
      </AppGradientBackground>
    );
  }

  const isFinished = night.status === 'finished' || secondsRemaining === 0;
  const winnerProposal = isFinished && tally
    ? night.proposals.find(p => p.movieId === (night.winnerMovieId || tally.winnerMovieId))
    : null;

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/party'))}
          accessibilityLabel="Orqaga"
        >
          <Ionicons name="arrow-back" size={24} color={tokens.colors.onHeaderTop} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.codePill} onPress={handleCopyCode} activeOpacity={0.8}>
          <Text style={styles.codeText}>{code}</Text>
          <Ionicons
            name={copiedCode ? 'checkmark-circle' : 'copy-outline'}
            size={16}
            color={copiedCode ? tokens.colors.success : tokens.colors.gold}
          />
        </TouchableOpacity>

        <View style={styles.votesTotalPill}>
          <Ionicons name="people" size={14} color={tokens.colors.gold} />
          <Text style={styles.votesTotalText}>{tally?.totalVotes || 0} ovoz</Text>
        </View>
      </View>

      {/* Countdown Timer Banner */}
      {!isFinished ? (
        <View style={styles.timerBanner}>
          <View style={styles.timerContent}>
            <Ionicons name="hourglass-outline" size={20} color={tokens.colors.gold} />
            <Text style={styles.timerTitle}>Ovoz berish tugashiga:</Text>
            <View style={styles.timerBadge}>
              <Text style={styles.timerCountdown}>{secondsRemaining}s</Text>
            </View>
          </View>
          <View style={styles.timerBarBg}>
            <View
              style={[
                styles.timerBarFill,
                { width: `${Math.min(100, (secondsRemaining / 60) * 100)}%` },
              ]}
            />
          </View>
        </View>
      ) : (
        /* Winner Announcement Card */
        <View style={styles.winnerCard}>
          <View style={styles.winnerHeader}>
            <Ionicons name="trophy" size={32} color={tokens.colors.gold} style={{ marginRight: tokens.spacing.sm }} />
            <View>
              <Text style={styles.winnerTitle}>G‘olib film aniqlandi!</Text>
              <Text style={styles.winnerSub}>Ko‘pchilik ovozi bilan tanlandi</Text>
            </View>
          </View>

          {winnerProposal?.movie && (
            <View style={styles.winnerMovieRow}>
              <Image
                source={{ uri: winnerProposal.movie.posterBg }}
                style={styles.winnerPoster}
                contentFit="cover"
              />
              <View style={styles.winnerDetails}>
                <Text style={styles.winnerMovieTitle} numberOfLines={2}>
                  {winnerProposal.movie.title}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginVertical: 4 }}>
                  <Text style={styles.winnerMeta}>{winnerProposal.movie.year}</Text>
                  <Text style={styles.winnerMeta}>{'\u2022'}</Text>
                  <Text style={styles.winnerMeta}>{winnerProposal.movie.runtime} min</Text>
                  <Text style={styles.winnerMeta}>{'\u2022'}</Text>
                  <Ionicons name="star" size={11} color={tokens.colors.gold} />
                  <Text style={styles.winnerMeta}>{winnerProposal.movie.rating}</Text>
                </View>
                <Button
                  title="Birga ko‘rishni boshlash"
                  onPress={() => router.push(`/party/${code}`)}
                  variant="primary"
                  style={styles.startPartyButton}
                />
              </View>
            </View>
          )}
        </View>
      )}

      {/* Proposals List */}
      <ScrollView contentContainerStyle={styles.proposalsList} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>
            {isFinished ? 'Yakuniy natijalar' : 'Taklif qilingan filmlar'} ({night.proposals.length}/5)
          </Text>

          {!isFinished && night.proposals.length < 5 && (
            <TouchableOpacity
              style={styles.proposeButton}
              onPress={() => setProposeModalVisible(true)}
            >
              <Ionicons name="add" size={16} color={tokens.colors.gold} />
              <Text style={styles.proposeButtonText}>Kino qo‘shish</Text>
            </TouchableOpacity>
          )}
        </View>

        {night.proposals.map(item => {
          const m = item.movie;
          const votesCount = tally?.voteCounts[item.movieId] || 0;
          const isMyVote = myVotedMovieId === item.movieId;
          const isWinner = isFinished && (night.winnerMovieId || tally?.winnerMovieId) === item.movieId;
          const votePercent =
            tally && tally.totalVotes > 0
              ? Math.round((votesCount / tally.totalVotes) * 100)
              : 0;

          return (
            <View
              key={item.movieId}
              style={[
                styles.proposalCard,
                isMyVote && styles.proposalCardMyVote,
                isWinner && styles.proposalCardWinner,
              ]}
            >
              <Image
                source={{ uri: m?.posterBg || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba' }}
                style={styles.cardPoster}
                contentFit="cover"
              />

              <View style={styles.cardInfo}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {m?.title || item.movieId}
                  </Text>
                  {isWinner && (
                    <View style={styles.winnerTag}>
                      <Text style={styles.winnerTagText}>G‘olib</Text>
                    </View>
                  )}
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <Text style={styles.cardMeta}>{m?.year || 2024}</Text>
                  <Text style={styles.cardMeta}>{'\u2022'}</Text>
                  <Ionicons name="star" size={11} color={tokens.colors.gold} />
                  <Text style={styles.cardMeta}>{m?.rating || 8.5}</Text>
                  {m?.genres?.length ? (
                    <>
                      <Text style={styles.cardMeta}>{'\u2022'}</Text>
                      <Text style={styles.cardMeta}>{m.genres.join(', ')}</Text>
                    </>
                  ) : null}
                </View>

                {/* Vote tally progress bar */}
                <View style={styles.voteBarContainer}>
                  <View style={styles.voteBarBg}>
                    <View style={[styles.voteBarFill, { width: `${votePercent}%` }]} />
                  </View>
                  <Text style={styles.voteCountText}>
                    {votesCount} ovoz ({votePercent}%)
                  </Text>
                </View>
              </View>

              {/* Vote toggle action */}
              {!isFinished && (
                <TouchableOpacity
                  style={[styles.voteButton, isMyVote && styles.voteButtonActive]}
                  onPress={() => handleVote(item.movieId)}
                  disabled={isVoting}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isMyVote ? 'checkmark-circle' : 'radio-button-off'}
                    size={24}
                    color={isMyVote ? tokens.colors.background : tokens.colors.textMuted}
                  />
                  <Text style={[styles.voteButtonLabel, isMyVote && styles.voteButtonLabelActive]}>
                    {isMyVote ? 'Ovozingiz' : 'Ovoz berish'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Propose Movie Modal */}
      <Modal
        visible={proposeModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setProposeModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Kino taklif qilish</Text>
              <TouchableOpacity onPress={() => setProposeModalVisible(false)}>
                <Ionicons name="close" size={24} color={tokens.colors.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchInputRow}>
              <Ionicons name="search" size={18} color={tokens.colors.textMuted} />
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Film nomini yozing..."
                placeholderTextColor={tokens.colors.textMuted}
                value={searchQuery}
                onChangeText={handleSearchMovies}
                autoFocus
              />
            </View>

            {isSearching ? (
              <ActivityIndicator
                size="small"
                color={tokens.colors.gold}
                style={{ marginVertical: tokens.spacing.lg }}
              />
            ) : (
              <ScrollView style={styles.modalResultsList}>
                {searchResults.map(movie => (
                  <TouchableOpacity
                    key={movie.id}
                    style={styles.searchResultItem}
                    onPress={() => handleProposeMovie(movie.id)}
                  >
                    <Image
                      source={{ uri: movie.posterBg }}
                      style={styles.searchItemPoster}
                      contentFit="cover"
                    />
                    <View style={styles.searchItemInfo}>
                      <Text style={styles.searchItemTitle} numberOfLines={1}>
                        {movie.title}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Text style={styles.searchItemMeta}>{movie.year}</Text>
                        <Text style={styles.searchItemMeta}>{'\u2022'}</Text>
                        <Ionicons name="star" size={11} color={tokens.colors.gold} />
                        <Text style={styles.searchItemMeta}>{movie.rating}</Text>
                      </View>
                    </View>
                    <Ionicons name="add-circle-outline" size={24} color={tokens.colors.gold} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  loadingText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.sm,
    marginTop: tokens.spacing.md,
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
  codePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    backgroundColor: tokens.colors.surface,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radii.full,
    borderWidth: 1,
    borderColor: tokens.colors.gold,
  },
  codeText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '800',
    letterSpacing: 2,
  },
  votesTotalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: tokens.colors.surface,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 6,
    borderRadius: tokens.radii.full,
  },
  votesTotalText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  timerBanner: {
    backgroundColor: tokens.colors.surface,
    marginHorizontal: tokens.spacing.md,
    borderRadius: tokens.radii.lg,
    padding: tokens.spacing.md,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    marginBottom: tokens.spacing.sm,
  },
  timerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    marginBottom: tokens.spacing.xs,
  },
  timerTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '600',
    flex: 1,
  },
  timerBadge: {
    backgroundColor: 'rgba(255, 194, 26, 0.15)',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 2,
    borderRadius: tokens.radii.sm,
  },
  timerCountdown: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '800',
  },
  timerBarBg: {
    height: 6,
    backgroundColor: tokens.colors.background,
    borderRadius: 3,
    overflow: 'hidden',
  },
  timerBarFill: {
    height: '100%',
    backgroundColor: tokens.colors.gold,
    borderRadius: 3,
  },
  winnerCard: {
    backgroundColor: 'rgba(255, 194, 26, 0.12)',
    borderWidth: 1.5,
    borderColor: tokens.colors.gold,
    marginHorizontal: tokens.spacing.md,
    borderRadius: tokens.radii.xl,
    padding: tokens.spacing.md,
    marginBottom: tokens.spacing.sm,
  },
  winnerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    marginBottom: tokens.spacing.md,
  },
  winnerEmoji: {
    fontSize: 32,
  },
  winnerTitle: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.base,
    fontWeight: '800',
  },
  winnerSub: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
  winnerMovieRow: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
  },
  winnerPoster: {
    width: 80,
    height: 110,
    borderRadius: tokens.radii.sm,
  },
  winnerDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  winnerMovieTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
  },
  winnerMeta: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
  startPartyButton: {
    marginTop: tokens.spacing.xs,
  },
  proposalsList: {
    paddingHorizontal: tokens.spacing.md,
    paddingBottom: tokens.spacing.xl,
    gap: tokens.spacing.sm,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: tokens.spacing.xs,
  },
  sectionTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
  },
  proposeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 194, 26, 0.15)',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radii.sm,
  },
  proposeButtonText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  proposalCard: {
    flexDirection: 'row',
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.lg,
    padding: tokens.spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.border,
    gap: tokens.spacing.sm,
  },
  proposalCardMyVote: {
    borderColor: tokens.colors.gold,
  },
  proposalCardWinner: {
    borderColor: tokens.colors.gold,
    backgroundColor: 'rgba(255, 194, 26, 0.08)',
  },
  cardPoster: {
    width: 60,
    height: 84,
    borderRadius: tokens.radii.sm,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
  },
  cardTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
    flex: 1,
  },
  winnerTag: {
    backgroundColor: tokens.colors.gold,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: tokens.radii.xs,
  },
  winnerTagText: {
    color: tokens.colors.background,
    fontSize: 9,
    fontWeight: '800',
  },
  cardMeta: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    marginTop: 2,
  },
  voteBarContainer: {
    marginTop: tokens.spacing.xs,
  },
  voteBarBg: {
    height: 4,
    backgroundColor: tokens.colors.background,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  voteBarFill: {
    height: '100%',
    backgroundColor: tokens.colors.gold,
  },
  voteCountText: {
    color: tokens.colors.textMuted,
    fontSize: 10,
  },
  voteButton: {
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 70,
  },
  voteButtonActive: {
    backgroundColor: tokens.colors.gold,
  },
  voteButtonLabel: {
    color: tokens.colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  voteButtonLabelActive: {
    color: tokens.colors.background,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: tokens.colors.surface,
    borderTopLeftRadius: tokens.radii.xl,
    borderTopRightRadius: tokens.radii.xl,
    padding: tokens.spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacing.md,
  },
  modalTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.lg,
    fontWeight: '700',
  },
  searchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.background,
    paddingHorizontal: tokens.spacing.md,
    borderRadius: tokens.radii.md,
    gap: tokens.spacing.xs,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    marginBottom: tokens.spacing.md,
  },
  modalSearchInput: {
    flex: 1,
    height: 44,
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
  },
  modalResultsList: {
    maxHeight: 300,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: tokens.spacing.xs,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: tokens.spacing.sm,
  },
  searchItemPoster: {
    width: 40,
    height: 56,
    borderRadius: tokens.radii.xs,
  },
  searchItemInfo: {
    flex: 1,
  },
  searchItemTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '600',
  },
  searchItemMeta: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
});
