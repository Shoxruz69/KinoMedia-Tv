import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { colors, radii, spacing } from '../theme/tokens';

export interface SkeletonProps {
  width: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({
  width,
  height,
  borderRadius = radii.sm,
  style,
}: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function MovieCardSkeleton({ width = 120, height = 176 }: { width?: number; height?: number }) {
  return (
    <View style={{ width, marginRight: 10 }}>
      <Skeleton width={width} height={height} borderRadius={16} />
      <Skeleton width="85%" height={12} style={{ marginTop: 6 }} />
    </View>
  );
}

export function RowSkeleton() {
  return (
    <View style={{ marginVertical: spacing.sm }}>
      <Skeleton width={160} height={20} style={{ marginHorizontal: spacing.md, marginBottom: spacing.xs }} />
      <View style={{ flexDirection: 'row', paddingLeft: spacing.md }}>
        <MovieCardSkeleton />
        <MovieCardSkeleton />
        <MovieCardSkeleton />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.surfaceHigh,
  },
});

