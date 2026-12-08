import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from './Button';
import { colors, spacing, typography } from '../theme/tokens';

export interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  retryTitle?: string;
}

export function ErrorState({
  message = 'Nimadir xato ketdi. Qayta urinib ko‘ring.',
  onRetry,
  retryTitle = 'Qayta urinish',
}: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <Ionicons
        name="alert-circle-outline"
        size={44}
        color={colors.cyan}
        style={{ marginBottom: spacing.md }}
      />
      <Text style={styles.title}>Xatolik yuz berdi</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <Button
          title={retryTitle}
          onPress={onRetry}
          variant="secondary"
          style={styles.retryButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    minHeight: 260,
  },
  errorIcon: {
    fontSize: 44,
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  message: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
  },
  retryButton: {
    marginTop: spacing.lg,
  },
});

