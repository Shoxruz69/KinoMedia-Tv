import React from 'react';
import { Pressable, Text, StyleSheet, View, ViewStyle, TextStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radii, spacing, typography, layout } from '../theme/tokens';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
}

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  style,
  textStyle,
  accessibilityLabel,
}: ChipProps) {
  const handlePress = () => {
    if (!onPress) return;
    try {
      Haptics.selectionAsync();
    } catch {
      // Haptics fallback
    }
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      accessible={true}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel || label}
      style={({ pressed }) => [
        styles.container,
        selected ? styles.selectedContainer : styles.unselectedContainer,
        pressed && styles.pressed,
        style,
      ]}
    >
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text
        style={[
          styles.text,
          selected ? styles.selectedText : styles.unselectedText,
          textStyle,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    minHeight: layout.minTouchTarget,
    borderWidth: 1,
  },
  unselectedContainer: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  selectedContainer: {
    backgroundColor: colors.cyan,
    borderColor: colors.cyan,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  icon: {
    marginRight: spacing.xxs,
  },
  text: {
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.semibold,
  },
  unselectedText: {
    color: colors.textMuted,
  },
  selectedText: {
    color: colors.textDark,
  },
});
