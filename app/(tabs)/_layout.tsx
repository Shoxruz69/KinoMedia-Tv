import React from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet, View, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../src/theme/tokens';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 12);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: [
          styles.tabBar,
          {
            bottom: bottomOffset,
            height: Platform.OS === 'ios' ? 62 : 64,
          },
        ],
        tabBarActiveTintColor: colors.cyan,
        tabBarInactiveTintColor: colors.textLiquidMuted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Asosiy',
          tabBarIcon: ({ focused }) => (
            <View style={focused ? styles.activeTabPill : styles.inactiveTabPill}>
              <Ionicons
                name={focused ? 'videocam' : 'videocam-outline'}
                size={20}
                color={focused ? colors.cyan : colors.textLiquidMuted}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Qidiruv',
          tabBarIcon: ({ focused }) => (
            <View style={focused ? styles.activeTabPill : styles.inactiveTabPill}>
              <Ionicons
                name={focused ? 'compass' : 'compass-outline'}
                size={20}
                color={focused ? colors.cyan : colors.textLiquidMuted}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="trailers"
        options={{
          title: 'Treylerlar',
          tabBarIcon: ({ focused }) => (
            <View style={focused ? styles.activeTabPill : styles.inactiveTabPill}>
              <Ionicons
                name={focused ? 'play-circle' : 'play-circle-outline'}
                size={21}
                color={focused ? colors.cyan : colors.textLiquidMuted}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Sevimlilar',
          tabBarIcon: ({ focused }) => (
            <View style={focused ? styles.activeTabPill : styles.inactiveTabPill}>
              <Ionicons
                name={focused ? 'bookmarks' : 'bookmarks-outline'}
                size={19}
                color={focused ? colors.cyan : colors.textLiquidMuted}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ focused }) => (
            <View style={focused ? styles.activeTabPill : styles.inactiveTabPill}>
              <Ionicons
                name={focused ? 'person' : 'person-outline'}
                size={19}
                color={focused ? colors.cyan : colors.textLiquidMuted}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="party"
        options={{
          href: null,
          title: 'Birga',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderRadius: 36,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingBottom: 6,
    paddingTop: 6,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.65,
    shadowRadius: 26,
    elevation: 16,
  },
  tabItem: {
    paddingVertical: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTabPill: {
    backgroundColor: 'rgba(76, 215, 246, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 2,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inactiveTabPill: {
    paddingHorizontal: 12,
    paddingVertical: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.2,
  },
});
