import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { tokens } from '../src/theme/tokens';
import { client } from '../src/api/client';
import { PickResponseSchema, Movie } from '../src/api/schemas';
import { Button } from '../src/components/Button';
import { Chip } from '../src/components/Chip';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type TimeOption = 'short' | 'medium' | 'any';
type MoodOption = 'comedy' | 'horror' | 'romance' | 'action' | 'drama' | 'animation';
type CompanyOption = 'solo' | 'couple' | 'family' | 'friends';

interface StepTimeChoice {
  key: TimeOption;
  label: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
}

interface StepMoodChoice {
  key: MoodOption;
  label: string;
  emoji: string;
}

interface StepCompanyChoice {
  key: CompanyOption;
  label: string;
  sub: string;
  emoji: string;
}

const TIME_CHOICES: StepTimeChoice[] = [
  { key: 'short', label: '1 soatgacha', sub: 'Qisqa va maroqli', icon: 'flash-outline' },
  { key: 'medium', label: '~2 soat', sub: 'Klassik to‘liq metraj', icon: 'time-outline' },
  { key: 'any', label: 'Cheklov yo‘q', sub: 'Vaqt ahamiyatsiz', icon: 'infinite-outline' },
];

const MOOD_CHOICES: StepMoodChoice[] = [
  { key: 'comedy', label: 'Kulgi', emoji: '😂' },
  { key: 'horror', label: 'Qo‘rqinch', emoji: '😱' },
  { key: 'romance', label: 'Romantik', emoji: '❤️' },
  { key: 'action', label: 'Jangari', emoji: '💥' },
  { key: 'drama', label: 'Drama', emoji: '🎭' },
  { key: 'animation', label: 'Multfilm', emoji: '🍿' },
];

const COMPANY_CHOICES: StepCompanyChoice[] = [
  { key: 'solo', label: 'Yolg‘iz', sub: 'Shaxsiy kinoseans', emoji: '👤' },
  { key: 'couple', label: 'Juftlik', sub: 'Romantik oqshom', emoji: '👫' },
  { key: 'family', label: 'Oila', sub: 'Hamma uchun qiziqarli', emoji: '👨‍👩‍👧‍👦' },
  { key: 'friends', label: 'Do‘stlar', sub: 'Qiziqarli va shovqinli', emoji: '👥' },
];

