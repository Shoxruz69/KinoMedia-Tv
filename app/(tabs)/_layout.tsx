import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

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
    label: 'Kashf',
    activeIcon: 'search',
    inactiveIcon: 'search-outline',
  },
  {
    name: 'trailers',
    label: 'Trailer',
    activeIcon: 'play-circle',
    inactiveIcon: 'play-circle-outline',
  },
  {
    name: 'favorites',
    label: 'Sevimli',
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

/**
 * Transparent Liquid Glass Bottom Navigation Bar
 * Floating crystal pill: rounded-full, mx-3 mb-3
 * BlurView intensity: 45, low-alpha glass fill rgba(255, 255, 255, 0.06), 1px solid rgba(255, 255, 255, 0.24)
 * Top inner specular highlight: rgba(255, 255, 255, 0.45)
 * Active Tab: Electric Cyan #1AD2F3 with subtle glow, Inactive Tabs: Muted silver-gray rgba(255, 255, 255, 0.65)
 */
function LiquidGlassTabBar({ state, navigation }: any) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const activeRouteName = state?.routes?.[state?.index]?.name;
  const currentTabIdx = TABS.findIndex(t => t.name === activeRouteName);
  const activeIndex = currentTabIdx >= 0 ? currentTabIdx : 0;

  return (
    <View
      style={[
        styles.floatingDock,
        {
          bottom: Math.max(insets.bottom, 12),
        },
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.glassCapsule}>
        <BlurView
          intensity={Platform.OS === 'ios' ? 45 : 30}
          tint="dark"
          style={styles.blurView}
        >
          {/* Top Inner Specular Highlight */}
          <View style={styles.topSpecularHighlight} />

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
                    // ignore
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
                  style={({ pressed }) => [
                    styles.tabButton,
                    pressed && styles.tabButtonPressed,
                  ]}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isFocused }}
                  accessibilityLabel={tab.label}
                >
                  <View
                    style={[
                      styles.tabIconWrap,
                      isFocused && styles.tabIconWrapActive,
                    ]}
                  >
                    <Ionicons
                      name={isFocused ? tab.activeIcon : tab.inactiveIcon}
                      size={22}
                      color={isFocused ? '#1AD2F3' : 'rgba(255, 255, 255, 0.65)'}
                    />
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
        </BlurView>
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={props => <LiquidGlassTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Asosiy' }} />
      <Tabs.Screen name="search" options={{ title: 'Kashf' }} />
      <Tabs.Screen name="trailers" options={{ title: 'Trailer' }} />
      <Tabs.Screen name="favorites" options={{ title: 'Sevimli' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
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
  floatingDock: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassCapsule: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 36,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.65,
    shadowRadius: 36,
    elevation: 20,
  },
  blurView: {
    width: '100%',
    paddingVertical: 5,
  },
  topSpecularHighlight: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 1,
    opacity: 0.85,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 52,
    width: '100%',
  },
  tabButton: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  tabButtonPressed: {
    transform: [{ scale: 0.92 }],
  },
  tabIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapActive: {
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 8,
    elevation: 5,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#1AD2F3',
    fontWeight: '700',
  },
  tabLabelInactive: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontWeight: '500',
  },
});
