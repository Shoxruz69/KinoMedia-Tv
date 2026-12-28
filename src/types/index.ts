export type AgeRating = '0+' | '6+' | '12+' | '16+' | '18+';
export type Genre = 'comedy' | 'horror' | 'romance' | 'action' | 'drama' | 'animation';
export type MovieLanguage = 'uz' | 'ru' | 'en';

export interface AudioTrack {
  lang: MovieLanguage;
  label: string;
  url: string;
}

export interface Episode {
  episodeNumber: number;
  title: string;
  runtime: number;
  streamUrl: string;
  introRange: { start: number; end: number };
}

export interface Season {
  seasonNumber: number;
  title: string;
  episodes: Episode[];
}

export interface Movie {
  id: string;
  title: string;
  originalTitle: string;
  type: 'movie' | 'series';
  year: number;
  runtime: number; // minutes
  genres: Genre[];
  ageRating: AgeRating;
  rating: number;
  description: string;
  posterBg: string;
  backdropBg: string;
  heroCutoutUrl?: string;
  accentColor: string;
  languages: MovieLanguage[];
  subtitles: MovieLanguage[];
  introRange: { start: number; end: number };
  trailerUrl: string;
  streamUrl: string;
  downloadUrl?: string;
  audioTracks: AudioTrack[];
  access: 'free' | 'premium';
  cast: string[];
  director: string;
  seasons?: Season[];
}

export interface User {
  id: string;
  phone?: string;
  telegramUsername?: string;
  isPremium: boolean;
  premiumExpiresAt?: string;
  activeProfileId?: string;
}

export interface Profile {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  isKids: boolean;
  maxAge: number;
  pinHash?: string;
}

export interface BillingPlan {
  id: 'monthly' | 'quarterly' | 'annual';
  name: string;
  durationMonths: number;
  priceUzs: number;
  formattedPrice: string;
  popular?: boolean;
}

