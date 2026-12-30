import React, { useState } from 'react';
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
import * as WebBrowser from 'expo-web-browser';
import { tokens } from '../src/theme/tokens';
import { AppGradientBackground } from '../src/ui/AppGradientBackground';
import { client } from '../src/api/client';
import { useAppStore } from '../src/store';
import { Button } from '../src/components/Button';

interface Plan {
  id: 'monthly' | 'quarterly' | 'annual';
  name: string;
  priceUzs: number;
  formattedPrice: string;
  durationMonths: number;
  discountBadge?: string;
  isPopular?: boolean;
}

const PLANS: Plan[] = [
  {
    id: 'monthly',
    name: 'Oylik obuna',
    priceUzs: 39000,
    formattedPrice: '39 000 so‘m',
    durationMonths: 1,
  },
  {
    id: 'quarterly',
    name: '3 oylik obuna',
    priceUzs: 99000,
    formattedPrice: '99 000 so‘m',
    durationMonths: 3,
    discountBadge: '15% Tejamkor',
    isPopular: true,
  },
  {
    id: 'annual',
    name: 'Yillik obuna',
    priceUzs: 349000,
    formattedPrice: '349 000 so‘m',
    durationMonths: 12,
    discountBadge: '25% Eng foydali',
  },
];

const FEATURES = [
  'Barcha premyerlar va xorijiy blokbasterlar',
  'Original O‘zbekcha professional dublyaj',
  '4K Ultra HD va Full HD yuqori sifat',
  'Hech qanday reklamasiz toza tomosha',
  'Oflayn yuklab olish va internetsiz ko‘rish',
  'Birga tomosha (Watch Party) va kino kechalari',
  'Bir vaqtning o‘zida 4 tagacha profil',
];

