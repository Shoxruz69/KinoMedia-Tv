import { DownloadItem } from '../store';
import { User } from '../types';

export interface WatchProgressEntry {
  positionSeconds: number;
  durationSeconds: number;
  isCompleted: boolean;
  updatedAt: number;
}

export function getTotalWatchedSeconds(
  watchProgress: Record<string, WatchProgressEntry>
): number {
  return Object.values(watchProgress).reduce((sum, entry) => {
    const secs = Number.isFinite(entry?.positionSeconds)
      ? Math.max(0, Math.floor(entry.positionSeconds))
      : 0;
    return sum + secs;
  }, 0);
}

export function formatWatchDuration(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  if (safe === 0) return '0 daq';
  if (safe < 60) return `${safe} son`;

  const totalMinutes = Math.floor(safe / 60);
  if (totalMinutes < 60) return `${totalMinutes} daq`;

  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours}s ${mins}d` : `${hours} soat`;
}

export function getTotalDownloadBytes(downloads: DownloadItem[]): number {
  return downloads.reduce((sum, item) => {
    const bytes = Number.isFinite(item?.sizeBytes) ? Math.max(0, item.sizeBytes) : 0;
    return sum + bytes;
  }, 0);
}

export function formatOfflineStorage(totalBytes: number): string {
  const safe = Number.isFinite(totalBytes) ? Math.max(0, totalBytes) : 0;
  if (safe === 0) return '0 GB';

  const gb = 1024 * 1024 * 1024;
  const mb = 1024 * 1024;
  if (safe < gb) {
    return `${Math.max(1, Math.round(safe / mb))} MB`;
  }
  return `${(safe / gb).toFixed(1)} GB`;
}

export function formatRemainingTime(
  positionSeconds: number,
  durationSeconds: number,
  isCompleted = false
): string {
  if (isCompleted) return 'Yakunlandi';
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return formatWatchedPosition(positionSeconds);
  }
  const remaining = Math.max(0, Math.floor(durationSeconds - positionSeconds));
  if (remaining === 0) return 'Yakunlandi';

  const hours = Math.floor(remaining / 3600);
  const mins = Math.floor((remaining % 3600) / 60);
  const secs = remaining % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${pad(mins)}:${pad(secs)} qoldi`;
  }
  return `${mins}:${pad(secs)} qoldi`;
}

export function formatWatchedPosition(positionSeconds: number): string {
  const safe = Number.isFinite(positionSeconds) ? Math.max(0, Math.floor(positionSeconds)) : 0;
  if (safe < 60) return `${safe} soniya`;
  const totalMinutes = Math.floor(safe / 60);
  if (totalMinutes < 60) return `${totalMinutes}-daqiqa`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours}s ${mins}d`;
}

export interface ViewerRankInfo {
  title: string;
  nextHint: string;
}

export function getViewerRank(totalWatchedSeconds: number): ViewerRankInfo {
  const safe = Number.isFinite(totalWatchedSeconds)
    ? Math.max(0, Math.floor(totalWatchedSeconds))
    : 0;
  if (safe === 0) {
    return {
      title: 'Yangi tomoshabin',
      nextHint: 'Birinchi filmni tomosha qilib daraja oshiring',
    };
  }
  if (safe < 3600) {
    return {
      title: 'Kinoman I',
      nextHint: '1 soat tomoshadan so‘ng II daraja ochiladi',
    };
  }
  if (safe < 18000) {
    return {
      title: 'Kinoman II',
      nextHint: '5 soat tomoshadan so‘ng III daraja ochiladi',
    };
  }
  if (safe < 72000) {
    return {
      title: 'Kinoman III',
      nextHint: '20 soat tomoshadan so‘ng VIP daraja ochiladi',
    };
  }
  return {
    title: 'VIP Kinoman IV',
    nextHint: 'Eng yuqori tomoshabin darajasi',
  };
}

export interface SubscriptionSummary {
  isPremium: boolean;
  title: string;
  subtitle: string;
  badgeText: string;
  daysLeftLabel: string | null;
}

export function getSubscriptionSummary(user: User | null): SubscriptionSummary {
  if (!user?.isPremium) {
    return {
      isPremium: false,
      title: 'Bepul tarif',
      subtitle: '4K HDR, PRO dublyaj va oflayn yuklash uchun PRO’ga o‘ting',
      badgeText: 'STANDART',
      daysLeftLabel: null,
    };
  }

  if (user.premiumExpiresAt) {
    const expiresMs = Date.parse(user.premiumExpiresAt);
    if (!Number.isNaN(expiresMs)) {
      const diffDays = Math.max(0, Math.ceil((expiresMs - Date.now()) / (24 * 60 * 60 * 1000)));
      const formattedDate = new Date(expiresMs).toLocaleDateString('uz-UZ', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      return {
        isPremium: true,
        title: 'KinoMedia PRO',
        subtitle: `${formattedDate} gacha amal qiladi`,
        badgeText: 'FAOL',
        daysLeftLabel: `${diffDays} kun`,
      };
    }
  }

  return {
    isPremium: true,
    title: 'KinoMedia PRO',
    subtitle: 'Barcha 4K filmlar va oflayn yuklab olish ochiq',
    badgeText: 'FAOL',
    daysLeftLabel: 'Faol',
  };
}

export interface CurrentDeviceSummary {
  id: string;
  name: string;
  subtitle: string;
  icon: 'globe-outline' | 'phone-portrait-outline';
}

export function getCurrentDeviceSummary(platformOs: string): CurrentDeviceSummary {
  if (platformOs === 'web') {
    return {
      id: 'device-current-web',
      name: 'Web Brauzer',
      subtitle: 'Brauzer seansi • Shu qurilma • Hozir onlayn',
      icon: 'globe-outline',
    };
  }
  if (platformOs === 'ios') {
    return {
      id: 'device-current-ios',
      name: 'iPhone / iPad',
      subtitle: 'iOS ilova • Shu qurilma • Hozir onlayn',
      icon: 'phone-portrait-outline',
    };
  }
  return {
    id: 'device-current-android',
    name: 'Android Qurilma',
    subtitle: 'Android ilova • Shu qurilma • Hozir onlayn',
    icon: 'phone-portrait-outline',
  };
}
