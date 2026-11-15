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
 * Solid Dark Cinema Dock Navigation Bar
 * Background: #0D131C, Border-top: 1px solid rgba(255, 255, 255, 0.08)
 * Active Tab: Electric Cyan #1AD2F3, Inactive Tabs: Muted #8492A6
 * Zero glass bubbles or BlurView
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
        styles.tabBarDock,
        {
          paddingBottom: Math.max(insets.bottom, 8),
          height: 58 + Math.max(insets.bottom, 8),
        },
      ]}
    >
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
              style={styles.tabButton}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={tab.label}
            >
              <View style={styles.tabIconWrap}>
                <Ionicons
                  name={isFocused ? tab.activeIcon : tab.inactiveIcon}
                  size={22}
                  color={isFocused ? '#1AD2F3' : '#8492A6'}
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
  tabBarDock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0D131C',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    zIndex: 100,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 16,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 58,
    width: '100%',
  },
  tabButton: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10.5,
    letterSpacing: 0.2,
    marginTop: 3,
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
