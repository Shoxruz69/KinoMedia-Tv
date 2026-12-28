import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import {
  ProfileSheetType,
  DownloadItemData,
  HistoryItemData,
  ConnectedDeviceData,
} from './ProfileHeroCard';

interface ProfileSheetsModalProps {
  activeSheet: ProfileSheetType;
  bottomInset: number;
  watchHistory: HistoryItemData[];
  downloadList: DownloadItemData[];
  totalDownloadGbFormatted: string;
  devicesList: ConnectedDeviceData[];
  videoQuality: string;
  audioFormat: string;
  frameRate: string;
  appLang: string;
  subLang: string;
  subSize: string;
  onClose: () => void;
  onOpenMovie: (movieId: string) => void;
  onClearHistory: () => void;
  onRemoveDownload: (id: string) => void;
  onClearAllDownloads: () => void;
  onSetVideoQuality: (val: string) => void;
  onSetAudioFormat: (val: string) => void;
  onSetFrameRate: (val: string) => void;
  onSetAppLang: (val: string) => void;
  onSetSubLang: (val: string) => void;
  onSetSubSize: (val: string) => void;
  onRemoveDevice: (id: string) => void;
  onLogoutOtherDevices: () => void;
  onConfirmLogout: () => void;
}

export const ProfileSheetsModal = React.memo(function ProfileSheetsModal({
  activeSheet,
  bottomInset,
  watchHistory,
  downloadList,
  totalDownloadGbFormatted,
  devicesList,
  videoQuality,
  audioFormat,
  frameRate,
  appLang,
  subLang,
  subSize,
  onClose,
  onOpenMovie,
  onClearHistory,
  onRemoveDownload,
  onClearAllDownloads,
  onSetVideoQuality,
  onSetAudioFormat,
  onSetFrameRate,
  onSetAppLang,
  onSetSubLang,
  onSetSubSize,
  onRemoveDevice,
  onLogoutOtherDevices,
  onConfirmLogout,
}: ProfileSheetsModalProps) {
  const renderOption = (
    label: string,
    desc: string,
    selected: boolean,
    onPress: () => void
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[styles.optionRow, selected && styles.optionRowActive]}
      accessibilityRole="button"
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.optionTitle, selected && styles.optionTitleActive]}>
          {label}
        </Text>
        <Text style={styles.optionDesc}>{desc}</Text>
      </View>
      <Ionicons
        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
        size={20}
        color={selected ? '#85CED1' : '#E6DCCB'}
      />
    </Pressable>
  );

  return (
    <>
      {/* Main Solid #111822 Bottom Sheet Modal */}
      <Modal
        visible={activeSheet !== null && activeSheet !== 'logout'}
        transparent={true}
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.backdropBottom}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <View
            style={[
              styles.sheetBox,
              { paddingBottom: Math.max(bottomInset, 16) + 10 },
            ]}
          >
            <View style={styles.handle} />

            {activeSheet === 'history' && (
              <View style={styles.sheetWrap}>
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sheetTitle}>Ko'rish tarixi</Text>
                    <Text style={styles.sheetSub}>
                      {watchHistory.length > 0
                        ? `${watchHistory.length} ta film tomosha qilinmoqda`
                        : "Tomosha qilingan filmlar yo'q"}
                    </Text>
                  </View>
                  <Pressable onPress={onClose} style={styles.closeBtn}>
                    <Ionicons name="close" size={19} color="#FFFFFF" />
                  </Pressable>
                </View>

                <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
                  {watchHistory.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Ionicons name="time-outline" size={40} color="#64748B" />
                      <Text style={styles.emptyTitle}>Tarix tozalangan</Text>
                    </View>
                  ) : (
                    watchHistory.map(item => (
                      <View key={item.id} style={styles.mediaCard}>
                        <Image
                          source={item.image}
                          style={styles.mediaThumb}
                          contentFit="cover"
                          cachePolicy="memory-disk"
                        />
                        <View style={{ flex: 1, gap: 4 }}>
                          <Text style={styles.mediaTitle} numberOfLines={1}>
                            {item.title}
                          </Text>
                          <Text style={styles.mediaSub}>{item.timeText}</Text>
                          <View style={styles.progressTrack}>
                            <View
                              style={[
                                styles.progressFill,
                                { width: `${item.progressPercent}%` },
                              ]}
                            />
                          </View>
                        </View>
                        <Pressable
                          onPress={() => onOpenMovie(item.movieId)}
                          style={styles.playOrb}
                          accessibilityLabel="Davom ettirish"
                        >
                          <Ionicons name="play" size={16} color="#240B11" />
                        </Pressable>
                      </View>
                    ))
                  )}
                </ScrollView>

                {watchHistory.length > 0 && (
                  <Pressable onPress={onClearHistory} style={styles.dangerBtn}>
                    <Ionicons name="trash-outline" size={16} color="#FCA5A5" />
                    <Text style={styles.dangerBtnText}>Tarixni tozalash</Text>
                  </Pressable>
                )}
              </View>
            )}

            {activeSheet === 'downloads' && (
              <View style={styles.sheetWrap}>
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sheetTitle}>Oflayn yuklanmalar</Text>
                    <Text style={styles.sheetSub}>
                      {downloadList.length > 0
                        ? `${downloadList.length} ta film • ${totalDownloadGbFormatted} band`
                        : "Yuklangan videolar yo'q"}
                    </Text>
                  </View>
                  <Pressable onPress={onClose} style={styles.closeBtn}>
                    <Ionicons name="close" size={19} color="#FFFFFF" />
                  </Pressable>
                </View>

                <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
                  {downloadList.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Ionicons name="cloud-download-outline" size={40} color="#64748B" />
                      <Text style={styles.emptyTitle}>Yuklangan filmlar yo'q</Text>
                    </View>
                  ) : (
                    downloadList.map(item => (
                      <View key={item.id} style={styles.mediaCard}>
                        <Image
                          source={item.image}
                          style={styles.mediaThumb}
                          contentFit="cover"
                          cachePolicy="memory-disk"
                        />
                        <View style={{ flex: 1, gap: 4 }}>
                          <Text style={styles.mediaTitle} numberOfLines={1}>
                            {item.title}
                          </Text>
                          <Text style={styles.mediaSub}>
                            {item.quality} • {item.size} • {item.duration}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 6 }}>
                          <Pressable
                            onPress={() => onOpenMovie(item.movieId)}
                            style={styles.playOrb}
                          >
                            <Ionicons name="play" size={16} color="#240B11" />
                          </Pressable>
                          <Pressable
                            onPress={() => onRemoveDownload(item.id)}
                            style={styles.deleteOrb}
                          >
                            <Ionicons name="trash-outline" size={16} color="#FCA5A5" />
                          </Pressable>
                        </View>
                      </View>
                    ))
                  )}
                </ScrollView>

                {downloadList.length > 0 && (
                  <Pressable onPress={onClearAllDownloads} style={styles.dangerBtn}>
                    <Ionicons name="trash-outline" size={16} color="#FCA5A5" />
                    <Text style={styles.dangerBtnText}>Barcha yuklanmalarni tozalash</Text>
                  </Pressable>
                )}
              </View>
            )}

            {activeSheet === 'quality' && (
              <View style={styles.sheetWrap}>
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sheetTitle}>Video va audio sifati</Text>
                    <Text style={styles.sheetSub}>Tasvir va tovush parametrlari</Text>
                  </View>
                  <Pressable onPress={onClose} style={styles.closeBtn}>
                    <Ionicons name="close" size={19} color="#FFFFFF" />
                  </Pressable>
                </View>

                <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
                  <Text style={styles.groupLabel}>VIDEO SIFATI</Text>
                  {[
                    { val: '4K HDR', desc: 'Eng tiniq tasvir va Dolby Vision' },
                    { val: '1080p', desc: 'Standart Full HD yuqori tezlik' },
                    { val: '720p', desc: 'Trafikni tejash rejimi' },
                    { val: 'Avtomatik', desc: 'Internet tezligiga moslashuvchi' },
                  ].map(opt =>
                    renderOption(opt.val, opt.desc, videoQuality === opt.val, () =>
                      onSetVideoQuality(opt.val)
                    )
                  )}

                  <Text style={styles.groupLabel}>AUDIO FORMATI</Text>
                  {[
                    { val: 'Dolby Atmos', desc: '3D fazoviy kinoteatr tovushi' },
                    { val: '5.1 Surround', desc: "Ko'p kanalli toza akustika" },
                    { val: 'Stereo', desc: 'Quloqchinlar uchun' },
                  ].map(opt =>
                    renderOption(opt.val, opt.desc, audioFormat === opt.val, () =>
                      onSetAudioFormat(opt.val)
                    )
                  )}

                  <Text style={styles.groupLabel}>CHASTOTA (FPS)</Text>
                  {[
                    { val: '60 fps', desc: 'Silliq harakat' },
                    { val: 'Standart (24 fps)', desc: 'Klassik kino standarti' },
                  ].map(opt =>
                    renderOption(opt.val, opt.desc, frameRate === opt.val, () =>
                      onSetFrameRate(opt.val)
                    )
                  )}
                </ScrollView>

                <Pressable onPress={onClose} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Saqlash va Tayyor</Text>
                </Pressable>
              </View>
            )}

            {activeSheet === 'language' && (
              <View style={styles.sheetWrap}>
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sheetTitle}>Til va subtitr sozlamalari</Text>
                    <Text style={styles.sheetSub}>Interfeys, dublyaj va subtitrlar</Text>
                  </View>
                  <Pressable onPress={onClose} style={styles.closeBtn}>
                    <Ionicons name="close" size={19} color="#FFFFFF" />
                  </Pressable>
                </View>

                <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
                  <Text style={styles.groupLabel}>ILOVA VA DUBLYAJ TILI</Text>
                  {[
                    { val: "O'zbekcha (PRO dublyaj)", desc: '6-ovozli professional dublyaj' },
                    { val: 'Русский', desc: 'Дубляж и интерфейс' },
                    { val: 'English', desc: 'Original audio and UI' },
                  ].map(opt =>
                    renderOption(opt.val, opt.desc, appLang === opt.val, () =>
                      onSetAppLang(opt.val)
                    )
                  )}

                  <Text style={styles.groupLabel}>STANDART SUBTITR</Text>
                  {[
                    { val: "O'zbekcha", desc: "O'zbekcha subtitrlar" },
                    { val: 'Русский', desc: 'Русские субтитры' },
                    { val: "Yo'q (O'chiq)", desc: 'Subtitrsiz tomosha' },
                  ].map(opt =>
                    renderOption(opt.val, opt.desc, subLang === opt.val, () =>
                      onSetSubLang(opt.val)
                    )
                  )}

                  <Text style={styles.groupLabel}>SUBTITR O'LCHAMI</Text>
                  {[
                    { val: 'Kichik', desc: 'Ixcham matn' },
                    { val: "O'rta", desc: 'Tavsiya etilgan' },
                    { val: 'Katta', desc: 'Katta shrift' },
                  ].map(opt =>
                    renderOption(opt.val, opt.desc, subSize === opt.val, () =>
                      onSetSubSize(opt.val)
                    )
                  )}
                </ScrollView>

                <Pressable onPress={onClose} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Tayyor</Text>
                </Pressable>
              </View>
            )}

            {activeSheet === 'devices' && (
              <View style={styles.sheetWrap}>
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sheetTitle}>Ulangan qurilmalar</Text>
                    <Text style={styles.sheetSub}>Faol seanslar ro'yxati</Text>
                  </View>
                  <Pressable onPress={onClose} style={styles.closeBtn}>
                    <Ionicons name="close" size={19} color="#FFFFFF" />
                  </Pressable>
                </View>

                <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
                  {devicesList.map(dev => (
                    <View key={dev.id} style={styles.mediaCard}>
                      <View style={styles.devIcon}>
                        <Ionicons name={dev.icon} size={20} color="#85CED1" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.mediaTitle}>{dev.name}</Text>
                        <Text style={styles.mediaSub}>{dev.subtitle}</Text>
                      </View>
                      {!dev.isCurrent && (
                        <Pressable
                          onPress={() => onRemoveDevice(dev.id)}
                          style={styles.removeDevBtn}
                        >
                          <Text style={styles.removeDevText}>Chiqarish</Text>
                        </Pressable>
                      )}
                    </View>
                  ))}
                </ScrollView>

                {devicesList.length > 1 && (
                  <Pressable onPress={onLogoutOtherDevices} style={styles.dangerBtn}>
                    <Ionicons name="log-out-outline" size={16} color="#FCA5A5" />
                    <Text style={styles.dangerBtnText}>
                      Barcha boshqa qurilmalardan chiqish
                    </Text>
                  </Pressable>
                )}
              </View>
            )}

            {activeSheet === 'plans' && (
              <View style={styles.sheetWrap}>
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sheetTitle}>KinoMedia PRO Obunasi</Text>
                    <Text style={styles.sheetSub}>4K HDR, AI dublyaj va oflayn yuklash</Text>
                  </View>
                  <Pressable onPress={onClose} style={styles.closeBtn}>
                    <Ionicons name="close" size={19} color="#FFFFFF" />
                  </Pressable>
                </View>

                <View style={styles.planCard}>
                  <View style={styles.planHeader}>
                    <Text style={styles.mediaTitle}>1 Oylik Standart PRO</Text>
                    <Text style={styles.planPrice}>39,000 so'm</Text>
                  </View>
                  <Text style={styles.mediaSub}>
                    4K Ultra HD • 4 ta qurilma • Oflayn yuklab olish
                  </Text>
                </View>

                <View style={[styles.planCard, styles.planCardActive]}>
                  <View style={styles.planHeader}>
                    <Text style={styles.mediaTitle}>1 Yillik VIP (-35%)</Text>
                    <Text style={styles.planPrice}>299,000 so'm</Text>
                  </View>
                  <Text style={styles.mediaSub}>
                    Barcha premyeralar • Cheksiz yuklash • 4 oy bepul
                  </Text>
                </View>

                <Pressable onPress={onClose} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Obunani faollashtirish</Text>
                </Pressable>
              </View>
            )}

            {activeSheet === 'notifications' && (
              <View style={styles.sheetWrap}>
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sheetTitle}>Bildirishnomalar</Text>
                    <Text style={styles.sheetSub}>Premyeralar va tizim xabarlari</Text>
                  </View>
                  <Pressable onPress={onClose} style={styles.closeBtn}>
                    <Ionicons name="close" size={19} color="#FFFFFF" />
                  </Pressable>
                </View>

                <View style={styles.mediaCard}>
                  <View style={styles.devIcon}>
                    <Ionicons name="sparkles" size={18} color="#85CED1" />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.mediaTitle}>Yangi film: Gladiator II</Text>
                    <Text style={styles.mediaSub}>
                      6-ovozli AI dublyaj va 4K HDR sifatda premyera qilindi!
                    </Text>
                  </View>
                </View>

                <Pressable onPress={onClose} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>O'qilgan deb belgilash</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Solid #111822 Logout Confirmation Modal */}
      <Modal
        visible={activeSheet === 'logout'}
        transparent={true}
        animationType="fade"
        onRequestClose={onClose}
      >
        <View style={styles.backdropCenter}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <View style={styles.logoutDialog}>
            <View style={styles.logoutIcon}>
              <Ionicons name="log-out-outline" size={26} color="#F87171" />
            </View>
            <Text style={styles.logoutTitle}>Akkauntdan xavfsiz chiqish</Text>
            <Text style={styles.logoutDesc}>
              Haqiqatan ham hisobingizdan chiqmoqchimisiz? Oflayn yuklanmalar qurilmada saqlanib qoladi.
            </Text>
            <View style={styles.logoutActions}>
              <Pressable onPress={onClose} style={styles.cancelBtn}>
                <Text style={styles.cancelBtnText}>Bekor qilish</Text>
              </Pressable>
              <Pressable onPress={onConfirmLogout} style={styles.confirmBtn}>
                <Text style={styles.confirmBtnText}>Chiqish</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
});

