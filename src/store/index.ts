import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Profile } from '../types';
import { clearTokens } from '../api/client';
import { changeLanguage, SupportedLanguage } from '../i18n';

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

export interface AppSettings {
  language: SupportedLanguage;
  dataSaver: boolean;
  wifiOnlyDownloads: boolean;
  autoplayNext: boolean;
  defaultSubtitleLang: 'uz' | 'ru' | 'en' | 'off';
  notificationsEnabled: boolean;
  watchlistReminders: boolean;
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

  // Settings
  settings: AppSettings;

  // Selected ambient wallpaper
  selectedWallpaper: string;

  // Actions
  setUser: (user: User | null) => void;
  setProfiles: (profiles: Profile[]) => void;
  setActiveProfile: (profile: Profile | null) => void;
  setSelectedWallpaper: (key: string) => void;
  toggleWatchlist: (movieId: string) => void;
  toggleFavorite: (movieId: string) => void;
  addDownload: (item: DownloadItem) => void;
  updateDownloadProgress: (id: string, progress: number, status?: DownloadItem['status']) => void;
  removeDownload: (id: string) => void;
  saveLocalProgress: (movieId: string, positionSeconds: number, durationSeconds: number, isCompleted?: boolean) => void;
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
      settings: {
        language: 'uz',
        dataSaver: false,
        wifiOnlyDownloads: true,
        autoplayNext: true,
        defaultSubtitleLang: 'uz',
        notificationsEnabled: true,
        watchlistReminders: true,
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
