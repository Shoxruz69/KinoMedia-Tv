import React from 'react';
import {
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radii, spacing, typography, layout } from '../theme/tokens';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  accessibilityLabel,
}: ButtonProps) {
  const handlePress = () => {
    if (disabled || loading) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Haptics fallback
    }
    onPress();
  };

  const getContainerStyle = (pressed: boolean): ViewStyle[] => {
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radii.control,
      minHeight: layout.minTouchTarget,
      paddingHorizontal: size === 'sm' ? spacing.sm : size === 'lg' ? spacing.lg : spacing.md,
      paddingVertical: size === 'sm' ? spacing.xs : size === 'lg' ? spacing.md : spacing.sm,
      opacity: disabled ? 0.45 : pressed ? 0.88 : 1.0,
      transform: [{ scale: pressed ? 0.98 : 1.0 }],
    };

    let variantStyle: ViewStyle;
    switch (variant) {
      case 'primary':
        variantStyle = {
          backgroundColor: colors.primary,
        };
        break;
      case 'secondary':
        variantStyle = {
          backgroundColor: '#131922',
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.12)',
        };
        break;
      case 'danger':
        variantStyle = {
          backgroundColor: colors.danger,
        };
        break;
      case 'ghost':
        variantStyle = {
          backgroundColor: 'transparent',
        };
        break;
    }

    return [base, variantStyle, style || {}];
  };

  const getTextColor = () => {
    switch (variant) {
      case 'primary':
        return '#04131A';
      case 'secondary':
        return '#FFFFFF';
      case 'danger':
        return '#FFFFFF';
      case 'ghost':
        return colors.primary;
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      style={({ pressed }) => getContainerStyle(pressed)}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <View style={styles.contentRow}>
          {icon ? <View style={styles.iconContainer}>{icon}</View> : null}
          <Text
            style={[
              styles.text,
              {
                color: getTextColor(),
                fontSize: size === 'sm' ? typography.sizes.sub : typography.sizes.body,
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: spacing.xs,
  },
  text: {
    fontWeight: typography.fontWeights.bold,
    textAlign: 'center',
  },
});

