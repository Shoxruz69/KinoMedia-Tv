import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { apiClient } from '../../src/api/client';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

export default function PartyHubScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const [code, setCode] = useState('');
  const [loadingParty, setLoadingParty] = useState(false);
  const [loadingNight, setLoadingNight] = useState(false);

  const handleJoinParty = () => {
    const clean = code.trim().toUpperCase();
    if (clean.length < 4) {
      Alert.alert('Xatolik', 'Iltimos, 6 xonali xona kodini kiriting');
      return;
    }
    router.push(`/party/${clean}`);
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
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + spacing.md }]}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>{t('party.title', 'Birga ko‘rish')}</Text>
      <Text style={styles.subtitle}>
        {t('party.subtitle', 'Do‘stlar bilan bir vaqtda kinoni sinxron ko‘ring, gaplashing va his-tuyg‘ularni ulashing')}
      </Text>

      {/* Join Box */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('party.joinRoom', 'Kodni kiritib qo‘shilish')}</Text>
        <TextInput
          value={code}
          onChangeText={text => setCode(text.toUpperCase())}
          placeholder={t('party.enterCodePlaceholder', '6 xonali kod (masalan, KADR26)')}
          placeholderTextColor={colors.textMuted}
          autoCapitalize="characters"
          maxLength={8}
          style={styles.input}
        />
        <Button
          title={t('common.continue', 'Xonaga kirish')}
          onPress={handleJoinParty}
          variant="primary"
          style={styles.cardBtn}
        />
      </View>

      {/* Watch Party Card */}
      <View style={styles.card}>
        <Text style={styles.cardBadge}>ONLAYN KINOTEATR</Text>
        <Text style={styles.cardTitle}>🎬 {t('party.createRoom', 'Birga ko‘rish xonasi')}</Text>
        <Text style={styles.cardDesc}>
          Xona oching, do'stlaringizga kod yuboring. Play/pause va seeking har biringiz uchun sinxron ishlaydi.
        </Text>
        <Button
          title={t('party.createRoom', 'Xona yaratish')}
          onPress={handleCreateParty}
          loading={loadingParty}
          variant="secondary"
          style={styles.cardBtn}
        />
      </View>

      {/* Movie Night Card */}
      <View style={[styles.card, styles.nightCard]}>
        <Text style={[styles.cardBadge, styles.nightBadge]}>GURUH OVOZ BERISH</Text>
        <Text style={styles.cardTitle}>🍿 {t('night.title', 'Kino kechasi')}</Text>
        <Text style={styles.cardDesc}>
          Guruh bilan 60 soniya ichida taklif qilingan filmlarga ovoz bering. G'olib avtomatik tomosha zaliga kiritadi!
        </Text>
        <Button
          title={t('night.createNight', 'Kino kechasini boshlash')}
          onPress={handleCreateNight}
          loading={loadingNight}
          variant="primary"
          style={styles.cardBtn}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.h1,
    fontWeight: typography.fontWeights.bold,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    marginTop: spacing.xxs,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  nightCard: {
    borderColor: colors.gold,
  },
  cardBadge: {
    color: colors.cream,
    fontSize: 10,
    fontWeight: typography.fontWeights.bold,
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  nightBadge: {
    color: colors.gold,
  },
  cardTitle: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.fontWeights.bold,
    marginBottom: spacing.xs,
  },
  cardDesc: {
    color: colors.textMuted,
    fontSize: typography.sizes.sub,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.gold,
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
    paddingHorizontal: spacing.md,
    height: 50,
    marginBottom: spacing.sm,
    textAlign: 'center',
    letterSpacing: 4,
  },
  cardBtn: {
    width: '100%',
  },
});
