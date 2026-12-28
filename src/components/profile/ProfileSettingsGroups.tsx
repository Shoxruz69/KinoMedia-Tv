import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ProfileSheetType,
  HistoryItemData,
  ConnectedDeviceData,
} from './ProfileHeroCard';

interface ProfileSettingsGroupsProps {
  watchHistory: HistoryItemData[];
  videoQuality: string;
  audioFormat: string;
  frameRate: string;
  appLang: string;
  subSize: string;
  devicesList: ConnectedDeviceData[];
  cacheSize: string;
  isClearingCache: boolean;
  isCacheCleaned: boolean;
  onOpenSheet: (sheet: ProfileSheetType) => void;
  onClearCache: () => void;
  onOpenSupport: () => void;
}

export const ProfileSettingsGroups = React.memo(function ProfileSettingsGroups({
  watchHistory,
  videoQuality,
  audioFormat,
  frameRate,
  appLang,
  subSize,
  devicesList,
  cacheSize,
  isClearingCache,
  isCacheCleaned,
  onOpenSheet,
  onClearCache,
  onOpenSupport,
}: ProfileSettingsGroupsProps) {
  return (
    <>
      {/* Group 1: KINO TAJRIBASI */}
      <View style={styles.sectionBlock}>
        <Text style={styles.sectionHeader}>KINO TAJRIBASI</Text>
        <View style={styles.groupCard}>
          <Pressable
            onPress={() => onOpenSheet('history')}
            style={styles.menuRow}
            accessibilityRole="button"
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconOrb}>
                <Ionicons name="play-circle-outline" size={19} color="#85CED1" />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={styles.rowTitle}>Ko'rish tarixi va davom ettirish</Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  {watchHistory.length > 0
                    ? `Oxirgi: "${watchHistory[0]?.title}" (${watchHistory[0]?.timeText.split(' • ')[0]})`
                    : 'Tomosha tarixi toza'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#E6DCCB" />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => onOpenSheet('quality')}
            style={styles.menuRow}
            accessibilityRole="button"
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconOrb}>
                <Ionicons name="options-outline" size={19} color="#85CED1" />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={styles.rowTitle}>Video va audio sifati</Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  Standart: {videoQuality} • {audioFormat} • {frameRate}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#E6DCCB" />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => onOpenSheet('language')}
            style={styles.menuRow}
            accessibilityRole="button"
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconOrb}>
                <Ionicons name="language-outline" size={19} color="#85CED1" />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={styles.rowTitle}>Til va subtitr sozlamalari</Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  {appLang} • Subtitr: {subSize}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#E6DCCB" />
          </Pressable>
        </View>
      </View>

      {/* Group 2: QURILMALAR VA XAVFSIZLIK */}
      <View style={styles.sectionBlock}>
        <Text style={styles.sectionHeader}>QURILMALAR VA XAVFSIZLIK</Text>
        <View style={styles.groupCard}>
          <Pressable
            onPress={() => onOpenSheet('devices')}
            style={styles.menuRow}
            accessibilityRole="button"
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconOrb}>
                <Ionicons name="tv-outline" size={19} color="#85CED1" />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={styles.rowTitle}>Ulangan qurilmalar</Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  {devicesList.length} ta qurilma faol ({devicesList.map(d => d.name.split(' ')[0]).join(', ')})
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#E6DCCB" />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => onOpenSheet('notifications')}
            style={styles.menuRow}
            accessibilityRole="button"
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconOrb}>
                <Ionicons name="notifications-outline" size={19} color="#85CED1" />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={styles.rowTitle}>Bildirishnomalar</Text>
                <Text style={styles.rowSub}>Premyeralar va tizim xabarlari</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#E6DCCB" />
          </Pressable>
        </View>
      </View>

      {/* Group 3: TIZIM VA XIZMAT */}
      <View style={styles.sectionBlock}>
        <Text style={styles.sectionHeader}>TIZIM VA XIZMAT</Text>
        <View style={styles.groupCard}>
          <View style={styles.menuRow}>
            <View style={styles.rowLeft}>
              <View style={styles.iconOrb}>
                <Ionicons name="trash-outline" size={19} color="#85CED1" />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={styles.rowTitle}>Ilova keshi va vaqtinchalik fayllar</Text>
                <Text style={styles.rowSub}>Hozirda band: {cacheSize}</Text>
              </View>
            </View>

            <Pressable
              onPress={onClearCache}
              disabled={isClearingCache || isCacheCleaned}
              style={[
                styles.cacheBtn,
                isCacheCleaned && styles.cacheBtnCleaned,
              ]}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.cacheBtnText,
                  isCacheCleaned && styles.cacheBtnCleanedText,
                ]}
              >
                {isClearingCache ? 'Tozalanmoqda...' : isCacheCleaned ? 'Toza ✓' : 'Tozalash'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.divider} />

          <Pressable
            onPress={onOpenSupport}
            style={styles.menuRow}
            accessibilityRole="button"
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconOrb}>
                <Ionicons name="headset-outline" size={19} color="#85CED1" />
              </View>
              <View style={styles.rowTextCol}>
                <View style={styles.inlineTitleRow}>
                  <Text style={styles.rowTitle}>24/7 Qo'llab-quvvatlash</Text>
                  <View style={styles.onlineBadge}>
                    <Text style={styles.onlineBadgeText}>ONLINE</Text>
                  </View>
                </View>
                <Text style={styles.rowSub}>@kinomedia_support_bot</Text>
              </View>
            </View>
            <Ionicons name="open-outline" size={16} color="#E6DCCB" />
          </Pressable>

          <View style={styles.divider} />

          <View style={styles.menuRow}>
            <View style={styles.rowLeft}>
              <View style={styles.iconOrb}>
                <Ionicons name="information-circle-outline" size={19} color="#85CED1" />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={styles.rowTitle}>KinoMedia Tv ilova versiyasi</Text>
                <Text style={styles.rowSub}>v4.2.0 (Editorial Magazine Edition)</Text>
              </View>
            </View>
            <View style={styles.updatedPill}>
              <Text style={styles.updatedPillText}>Yangilangan</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Logout Button & Legal Footer */}
      <View style={styles.logoutWrap}>
        <Pressable
          onPress={() => onOpenSheet('logout')}
          style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.85 }]}
          accessibilityRole="button"
        >
          <Ionicons name="log-out-outline" size={19} color="#F87171" />
          <Text style={styles.logoutText}>Akkauntdan xavfsiz chiqish</Text>
        </Pressable>
        <Text style={styles.legalText}>
          KinoMedia Tv Inc. • Toshkent, O'zbekiston • Maxfiylik kelishuvi
        </Text>
      </View>
    </>
  );
});

