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
    activeIcon: 'home',
    inactiveIcon: 'home-outline',
  },
  {
    name: 'search',
    label: 'Qidiruv',
    activeIcon: 'search',
    inactiveIcon: 'search-outline',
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
    activeIcon: 'heart',
    inactiveIcon: 'heart-outline',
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
        colors={['rgba(255, 255, 255, 0.30)', 'rgba(255, 255, 255, 0.10)']}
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

          {/* Pure Colorless Translucent Surface Tint */}
          <LinearGradient
            colors={[
              'rgba(255, 255, 255, 0.08)',
              'rgba(255, 255, 255, 0.03)',
            ]}
            style={StyleSheet.absoluteFill}
          />

          {/* Top Specular Crest Line */}
          <View style={styles.specularTopLine} />

          {/* Animated Soft Cyan Glow Orb behind active icon */}
          <Animated.View
            style={[
              styles.activeCyanGlowOrb,
              { width: 42, left: (TAB_WIDTH - 42) / 2 },
              lensAnimatedStyle,
            ]}
            pointerEvents="none"
          >
            <LinearGradient
              colors={['rgba(25, 211, 243, 0.32)', 'rgba(25, 211, 243, 0.10)', 'transparent']}
              style={styles.glowCircleInner}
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
                      size={22}
                      color={isFocused ? '#19D3F3' : 'rgba(255, 255, 255, 0.65)'}
                      style={isFocused ? styles.activeIconGlow : undefined}
                    />
                    {tab.name === 'trailers' && (
                      <View style={[styles.yangiBadge, isFocused && styles.yangiBadgeActive]}>
                        <Text
                          style={[
                            styles.yangiBadgeText,
                            isFocused && styles.yangiBadgeTextActive,
                          ]}
                        >
                          YANGI
                        </Text>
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
    height: 64,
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
    backgroundColor: 'rgba(10, 16, 26, 0.55)',
  },
  specularTopLine: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    zIndex: 5,
  },
  activeCyanGlowOrb: {
    position: 'absolute',
    top: 6,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
  },
  glowCircleInner: {
    width: 42,
    height: 42,
    borderRadius: 21,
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
    paddingVertical: 5,
  },
  tabIconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconGlow: {
    shadowColor: '#19D3F3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 8,
  },
  yangiBadge: {
    position: 'absolute',
    top: -6,
    right: -14,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.30)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 9999,
  },
  yangiBadgeActive: {
    backgroundColor: 'rgba(25, 211, 243, 0.20)',
    borderColor: 'rgba(25, 211, 243, 0.50)',
  },
  yangiBadgeText: {
    fontSize: 7.5,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.4,
  },
  yangiBadgeTextActive: {
    color: '#19D3F3',
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#19D3F3',
    fontWeight: '700',
  },
  tabLabelInactive: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontWeight: '500',
  },
});
