import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Profile } from '../types';
import { clearTokens } from '../api/client';
import { changeLanguage, SupportedLanguage } from '../i18n';
import {
  BookFontFamily,
  BookLineSpacing,
  BookReadMode,
  BookThemeId,
  ComicBgTheme,
  ComicReadDirection,
} from '../utils/readerHelpers';

export interface DownloadItem {
  id: string; // movieId or episodeId
  movieId: string;
  movieTitle: string;
  posterBg: string;
  localUri: string;
  remoteUrl: string;
  sizeBytes: number;
  formattedSize: string;
  downloadedAt: number;
  progress: number; // 0 to 100
  status: 'downloading' | 'paused' | 'completed' | 'failed';
}

export type VideoQualitySetting = '4K HDR' | '1080p' | '720p' | 'Avtomatik';
export type AudioFormatSetting = 'Dolby Atmos' | '5.1 Surround' | 'Stereo';
export type FrameRateSetting = '60 fps' | '24 fps';
export type SubtitleSizeSetting = 'Kichik' | "O'rta" | 'Katta';

export interface ReadingProgressEntry {
  itemId: string;
  chapterIndex: number;
  pageIndex: number;
  percent: number;
  updatedAt: number;
}

export interface BookBookmark {
  id: string;
  chapterIndex: number;
  chapterTitle: string;
  pageIndex: number;
  excerpt: string;
  createdAt: number;
}

export interface ReaderPreferences {
  bookTheme: BookThemeId;
  fontSize: number;
  lineSpacing: BookLineSpacing;
  fontFamily: BookFontFamily;
  bookMode: BookReadMode;
  comicDirection: ComicReadDirection;
  comicBg: ComicBgTheme;
}

export interface AppSettings {
  language: SupportedLanguage;
  dataSaver: boolean;
  wifiOnlyDownloads: boolean;
  autoplayNext: boolean;
  defaultSubtitleLang: 'uz' | 'ru' | 'en' | 'off';
  notificationsEnabled: boolean;
  watchlistReminders: boolean;
  videoQuality?: VideoQualitySetting;
  audioFormat?: AudioFormatSetting;
  frameRate?: FrameRateSetting;
  subtitleSize?: SubtitleSizeSetting;
}

interface AppState {
  // Auth & Profile
  user: User | null;
  profiles: Profile[];
  activeProfile: Profile | null;

  // Local collections
  watchlist: string[]; // movie IDs
  favorites: string[];

  // Downloads
  downloads: DownloadItem[];

  // Progress
  watchProgress: Record<string, { positionSeconds: number; durationSeconds: number; isCompleted: boolean; updatedAt: number }>;

  // Books, Manga & Comics Reader state
  readingProgress: Record<string, ReadingProgressEntry>;
  bookBookmarks: Record<string, BookBookmark[]>;
  readerPreferences: ReaderPreferences;

  // Settings
  settings: AppSettings;

  // Selected ambient wallpaper
  selectedWallpaper: string;

  // Actions
  setUser: (user: User | null) => void;
  setProfiles: (profiles: Profile[]) => void;
  setActiveProfile: (profile: Profile | null) => void;
  updateActiveProfile: (
    patch: Partial<Pick<Profile, 'name' | 'avatar' | 'isKids' | 'maxAge'>>
  ) => void;
  setSelectedWallpaper: (key: string) => void;
  toggleWatchlist: (movieId: string) => void;
  toggleFavorite: (movieId: string) => void;
  addDownload: (item: DownloadItem) => void;
  updateDownloadProgress: (id: string, progress: number, status?: DownloadItem['status']) => void;
  removeDownload: (id: string) => void;
  clearDownloads: () => void;
  saveLocalProgress: (movieId: string, positionSeconds: number, durationSeconds: number, isCompleted?: boolean) => void;
  clearWatchHistory: () => void;
  saveReadingProgress: (entry: Omit<ReadingProgressEntry, 'updatedAt'>) => void;
  toggleBookBookmark: (itemId: string, bookmark: Omit<BookBookmark, 'id' | 'createdAt'>) => void;
  updateReaderPreferences: (patch: Partial<ReaderPreferences>) => void;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  logout: () => Promise<void>;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      profiles: [],
      activeProfile: null,
      watchlist: [],
      favorites: [],
      downloads: [],
      watchProgress: {},
      readingProgress: {},
      bookBookmarks: {},
      readerPreferences: {
        bookTheme: 'paper',
        fontSize: 18,
        lineSpacing: 'normal',
        fontFamily: 'serif',
        bookMode: 'scroll',
        comicDirection: 'webtoon',
        comicBg: 'dark',
      },
      settings: {
        language: 'uz',
        dataSaver: false,
        wifiOnlyDownloads: true,
        autoplayNext: true,
        defaultSubtitleLang: 'uz',
        notificationsEnabled: true,
        watchlistReminders: true,
        videoQuality: '1080p',
        audioFormat: 'Dolby Atmos',
        frameRate: '60 fps',
        subtitleSize: "O'rta",
      },
      selectedWallpaper: 'wallpaper-interstellar',