export default function PickScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedTime, setSelectedTime] = useState<TimeOption | null>(null);
  const [selectedMood, setSelectedMood] = useState<MoodOption | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<CompanyOption | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Recommendations result
  const [bestMovie, setBestMovie] = useState<Movie | null>(null);
  const [alternatives, setAlternatives] = useState<Movie[]>([]);
  const [currentResultIndex, setCurrentResultIndex] = useState(0);

  const handleNextFromTime = (time: TimeOption) => {
    setSelectedTime(time);
    setStep(2);
  };

  const handleNextFromMood = (mood: MoodOption) => {
    setSelectedMood(mood);
    setStep(3);
  };

  const handleFinalChoice = async (company: CompanyOption) => {
    setSelectedCompany(company);
    setIsLoading(true);
    setError(null);

    try {
      const payload = {
        time: selectedTime || 'any',
        mood: selectedMood || 'comedy',
        company,
        excludeIds: [],
      };

      const res = await client.post('/picker/pick', payload);
      const parsed = PickResponseSchema.parse(res);

      setBestMovie(parsed.best);
      setAlternatives(parsed.alternatives);
      setCurrentResultIndex(0);
      setStep(4);
    } catch {
      setError('Mos film topishda xatolik yuz berdi. Qayta urinib ko‘ring.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCycleAlternative = () => {
    if (alternatives.length === 0) return;
    setCurrentResultIndex(prev => (prev + 1) % (alternatives.length + 1));
  };

  const handleReset = () => {
    setStep(1);
    setSelectedTime(null);
    setSelectedMood(null);
    setSelectedCompany(null);
    setBestMovie(null);
    setAlternatives([]);
    setCurrentResultIndex(0);
    setError(null);
  };

  const allRecommendations = bestMovie ? [bestMovie, ...alternatives] : [];
  const activeMovie = allRecommendations[currentResultIndex] || bestMovie;

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (step === 1) {
              if (router.canGoBack()) router.back();
              else router.replace('/(tabs)');
            } else if (step === 4) handleReset();
            else setStep((step - 1) as 1 | 2 | 3);
          }}
          accessibilityLabel="Orqaga"
        >
          <Ionicons name="arrow-back" size={24} color={tokens.colors.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {step === 4 ? 'Tavsiya qilingan film' : 'Menga kino tanla'}
        </Text>

        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          accessibilityLabel="Yopish"
        >
          <Ionicons name="close" size={24} color={tokens.colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Progress Indicator for Steps 1-3 */}
      {step < 4 && (
        <View style={styles.progressSection}>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: step === 1 ? '33%' : step === 2 ? '66%' : '100%' },
              ]}
            />
          </View>
          <Text style={styles.stepCounter}>{step}/3 qadam</Text>
        </View>
      )}

      {/* Step Content */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={tokens.colors.gold} />
          <Text style={styles.loadingTitle}>Mos film qidirilmoqda...</Text>
          <Text style={styles.loadingSubtitle}>
            Sizning kayfiyatingiz va vaqtingizga mos eng yaxshi kadrlar saralanmoqda
          </Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Button
            title="Qayta urinish"
            onPress={() => {
              if (selectedCompany) handleFinalChoice(selectedCompany);
              else handleReset();
            }}
            variant="primary"
            style={{ marginTop: tokens.spacing.md }}
          />
        </View>
      ) : step === 1 ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.stepTitle}>Qancha vaqtingiz bor?</Text>
          <Text style={styles.stepDescription}>
            Bugungi seansingiz uchun qulay vaqt chegarasini tanlang
          </Text>

          <View style={styles.choicesList}>
            {TIME_CHOICES.map(item => (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.choiceCard,
                  selectedTime === item.key && styles.choiceCardActive,
                ]}
                onPress={() => handleNextFromTime(item.key)}
                activeOpacity={0.8}
              >
                <View style={styles.choiceIconBox}>
                  <Ionicons name={item.icon} size={28} color={tokens.colors.gold} />
                </View>
                <View style={styles.choiceTextContainer}>
                  <Text style={styles.choiceLabel}>{item.label}</Text>
                  <Text style={styles.choiceSub}>{item.sub}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={tokens.colors.textMuted}
                />
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : step === 2 ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.stepTitle}>Hozirgi kayfiyatingiz qanday?</Text>
          <Text style={styles.stepDescription}>
            Qanday his-tuyg‘ularni xohlaysiz?
          </Text>

          <View style={styles.moodGrid}>
            {MOOD_CHOICES.map(item => (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.moodCard,
                  selectedMood === item.key && styles.moodCardActive,
                ]}
                onPress={() => handleNextFromMood(item.key)}
                activeOpacity={0.8}
              >
                <Text style={styles.moodEmoji}>{item.emoji}</Text>
                <Text style={styles.moodLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : step === 3 ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.stepTitle}>Kim bilan tomosha qilasiz?</Text>
          <Text style={styles.stepDescription}>
            Kompaniyangizga mos yosh toifasi va janrni tanlaymiz
          </Text>

          <View style={styles.choicesList}>
            {COMPANY_CHOICES.map(item => (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.choiceCard,
                  selectedCompany === item.key && styles.choiceCardActive,
                ]}
                onPress={() => handleFinalChoice(item.key)}
                activeOpacity={0.8}
              >
                <View style={styles.choiceEmojiBox}>
                  <Text style={styles.companyEmoji}>{item.emoji}</Text>
                </View>
                <View style={styles.choiceTextContainer}>
                  <Text style={styles.choiceLabel}>{item.label}</Text>
                  <Text style={styles.choiceSub}>{item.sub}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={tokens.colors.textMuted}
                />
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : (
        /* Step 4: Result Screen */
        <ScrollView contentContainerStyle={styles.resultContent}>
          {activeMovie && (
            <View style={styles.resultCard}>
              <Image
                source={{ uri: activeMovie.posterBg }}
                style={styles.poster}
                contentFit="cover"
              />

              <View style={styles.matchBadge}>
                <Ionicons name="sparkles" size={14} color={tokens.colors.background} />
                <Text style={styles.matchBadgeText}>
                  {currentResultIndex === 0 ? '98% Mos keldi' : 'Muqobil tanlov'}
                </Text>
              </View>

              <View style={styles.resultDetails}>
                <Text style={styles.resultTitle}>{activeMovie.title}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>{activeMovie.year}</Text>
                  <Text style={styles.metaDot}>•</Text>
                  <Text style={styles.metaText}>{activeMovie.runtime} daqiqa</Text>
                  <Text style={styles.metaDot}>•</Text>
                  <Text style={styles.ratingText}>★ {activeMovie.rating}</Text>
                </View>

                <View style={styles.genreRow}>
                  {activeMovie.genres.map(g => (
                    <Chip key={g} label={g} selected={false} />
                  ))}
                </View>

                <Text style={styles.description} numberOfLines={4}>
                  {activeMovie.description}
                </Text>

                <View style={styles.actionButtons}>
                  <Button
                    title="Ko‘rish"
                    onPress={() => router.push(`/watch/${activeMovie.id}`)}
                    variant="primary"
                    style={styles.watchButton}
                  />

                  {alternatives.length > 0 && (
                    <Button
                      title="Boshqasini ko‘rsat"
                      onPress={handleCycleAlternative}
                      variant="secondary"
                      style={styles.altButton}
                    />
                  )}

                  <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                    <Ionicons name="refresh" size={16} color={tokens.colors.gold} />
                    <Text style={styles.resetButtonText}>Qayta tanlash</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
  },
  progressSection: {
    paddingHorizontal: tokens.spacing.lg,
    paddingVertical: tokens.spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: tokens.colors.surface,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: tokens.colors.gold,
    borderRadius: 3,
  },
  stepCounter: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '600',
  },
  content: {
    padding: tokens.spacing.lg,
  },
  stepTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.xl,
    fontWeight: '800',
    marginBottom: tokens.spacing.xs,
  },
  stepDescription: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.sm,
    marginBottom: tokens.spacing.xl,
  },
  choicesList: {
    gap: tokens.spacing.md,
  },
  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.surface,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  choiceCardActive: {
    borderColor: tokens.colors.gold,
  },
  choiceIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 194, 26, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: tokens.spacing.md,
  },
  choiceEmojiBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 194, 26, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: tokens.spacing.md,
  },
  companyEmoji: {
    fontSize: 24,
  },
  choiceTextContainer: {
    flex: 1,
  },
  choiceLabel: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
    marginBottom: 2,
  },
  choiceSub: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.md,
    justifyContent: 'space-between',
  },
  moodCard: {
    width: (SCREEN_WIDTH - tokens.spacing.lg * 2 - tokens.spacing.md) / 2,
    backgroundColor: tokens.colors.surface,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodCardActive: {
    borderColor: tokens.colors.gold,
  },
  moodEmoji: {
    fontSize: 36,
    marginBottom: tokens.spacing.sm,
  },
  moodLabel: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing.xl,
  },
  loadingTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.lg,
    fontWeight: '700',
    marginTop: tokens.spacing.lg,
    textAlign: 'center',
  },
  loadingSubtitle: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.sm,
    marginTop: tokens.spacing.xs,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  errorEmoji: {
    fontSize: 44,
    marginBottom: tokens.spacing.md,
  },
  errorText: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    textAlign: 'center',
    lineHeight: 22,
  },
  resultContent: {
    padding: tokens.spacing.lg,
  },
  resultCard: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  poster: {
    width: '100%',
    height: 320,
  },
  matchBadge: {
    position: 'absolute',
    top: tokens.spacing.md,
    left: tokens.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: tokens.colors.gold,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 6,
    borderRadius: tokens.radii.full,
  },
  matchBadgeText: {
    color: tokens.colors.background,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '800',
  },
  resultDetails: {
    padding: tokens.spacing.lg,
  },
  resultTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.xl,
    fontWeight: '800',
    marginBottom: tokens.spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    marginBottom: tokens.spacing.sm,
  },
  metaText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
  metaDot: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
  ratingText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  genreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.xs,
    marginBottom: tokens.spacing.md,
  },
  description: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.sm,
    lineHeight: 20,
    marginBottom: tokens.spacing.lg,
  },
  actionButtons: {
    gap: tokens.spacing.sm,
  },
  watchButton: {
    width: '100%',
  },
  altButton: {
    width: '100%',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing.xs,
    paddingVertical: tokens.spacing.md,
  },
  resetButtonText: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
  },
});