const styles = StyleSheet.create({
  sectionBlock: {
    gap: 8,
  },
  sectionHeader: {
    color: '#4A1923',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    paddingHorizontal: 4,
  },
  groupCard: {
    backgroundColor: '#6B1F2E',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconOrb: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextCol: {
    flex: 1,
    gap: 2,
  },
  inlineTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowTitle: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '700',
  },
  rowSub: {
    color: '#E6DCCB',
    fontSize: 11.5,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(230, 220, 203, 0.16)',
    marginHorizontal: 14,
  },
  cacheBtn: {
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.42)',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  cacheBtnCleaned: {
    borderColor: 'rgba(52, 211, 153, 0.45)',
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
  },
  cacheBtnText: {
    color: '#85CED1',
    fontSize: 12,
    fontWeight: '700',
  },
  cacheBtnCleanedText: {
    color: '#34D399',
  },
  onlineBadge: {
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.45)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  onlineBadgeText: {
    color: '#34D399',
    fontSize: 9,
    fontWeight: '800',
  },
  updatedPill: {
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.42)',
    borderRadius: 9999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  updatedPillText: {
    color: '#85CED1',
    fontSize: 10.5,
    fontWeight: '700',
  },
  logoutWrap: {
    gap: 12,
    marginTop: 4,
  },
  logoutBtn: {
    height: 50,
    borderRadius: 16,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    color: '#FCA5A5',
    fontSize: 14,
    fontWeight: '700',
  },
  legalText: {
    color: '#4A1923',
    fontSize: 11,
    textAlign: 'center',
  },
});
