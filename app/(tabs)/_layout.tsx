import React, { useEffect } from 'react';
import { Tabs, useRouter } from 'expo-router';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../src/theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_BAR_INSET = 12;
const TAB_BAR_WIDTH = SCREEN_WIDTH - TAB_BAR_INSET * 2;
const TAB_COUNT = 5;
const TAB_WIDTH = TAB_BAR_WIDTH / TAB_COUNT;

interface TabConfig {
  name: string;
  label: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
}

const TABS: TabConfig[] = [
  {
    name: 'index',
    label: 'Asosiy',
    activeIcon: 'film',
    inactiveIcon: 'film-outline',
  },
  {
    name: 'search',
    label: 'Qidiruv',
    activeIcon: 'compass',
    inactiveIcon: 'compass-outline',
  },
  {
    name: 'trailers',
    label: 'Treylerlar',
    activeIcon: 'play-circle',
    inactiveIcon: 'play-circle-outline',
  },
  {
    name: 'favorites',
    label: 'Sevimlilar',
    activeIcon: 'bookmarks',
    inactiveIcon: 'bookmarks-outline',
  },
  {
    name: 'profile',
    label: 'Profil',
    activeIcon: 'person',
    inactiveIcon: 'person-outline',
  },
];

function FloatingGlassTabBar({ state, navigation }: any) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 12);

  const lensTranslateX = useSharedValue(0);

  // Find active index among our 5 rendered tabs
  const activeRouteName = state?.routes?.[state?.index]?.name;
  const currentTabIdx = TABS.findIndex(t => t.name === activeRouteName);
  const activeIndex = currentTabIdx >= 0 ? currentTabIdx : 0;

  useEffect(() => {
    lensTranslateX.value = withSpring(activeIndex * TAB_WIDTH, {
      damping: 18,
      stiffness: 160,
      mass: 0.8,
    });
  }, [activeIndex, lensTranslateX]);

  const lensAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: lensTranslateX.value }],
  }));

  return (
    <View
      style={[
        styles.tabBarWrapper,
        {
          bottom: bottomOffset,
          width: TAB_BAR_WIDTH,
          left: TAB_BAR_INSET,
        },
      ]}
      pointerEvents="box-none"
    >
      {/* 1px Gradient Rim Container */}
      <LinearGradient
        colors={['rgba(255, 255, 255, 0.40)', 'rgba(6, 182, 212, 0.20)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.rimGradient}
      >
        <View style={styles.glassInner}>
          {/* Real Blur Backdrop */}
          <BlurView
            intensity={Platform.OS === 'ios' ? 75 : 85}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />

          {/* Deep Translucent Surface Tint */}
          <LinearGradient
            colors={[
              'rgba(15, 25, 45, 0.75)',
              'rgba(10, 14, 26, 0.88)',
            ]}
            style={StyleSheet.absoluteFill}
          />

          {/* Top Specular Crest Line */}
          <View style={styles.specularTopLine} />

          {/* Spring-Animated Sliding Lens Capsule */}
          <Animated.View
            style={[
              styles.slidingLens,
              { width: TAB_WIDTH - 8, left: 4 },
              lensAnimatedStyle,
            ]}
          >
            <LinearGradient
              colors={['rgba(76, 215, 246, 0.28)', 'rgba(6, 182, 212, 0.12)']}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>

          {/* 5 Tabs */}
          <View style={styles.tabsRow}>
            {TABS.map((tab, idx) => {
              const isFocused = idx === activeIndex;

              const onPress = () => {
                try {
                  Haptics.selectionAsync();
                } catch {
                  // fallback
                }

                let defaultPrevented = false;
                if (navigation && typeof navigation.emit === 'function') {
                  try {
                    const route = state?.routes?.find((r: any) => r.name === tab.name);
                    const event = navigation.emit({
                      type: 'tabPress',
                      target: route?.key,
                      canPreventDefault: true,
                    });
                    defaultPrevented = !!event?.defaultPrevented;
                  } catch {
                    // ignore navigation emit error
                  }
                }

                if (!isFocused && !defaultPrevented) {
                  if (navigation && typeof navigation.navigate === 'function') {
                    navigation.navigate(tab.name);
                  } else {
                    const path = tab.name === 'index' ? '/(tabs)' : `/(tabs)/${tab.name}`;
                    router.push(path as any);
                  }
                }
              };

              return (
                <Pressable
                  key={tab.name}
                  onPress={onPress}
                  style={styles.tabButton}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isFocused }}
                  accessibilityLabel={tab.label}
                >
                  <View style={styles.tabIconWrap}>
                    <Ionicons
                      name={isFocused ? tab.activeIcon : tab.inactiveIcon}
                      size={20}
                      color={isFocused ? colors.cyan : colors.onSurfaceVariant}
                    />
                    {tab.name === 'trailers' && (
                      <View style={styles.yangiBadge}>
                        <Text style={styles.yangiBadgeText}>YANGI</Text>
                      </View>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.tabLabel,
                      isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
                    ]}
                    numberOfLines={1}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={props => <FloatingGlassTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="search" />
      <Tabs.Screen name="trailers" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen
        name="party"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    height: 62,
    zIndex: 100,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.75,
    shadowRadius: 40,
    elevation: 20,
  },
  rimGradient: {
    padding: 1,
    borderRadius: 9999,
    width: '100%',
    height: '100%',
  },
  glassInner: {
    width: '100%',
    height: '100%',
    borderRadius: 9999,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  specularTopLine: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.50)',
    zIndex: 5,
  },
  slidingLens: {
    position: 'absolute',
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.55)',
    overflow: 'hidden',
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
    width: '100%',
    zIndex: 10,
  },
  tabButton: {
    width: TAB_WIDTH,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabIconWrap: {
    position: 'relative',
    alignItems: 'center',
  },
  yangiBadge: {
    position: 'absolute',
    top: -6,
    right: -13,
    backgroundColor: colors.cyan,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 9999,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 3,
  },
  yangiBadgeText: {
    fontSize: 7.5,
    fontWeight: '900',
    color: '#0a0e1a',
    letterSpacing: 0.4,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  tabLabelActive: {
    color: colors.primaryFixed,
    fontWeight: '700',
  },
  tabLabelInactive: {
    color: colors.onSurfaceVariant,
    fontWeight: '500',
  },
});
