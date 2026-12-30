import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { KinoMediaLogo } from '../../src/components/KinoMediaLogo';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { Button } from '../../src/components/Button';
import { apiClient } from '../../src/api/client';
import { useAppStore } from '../../src/store';
import { tokens } from '../../src/theme/tokens';

export default function PartyHubScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const activeProfile = useAppStore(s => s.activeProfile);

  const [code, setCode] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [loadingParty, setLoadingParty] = useState(false);
  const [loadingNight, setLoadingNight] = useState(false);

  const handleJoinParty = (codeToJoin?: string) => {
    const targetCode = (codeToJoin || code).trim().toUpperCase();
    if (targetCode.length < 4) {
      Alert.alert('Xatolik', 'Iltimos, xona kodini kiriting');
      return;
    }
    router.push(`/party/${targetCode}`);
  };

  const handleCreateParty = async () => {
    setLoadingParty(true);
    try {
      const res: any = await apiClient('/party', undefined, {
        method: 'POST',
        body: JSON.stringify({ movieId: 'kadr-1' }),
      });
      if (res.room?.code) {
        router.push(`/party/${res.room.code}`);
      }
    } catch (err: any) {
      Alert.alert('Xatolik', err?.message || 'Xona yaratib bo‘lmadi');
    } finally {
      setLoadingParty(false);
    }
  };

  const handleCreateNight = async () => {
    setLoadingNight(true);
    try {
      const res: any = await apiClient('/nights', undefined, {
        method: 'POST',
      });
      if (res.night?.code) {
        router.push(`/night/${res.night.code}`);
      }
    } catch (err: any) {
      Alert.alert('Xatolik', err?.message || 'Kino kechasi yaratib bo‘lmadi');
    } finally {
      setLoadingNight(false);
    }
  };

  return (
    <AppGradientBackground>
      <ScrollView
        style={[styles.container, { paddingTop: insets.top + tokens.spacing.sm }]}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 112 },
        ]}
      >
      {/* Top Header matching Screen 6 */}
      <View style={styles.topBar}>
        <View style={styles.topLogoRow}>
          <KinoMediaLogo size={24} layout="emblem" />
          <Text style={styles.topBarTitle}>BIRGA KO‘RISH</Text>
        </View>
        <TouchableOpacity
          style={styles.avatarButton}
          onPress={() => router.push('/(tabs)/profile')}
          accessibilityLabel="Profil"
        >
          <Ionicons
            name={activeProfile?.isKids ? 'happy' : 'person'}
            size={16}
            color={tokens.colors.gold}
          />
        </TouchableOpacity>
      </View>

      {/* Screen 6: KinoMedia Live Lounge Mock Banner */}
      <View style={styles.liveLoungeBanner}>
        <View style={styles.bannerHeader}>
          <Ionicons name="film-outline" size={18} color={tokens.colors.gold} />
          <Text style={styles.bannerTitle}>KinoMedia Live Lounge</Text>
        </View>
        <Text style={styles.bannerSubtitle}>
          Do‘stlar bilan bir vaqtda tomosha qiling va his eting
        </Text>
        <View style={styles.bannerActions}>
          <Button
            title="+ Xona ochish"
            onPress={handleCreateParty}
            loading={loadingParty}
            variant="primary"
            style={styles.bannerBtnPrimary}
          />
          <TouchableOpacity
            style={styles.bannerBtnSecondary}
            onPress={() => setShowCodeInput(!showCodeInput)}
            activeOpacity={0.8}
          >
            <Ionicons name="key-outline" size={15} color={tokens.colors.textPrimary} style={{ marginRight: 6 }} />
            <Text style={styles.bannerBtnSecondaryText}>Kod kiritish</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Code Input (Collapsible or toggleable) */}
      {showCodeInput && (
        <View style={styles.codeInputCard}>
          <Text style={styles.codeInputTitle}>Xona kodini kiriting</Text>
          <TextInput
            value={code}
            onChangeText={text => setCode(text.toUpperCase())}
            placeholder="KINO26"
            placeholderTextColor={tokens.colors.textMuted}
            autoCapitalize="characters"
            maxLength={8}
            style={styles.input}
            autoFocus
          />
          <Button
            title="Xonaga kirish"
            onPress={() => handleJoinParty()}
            variant="primary"
            style={{ width: '100%' }}
          />
        </View>
      )}

      {/* Screen 6: Do'stlaringiz xonalari (Jonli) */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Do‘stlaringiz xonalari (Jonli)</Text>
      </View>

      <View style={styles.roomCard}>
        <View style={styles.roomHeader}>
          <Text style={styles.roomMovieTitle}>Interstellar — Nolan Kechasi</Text>
          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>4 kishi</Text>
          </View>
        </View>
        <Text style={styles.roomHostText}>Boshlovchi: Sardorbek (Ovozli chat yoniq)</Text>
        <Button
          title="Xonaga qo‘shilish"
          onPress={() => handleJoinParty('NOLAN')}
          variant="primary"
          style={styles.roomJoinBtn}
        />
      </View>

      {/* Screen 6: Kino Kechasi — Ovoz berish */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Kino Kechasi — Ovoz berish</Text>
      </View>

      <View style={styles.votingCard}>
        <Text style={styles.votingQuestion}>Bugun qaysi filmni ko‘ramiz?</Text>
        <TouchableOpacity
          style={styles.votingOptionActive}
          activeOpacity={0.8}
          onPress={handleCreateNight}
        >
          <Text style={styles.votingOptionActiveTitle}>Gladiator II</Text>
          <Text style={styles.votingOptionActiveVotes}>45% (9 ovoz)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.votingOption}
          activeOpacity={0.8}
          onPress={handleCreateNight}
        >
          <Text style={styles.votingOptionTitle}>Qora Ritsar</Text>
          <Text style={styles.votingOptionVotes}>35% (7 ovoz)</Text>
        </TouchableOpacity>

        <Button
          title={t('night.createNight', 'Kino kechasini boshlash')}
          onPress={handleCreateNight}
          loading={loadingNight}
          variant="secondary"
          style={{ marginTop: tokens.spacing.md }}
        />
      </View>
      </ScrollView>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    paddingHorizontal: tokens.spacing.md,
    paddingBottom: tokens.spacing.xxl,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing.md,
  },
  topLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topBarTitle: {
    color: tokens.colors.onHeaderTop,
    fontSize: tokens.fontSizes.base,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  avatarButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: tokens.colors.surfaceCard,
    borderWidth: 1.5,
    borderColor: tokens.colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  liveLoungeBanner: {
    backgroundColor: tokens.colors.surfaceCard,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    padding: tokens.spacing.md,
    marginBottom: tokens.spacing.lg,
  },
  bannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  bannerTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
  },
  bannerSubtitle: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    marginBottom: tokens.spacing.md,
  },
  bannerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  bannerBtnPrimary: {
    flex: 1,
  },
  bannerBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: tokens.colors.bordo,
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    justifyContent: 'center',
    alignItems: 'center',
    height: 44,
  },
  bannerBtnSecondaryText: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
  },
  codeInputCard: {
    backgroundColor: tokens.colors.surfaceCard,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    padding: tokens.spacing.md,
    marginBottom: tokens.spacing.lg,
  },
  codeInputTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
    marginBottom: tokens.spacing.sm,
  },
  input: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.lg,
    fontWeight: '800',
    paddingHorizontal: tokens.spacing.md,
    height: 48,
    marginBottom: tokens.spacing.sm,
    textAlign: 'center',
    letterSpacing: 4,
  },
  sectionHeaderRow: {
    marginBottom: tokens.spacing.xs,
  },
  sectionTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
    marginBottom: 6,
  },
  roomCard: {
    backgroundColor: tokens.colors.surfaceCard,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    padding: tokens.spacing.md,
    marginBottom: tokens.spacing.lg,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  roomMovieTitle: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2ecc71',
  },
  onlineText: {
    color: '#2ecc71',
    fontSize: tokens.fontSizes.xs,
    fontWeight: '600',
  },
  roomHostText: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
    marginBottom: tokens.spacing.sm,
  },
  roomJoinBtn: {
    width: '100%',
  },
  votingCard: {
    backgroundColor: tokens.colors.surfaceContainer,
    borderRadius: tokens.radii.lg,
    borderWidth: 1,
    borderColor: tokens.colors.borderBordo,
    padding: tokens.spacing.md,
    marginBottom: tokens.spacing.lg,
  },
  votingQuestion: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '600',
    marginBottom: tokens.spacing.sm,
  },
  votingOptionActive: {
    backgroundColor: 'rgba(255, 194, 26, 0.15)',
    borderWidth: 1,
    borderColor: tokens.colors.gold,
    borderRadius: tokens.radii.sm,
    paddingVertical: 8,
    paddingHorizontal: tokens.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  votingOptionActiveTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  votingOptionActiveVotes: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xs,
    fontWeight: '700',
  },
  votingOption: {
    backgroundColor: tokens.colors.surfaceCard,
    borderRadius: tokens.radii.sm,
    paddingVertical: 8,
    paddingHorizontal: tokens.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  votingOptionTitle: {
    color: tokens.colors.textPrimary,
    fontSize: tokens.fontSizes.xs,
  },
  votingOptionVotes: {
    color: tokens.colors.textMuted,
    fontSize: tokens.fontSizes.xs,
  },
});
