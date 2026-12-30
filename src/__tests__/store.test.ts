jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('expo-constants', () => ({
  default: {
    expoConfig: null,
  },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
}));

import { useAppStore } from '../store';
import {
  formatOfflineStorage,
  formatRemainingTime,
  formatWatchDuration,
  getSubscriptionSummary,
  getTotalDownloadBytes,
  getTotalWatchedSeconds,
  getViewerRank,
} from '../utils/userStats';

describe('Zustand AppStore', () => {
  beforeEach(() => {
    useAppStore.setState({
      user: null,
      profiles: [],
      activeProfile: null,
      watchlist: [],
      favorites: [],
      downloads: [],
      watchProgress: {},
      settings: {
        language: 'uz',
        dataSaver: false,
        wifiOnlyDownloads: true,
        autoplayNext: true,
        defaultSubtitleLang: 'uz',
        notificationsEnabled: true,
        watchlistReminders: true,
      },
    });
  });

  test('manages user state and profiles', () => {
    const user = {
      id: 'u1',
      phone: '+998901234567',
      isPremium: false,
    };
    useAppStore.getState().setUser(user);
    expect(useAppStore.getState().user).toEqual(user);

    const profiles = [
      { id: 'p1', userId: 'u1', name: 'Aziz', avatar: '🦁', isKids: false, maxAge: 18 },
      { id: 'p2', userId: 'u1', name: 'Bolalar', avatar: '🐻', isKids: true, maxAge: 7 },
    ];
    useAppStore.getState().setProfiles(profiles);
    expect(useAppStore.getState().profiles.length).toBe(2);
    expect(useAppStore.getState().activeProfile?.id).toBe('p1');

    useAppStore.getState().setActiveProfile(profiles[1]!);
    expect(useAppStore.getState().activeProfile?.id).toBe('p2');
  });

  test('toggles watchlist items', () => {
    const { toggleWatchlist } = useAppStore.getState();
    toggleWatchlist('movie_1');
    expect(useAppStore.getState().watchlist).toContain('movie_1');

    toggleWatchlist('movie_1');
    expect(useAppStore.getState().watchlist).not.toContain('movie_1');
  });

  test('toggles favorites items', () => {
    const { toggleFavorite } = useAppStore.getState();
    toggleFavorite('movie_99');
    expect(useAppStore.getState().favorites).toContain('movie_99');

    toggleFavorite('movie_99');
    expect(useAppStore.getState().favorites).not.toContain('movie_99');
  });

  test('manages download items', () => {
    const { addDownload, updateDownloadProgress, removeDownload } = useAppStore.getState();
    const item = {
      id: 'd1',
      movieId: 'm1',
      movieTitle: 'Abdullajon',
      posterBg: 'https://img.jpg',
      localUri: 'file:///d1.mp4',
      remoteUrl: 'https://stream.mp4',
      sizeBytes: 500000000,
      formattedSize: '500 MB',
      downloadedAt: Date.now(),
      progress: 0,
      status: 'downloading' as const,
    };

    addDownload(item);
    expect(useAppStore.getState().downloads.length).toBe(1);

    updateDownloadProgress('d1', 50, 'downloading');
    expect(useAppStore.getState().downloads[0]?.progress).toBe(50);

    updateDownloadProgress('d1', 100, 'completed');
    expect(useAppStore.getState().downloads[0]?.status).toBe('completed');

    removeDownload('d1');
    expect(useAppStore.getState().downloads.length).toBe(0);
  });

  test('tracks watch progress and auto-completes at 92%', () => {
    const { saveLocalProgress } = useAppStore.getState();

    // 50% watched
    saveLocalProgress('m10', 3000, 6000);
    expect(useAppStore.getState().watchProgress['m10']?.isCompleted).toBe(false);
    expect(useAppStore.getState().watchProgress['m10']?.positionSeconds).toBe(3000);

    // 93% watched -> marks completed
    saveLocalProgress('m10', 5600, 6000);
    expect(useAppStore.getState().watchProgress['m10']?.isCompleted).toBe(true);
  });

  test('updates application settings', () => {
    const { updateSettings } = useAppStore.getState();
    updateSettings({ dataSaver: true, defaultSubtitleLang: 'ru' });

    expect(useAppStore.getState().settings.dataSaver).toBe(true);
    expect(useAppStore.getState().settings.defaultSubtitleLang).toBe('ru');
  });

  test('clears downloads and watch history cleanly', () => {
    const { addDownload, clearDownloads, saveLocalProgress, clearWatchHistory } =
      useAppStore.getState();

    addDownload({
      id: 'd2',
      movieId: 'm2',
      movieTitle: 'Interstellar',
      posterBg: '',
      localUri: 'file:///d2.mp4',
      remoteUrl: 'https://stream.mp4',
      sizeBytes: 157286400,
      formattedSize: '150 MB',
      downloadedAt: Date.now(),
      progress: 100,
      status: 'completed',
    });
    saveLocalProgress('m2', 120, 600);

    expect(getTotalDownloadBytes(useAppStore.getState().downloads)).toBe(157286400);
    expect(formatOfflineStorage(getTotalDownloadBytes(useAppStore.getState().downloads))).toBe('150 MB');
    expect(getTotalWatchedSeconds(useAppStore.getState().watchProgress)).toBe(120);
    expect(formatWatchDuration(120)).toBe('2 daq');
    expect(formatWatchDuration(0)).toBe('0 daq');
    expect(formatWatchDuration(45)).toBe('45 son');
    expect(formatWatchDuration(3600)).toBe('1 soat');
    expect(formatWatchDuration(5400)).toBe('1s 30d');
    expect(formatRemainingTime(120, 600)).toBe('8:00 qoldi');

    clearDownloads();
    clearWatchHistory();

    expect(useAppStore.getState().downloads).toEqual([]);
    expect(useAppStore.getState().watchProgress).toEqual({});
    expect(formatOfflineStorage(getTotalDownloadBytes(useAppStore.getState().downloads))).toBe('0 GB');
    expect(formatWatchDuration(getTotalWatchedSeconds(useAppStore.getState().watchProgress))).toBe('0 daq');
  });

  test('updates active profile name/avatar and computes real rank & subscription', () => {
    const { updateActiveProfile } = useAppStore.getState();

    updateActiveProfile({ name: 'Kamron', avatar: 'avatar:rocket' });
    expect(useAppStore.getState().activeProfile?.name).toBe('Kamron');
    expect(useAppStore.getState().activeProfile?.avatar).toBe('avatar:rocket');

    expect(getViewerRank(0).title).toBe('Yangi tomoshabin');
    expect(getViewerRank(600).title).toBe('Kinoman I');
    expect(getViewerRank(7200).title).toBe('Kinoman II');
    expect(getViewerRank(36000).title).toBe('Kinoman III');
    expect(getViewerRank(80000).title).toBe('VIP Kinoman IV');

    expect(getSubscriptionSummary(null).isPremium).toBe(false);
    expect(getSubscriptionSummary({ id: 'u1', isPremium: false }).title).toBe('Bepul tarif');
    expect(getSubscriptionSummary({ id: 'u1', isPremium: true }).isPremium).toBe(true);
  });

  test('saves reading progress, bookmarks, and reader preferences', () => {
    const { saveReadingProgress, toggleBookBookmark, updateReaderPreferences } =
      useAppStore.getState();

    saveReadingProgress({
      itemId: 'book-otkan-kunlar',
      chapterIndex: 1,
      pageIndex: 2,
      percent: 48,
    });
    expect(useAppStore.getState().readingProgress['book-otkan-kunlar']?.percent).toBe(48);

    toggleBookBookmark('book-otkan-kunlar', {
      chapterIndex: 1,
      chapterTitle: '2-bob. Otabek va Kumushbibi',
      pageIndex: 2,
      excerpt: 'Mirzakarim qutidorning hovlisi...',
    });
    expect(useAppStore.getState().bookBookmarks['book-otkan-kunlar']?.length).toBe(1);

    // Toggling same chapter+page removes bookmark
    toggleBookBookmark('book-otkan-kunlar', {
      chapterIndex: 1,
      chapterTitle: '2-bob. Otabek va Kumushbibi',
      pageIndex: 2,
      excerpt: 'Mirzakarim qutidorning hovlisi...',
    });
    expect(useAppStore.getState().bookBookmarks['book-otkan-kunlar']?.length).toBe(0);

    updateReaderPreferences({ bookTheme: 'night', fontSize: 21, comicDirection: 'rtl' });
    expect(useAppStore.getState().readerPreferences.bookTheme).toBe('night');
    expect(useAppStore.getState().readerPreferences.fontSize).toBe(21);
    expect(useAppStore.getState().readerPreferences.comicDirection).toBe('rtl');
  });

  test('logout clears user and profiles', async () => {
    useAppStore.getState().setUser({ id: 'u1', isPremium: true });
    await useAppStore.getState().logout();

    expect(useAppStore.getState().user).toBeNull();
    expect(useAppStore.getState().profiles).toEqual([]);
    expect(useAppStore.getState().activeProfile).toBeNull();
  });
});
