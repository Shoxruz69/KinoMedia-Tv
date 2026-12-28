import { z } from 'zod';

export const AgeRatingSchema = z.enum(['0+', '6+', '12+', '16+', '18+']);
export const GenreSchema = z.enum(['comedy', 'horror', 'romance', 'action', 'drama', 'animation']);
export const LanguageSchema = z.enum(['uz', 'ru', 'en']);

export const AudioTrackSchema = z.object({
  lang: LanguageSchema,
  label: z.string(),
  url: z.string(),
});

export const EpisodeSchema = z.object({
  episodeNumber: z.number(),
  title: z.string(),
  runtime: z.number(),
  streamUrl: z.string(),
  introRange: z.object({
    start: z.number(),
    end: z.number(),
  }),
});

export const SeasonSchema = z.object({
  seasonNumber: z.number(),
  title: z.string(),
  episodes: z.array(EpisodeSchema),
});

export const MovieSchema = z.object({
  id: z.string(),
  title: z.string(),
  originalTitle: z.string(),
  type: z.enum(['movie', 'series']),
  year: z.number(),
  runtime: z.number(),
  genres: z.array(GenreSchema),
  ageRating: AgeRatingSchema,
  rating: z.number(),
  description: z.string(),
  posterBg: z.string(),
  backdropBg: z.string(),
  heroCutoutUrl: z.string().optional(),
  accentColor: z.string(),
  languages: z.array(LanguageSchema),
  subtitles: z.array(LanguageSchema),
  introRange: z.object({
    start: z.number(),
    end: z.number(),
  }),
  trailerUrl: z.string(),
  streamUrl: z.string(),
  downloadUrl: z.string().optional(),
  audioTracks: z.array(AudioTrackSchema),
  access: z.enum(['free', 'premium']),
  cast: z.array(z.string()),
  director: z.string(),
  seasons: z.array(SeasonSchema).optional(),
});

export const UserSchema = z.object({
  id: z.string(),
  phone: z.string().optional(),
  telegramUsername: z.string().optional(),
  isPremium: z.boolean(),
  premiumExpiresAt: z.string().optional(),
  activeProfileId: z.string().optional(),
});

export const ProfileSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  avatar: z.string(),
  isKids: z.boolean(),
  maxAge: z.number(),
  pinHash: z.string().optional(),
});

export const ContinueWatchingItemSchema = z.object({
  movieId: z.string(),
  positionSec: z.number(),
  durationSec: z.number(),
  movie: MovieSchema,
});

export const HomeResponseSchema = z.object({
  continueWatching: z.array(ContinueWatchingItemSchema),
  trending: z.array(MovieSchema),
  newReleases: z.array(MovieSchema),
  topRated: z.array(MovieSchema),
  kids: z.array(MovieSchema),
  moods: z.record(z.string(), z.array(MovieSchema)),
  forYou: z.array(MovieSchema),
});

export const SearchResponseSchema = z.object({
  results: z.array(MovieSchema),
  total: z.number(),
});

export const MoviesResponseSchema = z.object({
  movies: z.array(MovieSchema),
});

export const AuthResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: UserSchema,
  profiles: z.array(ProfileSchema),
});

export const BillingPlanSchema = z.object({
  id: z.enum(['monthly', 'quarterly', 'annual']),
  name: z.string(),
  durationMonths: z.number(),
  priceUzs: z.number(),
  formattedPrice: z.string(),
  popular: z.boolean().optional(),
});

export const PlansResponseSchema = z.object({
  plans: z.array(BillingPlanSchema),
});

export const CheckoutResponseSchema = z.object({
  paymentId: z.string(),
  checkoutUrl: z.string(),
  amountUzs: z.number(),
});

export const PaymentSchema = z.object({
  id: z.string(),
  userId: z.string(),
  planId: z.enum(['monthly', 'quarterly', 'annual']),
  provider: z.enum(['click', 'payme']),
  amountUzs: z.number(),
  status: z.enum(['pending', 'paid', 'failed', 'cancelled']),
  createdAt: z.number(),
});

export const PaymentStatusResponseSchema = z.object({
  payment: PaymentSchema,
});

export const PickResponseSchema = z.object({
  best: MovieSchema,
  alternatives: z.array(MovieSchema),
  isFallback: z.boolean(),
});

export type Movie = z.infer<typeof MovieSchema>;
export type User = z.infer<typeof UserSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type Season = z.infer<typeof SeasonSchema>;
export type Episode = z.infer<typeof EpisodeSchema>;
export type Payment = z.infer<typeof PaymentSchema>;