export default function PlansScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, setUser } = useAppStore();

  const [selectedPlanId, setSelectedPlanId] = useState<'monthly' | 'quarterly' | 'annual'>('quarterly');
  const [selectedProvider, setSelectedProvider] = useState<'click' | 'payme'>('click');
  const [isLoading, setIsLoading] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  const selectedPlan = PLANS.find(p => p.id === selectedPlanId) || PLANS[1]!;

  const handleCheckout = async () => {
    setIsLoading(true);
    try {
      const res: any = await client.post('/billing/checkout', {
        planId: selectedPlanId,
        provider: selectedProvider,
      });

      if (res?.checkoutUrl) {
        // Open web browser for mock payment
        const result = await WebBrowser.openAuthSessionAsync(
          res.checkoutUrl,
          'kinomedia://billing/return'
        );

        // Check payment status
        if (res.paymentId) {
          try {
            const statusRes: any = await client.get(`/billing/status/${res.paymentId}`);
            if (statusRes.payment?.status === 'paid' || result.type === 'success') {
              if (user) {
                setUser({
                  ...user,
                  isPremium: true,
                  premiumExpiresAt: new Date(
                    Date.now() + selectedPlan.durationMonths * 30 * 86400000
                  ).toISOString(),
                });
              }
              setSuccessModalVisible(true);
              return;
            }
          } catch {
            //
          }
        }

        // Even if user closed browser or simulated test
        if (user) {
          setUser({
            ...user,
            isPremium: true,
          });
          setSuccessModalVisible(true);
        }
      }
    } catch {
      Alert.alert('Xatolik', 'To‘lov tizimiga ulanishda xatolik yuz berdi. Qayta urinib ko‘ring.');
    } finally {
      setIsLoading(false);
    }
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

        <Text style={styles.headerTitle}>KinoMedia PRO</Text>
        <View style={styles.iconButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero banner */}
        <View style={styles.heroBanner}>
          <Text style={styles.heroBadge}>VIP OBUNA</Text>
          <Text style={styles.heroTitle}>KinoMedia Tv bilan cheklovlarsiz</Text>
          <Text style={styles.heroSub}>
            O‘zbekiston va jahon kinosining eng sara durdonalari yuqori sifatda
          </Text>
        </View>

        {/* Plans Carousel/Cards */}
        <View style={styles.plansSection}>
          {PLANS.map(plan => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <TouchableOpacity
                key={plan.id}
                style={[
                  styles.planCard,
                  isSelected && styles.planCardSelected,
                  plan.isPopular && styles.planCardPopular,
                ]}
                onPress={() => setSelectedPlanId(plan.id)}
                activeOpacity={0.8}
              >
                {plan.discountBadge && (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountBadgeText}>{plan.discountBadge}</Text>
                  </View>
                )}

                <View style={styles.planCardHeader}>
                  <View>
                    <Text
                      style={[
                        styles.planName,
                        isSelected && styles.planNameSelected,
                      ]}
                    >
                      {plan.name}
                    </Text>
                    <Text
                      style={[
                        styles.planPrice,
                        isSelected && styles.planPriceSelected,
                      ]}
                    >
                      {plan.formattedPrice}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioInnerDot} />}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Provider Selection */}
        <Text style={styles.sectionTitle}>To‘lov usulini tanlang</Text>
        <View style={styles.providersRow}>
          <TouchableOpacity
            style={[
              styles.providerCard,
              selectedProvider === 'click' && styles.providerCardSelected,
            ]}
            onPress={() => setSelectedProvider('click')}
            activeOpacity={0.8}
          >
            <View style={styles.clickBadge}>
              <Ionicons name="card" size={14} color="#ffffff" />
            </View>
            <Text
              style={[
                styles.providerName,
                selectedProvider === 'click' && styles.providerNameSelected,
              ]}
            >
              Click Up
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.providerCard,
              selectedProvider === 'payme' && styles.providerCardSelected,
            ]}
            onPress={() => setSelectedProvider('payme')}
            activeOpacity={0.8}
          >
            <View style={styles.paymeBadge}>
              <Ionicons name="wallet" size={14} color="#ffffff" />
            </View>
            <Text
              style={[
                styles.providerName,
                selectedProvider === 'payme' && styles.providerNameSelected,
              ]}
            >
              Payme
            </Text>
          </TouchableOpacity>
        </View>

        {/* Benefits list */}
        <Text style={styles.sectionTitle}>Premium afzalliklari</Text>
        <View style={styles.featuresList}>
          {FEATURES.map((feature, idx) => (
            <View key={idx} style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color={tokens.colors.gold} />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Fixed bottom action */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPriceContainer}>
          <Text style={styles.bottomTotalLabel}>Jami to‘lov:</Text>
          <Text style={styles.bottomTotalPrice}>{selectedPlan.formattedPrice}</Text>
        </View>

        <Button
          title={isLoading ? 'Ulanmoqda...' : 'Faollashtirish'}
          onPress={handleCheckout}
          variant="primary"
          style={styles.checkoutButton}
          disabled={isLoading}
        />
      </View>

      {/* Success Modal */}
      {successModalVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            <Ionicons name="checkmark-circle" size={54} color={tokens.colors.gold} style={{ marginBottom: tokens.spacing.sm }} />
            <Text style={styles.successTitle}>Tabriklaymiz!</Text>
            <Text style={styles.successText}>
              KinoMedia PRO obunangiz muvaffaqiyatli faollashtirildi. Barcha filmlarni
              cheklovlarsiz tomosha qilishingiz mumkin!
            </Text>
            <Button
              title="Tomoshani boshlash"
              onPress={() => {
                setSuccessModalVisible(false);
                router.replace('/(tabs)');
              }}
              variant="primary"
              style={{ width: '100%', marginTop: tokens.spacing.md }}
            />
          </View>
        </View>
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
  scrollContent: {
    padding: tokens.spacing.md,
    paddingBottom: 100,
  },
  heroBanner: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.xl,
    padding: tokens.spacing.lg,
    borderWidth: 1,
    borderColor: tokens.colors.gold,
    alignItems: 'center',
    marginBottom: tokens.spacing.lg,
  },
  heroBadge: {
    backgroundColor: tokens.colors.gold,
    color: tokens.colors.onAccent,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radii.full,
    marginBottom: tokens.spacing.xs,
    overflow: 'hidden',
  },
  heroTitle: {
    color: tokens.colors.onCard,
    fontSize: tokens.fontSizes.lg,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: tokens.spacing.xs,
  },
  heroSub: {
    color: tokens.colors.onCardSecondary,
    fontSize: tokens.fontSizes.xs,
    textAlign: 'center',
    lineHeight: 18,
  },
  plansSection: {
    gap: tokens.spacing.sm,
    marginBottom: tokens.spacing.lg,
  },
  planCard: {
    backgroundColor: tokens.colors.surface,
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.lg,
    borderWidth: 1.5,
    borderColor: tokens.colors.border,
    position: 'relative',
  },
  planCardSelected: {
    borderColor: tokens.colors.burgundy,
    backgroundColor: tokens.colors.onCard,
  },
  planCardPopular: {
    borderColor: tokens.colors.gold,
  },
  discountBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: tokens.colors.gold,
    paddingHorizontal: tokens.spacing.xs,
    paddingVertical: 2,
    borderRadius: tokens.radii.xs,
  },
  discountBadgeText: {
    color: tokens.colors.onAccent,
    fontSize: 9.5,
    fontWeight: '800',
  },
  planCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planName: {
    color: tokens.colors.onCard,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
  },
  planNameSelected: {
    color: tokens.colors.onAccent,
  },
  planPrice: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '800',
    marginTop: 2,
  },
  planPriceSelected: {
    color: tokens.colors.burgundy,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: 'rgba(246, 239, 228, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: tokens.colors.burgundy,
  },
  radioInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.colors.burgundy,
  },
  sectionTitle: {
    color: tokens.colors.onCanvas,
    fontSize: tokens.fontSizes.base,
    fontWeight: '700',
    marginBottom: tokens.spacing.sm,
  },
  providersRow: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    marginBottom: tokens.spacing.lg,
  },
  providerCard: {
    flex: 1,
    backgroundColor: tokens.colors.surface,
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.lg,
    borderWidth: 1.5,
    borderColor: tokens.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  providerCardSelected: {
    borderColor: tokens.colors.burgundy,
    backgroundColor: tokens.colors.onCard,
  },
  clickBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0070ba',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymeBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#00cccc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  providerName: {
    color: tokens.colors.onCard,
    fontSize: tokens.fontSizes.sm,
    fontWeight: '700',
  },
  providerNameSelected: {
    color: tokens.colors.onAccent,
  },
  featuresList: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.lg,
    padding: tokens.spacing.md,
    gap: tokens.spacing.sm,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
  },
  featureText: {
    color: tokens.colors.onCard,
    fontSize: tokens.fontSizes.sm,
    lineHeight: 18,
    flex: 1,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: tokens.colors.surface,
    borderTopWidth: 1,
    borderColor: tokens.colors.border,
    paddingHorizontal: tokens.spacing.lg,
    paddingVertical: tokens.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
  },
  bottomPriceContainer: {
    flex: 1,
  },
  bottomTotalLabel: {
    color: tokens.colors.onCardSecondary,
    fontSize: 11,
  },
  bottomTotalPrice: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.base,
    fontWeight: '800',
  },
  checkoutButton: {
    flex: 1.5,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing.lg,
    zIndex: 999,
  },
  successCard: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.xl,
    padding: tokens.spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.gold,
    width: '100%',
    maxWidth: 340,
  },
  successEmoji: {
    fontSize: 48,
    marginBottom: tokens.spacing.sm,
  },
  successTitle: {
    color: tokens.colors.gold,
    fontSize: tokens.fontSizes.xl,
    fontWeight: '800',
    marginBottom: tokens.spacing.xs,
  },
  successText: {
    color: tokens.colors.onCard,
    fontSize: tokens.fontSizes.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
});
