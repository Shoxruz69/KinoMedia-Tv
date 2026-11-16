import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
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
 * Solid Dark Bottom Navigation Dock (#0D131C)
 * Full-width anchored dock (zero liquid glass, zero floating pill)
 * Active Tab: Electric Cyan #1AD2F3, bold text, filled icon (no background glow/pill)
 * Inactive Tabs: Muted cool gray #8492A6
 */
function SolidDarkTabBar({ state, navigation }: any) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const activeRouteName = state?.routes?.[state?.index]?.name;
  const currentTabIdx = TABS.findIndex(t => t.name === activeRouteName);
  const activeIndex = currentTabIdx >= 0 ? currentTabIdx : 0;

  return (
    <View
      style={[
        styles.bottomNavDock,
        {
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      <View style={styles.tabsRow}>
        {TABS.map((tab, idx) => {
          const isFocused = idx === activeIndex;

          const onPress = () => {
            try {
              void Haptics.selectionAsync();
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
              <Ionicons
                name={isFocused ? tab.activeIcon : tab.inactiveIcon}
                size={22}
                color={isFocused ? '#1AD2F3' : '#8492A6'}
              />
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
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={props => <SolidDarkTabBar {...props} />}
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
  bottomNavDock: {
    backgroundColor: '#0D131C',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: 8,
    paddingHorizontal: 12,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 48,
    width: '100%',
  },
  tabButton: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabButtonPressed: {
    transform: [{ scale: 0.94 }],
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: '#1AD2F3',
    fontWeight: '700',
  },
  tabLabelInactive: {
    color: '#8492A6',
    fontWeight: '500',
  },
});
