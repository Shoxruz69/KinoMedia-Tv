import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Network from 'expo-network';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme/tokens';
import { useTranslation } from 'react-i18next';

export function OfflineBanner() {
  const { t } = useTranslation();
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkNetwork = async () => {
      try {
        const state = await Network.getNetworkStateAsync();
        if (isMounted) {
          const offline = !state.isConnected || !state.isInternetReachable;
          setIsOffline(Boolean(offline));
        }
      } catch {
        // Fallback
      }
    };

    checkNetwork();
    const interval = setInterval(checkNetwork, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <View style={styles.banner}>
      <Ionicons name="cloud-offline-outline" size={18} color="#fff" style={{ marginRight: spacing.xs }} />
      <Text style={styles.text} numberOfLines={2}>
        {t('common.offlineMessage', "Internet yo'q. Yuklab olingan kinolarni ko'rishingiz mumkin.")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#541622',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    zIndex: 9999,
  },
  icon: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  text: {
    color: colors.onCard,
    fontSize: typography.sizes.caption,
    fontWeight: typography.fontWeights.semibold,
    flex: 1,
  },
});