      setUser: user => set({ user }),
      setSelectedWallpaper: key => {
        set({ selectedWallpaper: key });
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('kadr_selected_wallpaper', key);
          }
        } catch {
          // ignore web storage error
        }
      },
      setProfiles: profiles => {
        const currentActive = get().activeProfile;
        const stillExists = profiles.find(p => p.id === currentActive?.id);
        set({
          profiles,
          activeProfile: stillExists || profiles[0] || null,
        });
      },
      setActiveProfile: activeProfile => set({ activeProfile }),

      updateActiveProfile: patch => {
        const current = get().activeProfile;
        const user = get().user;
        const updated: Profile = current
          ? { ...current, ...patch }
          : {
              id: 'local-profile',
              userId: user?.id || 'guest',
              name: patch.name?.trim() || 'Foydalanuvchi',
              avatar: patch.avatar || 'avatar:cinema',
              isKids: patch.isKids ?? false,
              maxAge: patch.maxAge ?? 18,
            };
        const existingProfiles = get().profiles;
        const hasExisting = existingProfiles.some(p => p.id === updated.id);
        set({
          activeProfile: updated,
          profiles: hasExisting
            ? existingProfiles.map(p => (p.id === updated.id ? updated : p))
            : [...existingProfiles, updated],
        });
      },

      toggleWatchlist: movieId => {
        const current = get().watchlist;
        const exists = current.includes(movieId);
        const next = exists ? current.filter(id => id !== movieId) : [...current, movieId];
        set({
          watchlist: next,
          favorites: next,
        });
      },

      toggleFavorite: movieId => {
        const current = get().favorites;
        const exists = current.includes(movieId);
        const next = exists ? current.filter(id => id !== movieId) : [...current, movieId];
        set({
          favorites: next,
          watchlist: next,
        });
      },

      addDownload: item => {
        const filtered = get().downloads.filter(d => d.id !== item.id);
        set({ downloads: [...filtered, item] });
      },

      updateDownloadProgress: (id, progress, status) => {
        set({
          downloads: get().downloads.map(d =>
            d.id === id
              ? {
                  ...d,
                  progress,
                  ...(status ? { status } : {}),
                }
              : d
          ),
        });
      },

      removeDownload: id => {
        set({ downloads: get().downloads.filter(d => d.id !== id) });
      },

      clearDownloads: () => {
        set({ downloads: [] });
      },

      saveLocalProgress: (movieId, positionSeconds, durationSeconds, isCompleted = false) => {
        const current = get().watchProgress;
        set({
          watchProgress: {
            ...current,
            [movieId]: {
              positionSeconds,
              durationSeconds,
              isCompleted: isCompleted || (durationSeconds > 0 && positionSeconds / durationSeconds >= 0.92),
              updatedAt: Date.now(),
            },
          },
        });
      },

      clearWatchHistory: () => {
        set({ watchProgress: {} });
      },

      saveReadingProgress: entry => {
        const current = get().readingProgress;
        set({
          readingProgress: {
            ...current,
            [entry.itemId]: {
              ...entry,
              updatedAt: Date.now(),
            },
          },
        });
      },

      toggleBookBookmark: (itemId, bookmark) => {
        const all = get().bookBookmarks;
        const list = all[itemId] || [];
        const existing = list.find(
          b => b.chapterIndex === bookmark.chapterIndex && b.pageIndex === bookmark.pageIndex
        );
        const nextList = existing
          ? list.filter(b => b.id !== existing.id)
          : [
              {
                ...bookmark,
                id: `bm-${itemId}-${bookmark.chapterIndex}-${bookmark.pageIndex}-${Date.now()}`,
                createdAt: Date.now(),
              },
              ...list,
            ];
        set({
          bookBookmarks: {
            ...all,
            [itemId]: nextList,
          },
        });
      },

      updateReaderPreferences: patch => {
        set({
          readerPreferences: {
            ...get().readerPreferences,
            ...patch,
          },
        });
      },

      updateSettings: newSettings => {
        const merged = { ...get().settings, ...newSettings };
        if (newSettings.language && newSettings.language !== get().settings.language) {
          changeLanguage(newSettings.language);
        }
        set({ settings: merged });
      },

      logout: async () => {
        await clearTokens();
        set({
          user: null,
          profiles: [],
          activeProfile: null,
        });
      },
    }),
    {
      name: 'kadr-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