const styles = StyleSheet.create({
  backdropBottom: {
    flex: 1,
    backgroundColor: 'rgba(36, 11, 17, 0.72)',
    justifyContent: 'flex-end',
  },
  sheetBox: {
    backgroundColor: '#6B1F2E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    paddingHorizontal: 18,
    paddingTop: 12,
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(230, 220, 203, 0.35)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetWrap: {
    gap: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sheetTitle: {
    color: '#F6EFE4',
    fontSize: 18,
    fontWeight: '800',
  },
  sheetSub: {
    color: '#E6DCCB',
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollList: {
    maxHeight: 360,
  },
  groupLabel: {
    color: '#E6DCCB',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 10,
    marginBottom: 6,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(230, 220, 203, 0.16)',
    borderRadius: 13,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },
  optionRowActive: {
    borderColor: '#85CED1',
    backgroundColor: '#541622',
  },
  optionTitle: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '700',
  },
  optionTitleActive: {
    color: '#85CED1',
  },
  optionDesc: {
    color: '#E6DCCB',
    fontSize: 11.5,
    marginTop: 2,
  },
  mediaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(230, 220, 203, 0.16)',
    borderRadius: 14,
    padding: 10,
    marginBottom: 8,
  },
  mediaThumb: {
    width: 58,
    height: 44,
    borderRadius: 8,
  },
  mediaTitle: {
    color: '#F6EFE4',
    fontSize: 13.5,
    fontWeight: '700',
  },
  mediaSub: {
    color: '#E6DCCB',
    fontSize: 11.5,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(230, 220, 203, 0.22)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#85CED1',
  },
  playOrb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteOrb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#4A1923',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  devIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#6B1F2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeDevBtn: {
    backgroundColor: '#4A1923',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  removeDevText: {
    color: '#FCA5A5',
    fontSize: 11.5,
    fontWeight: '700',
  },
  planCard: {
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(230, 220, 203, 0.16)',
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  planCardActive: {
    borderColor: '#85CED1',
    backgroundColor: '#541622',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planPrice: {
    color: '#85CED1',
    fontSize: 15,
    fontWeight: '800',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 30,
    gap: 8,
  },
  emptyTitle: {
    color: '#E6DCCB',
    fontSize: 14,
    fontWeight: '600',
  },
  primaryBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#240B11',
    fontSize: 14,
    fontWeight: '800',
  },
  dangerBtn: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dangerBtnText: {
    color: '#FCA5A5',
    fontSize: 13.5,
    fontWeight: '700',
  },
  backdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(36, 11, 17, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoutDialog: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#6B1F2E',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  logoutIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutTitle: {
    color: '#F6EFE4',
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  logoutDesc: {
    color: '#E6DCCB',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  logoutActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(230, 220, 203, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: '#F6EFE4',
    fontSize: 13.5,
    fontWeight: '700',
  },
  confirmBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
});
