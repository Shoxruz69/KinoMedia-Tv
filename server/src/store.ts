import { SEED_MOVIES, Movie } from './data/seed';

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
  avatar: string; // e.g. 'avatar-1'
  isKids: boolean;
  maxAge: number; // e.g. 12
  pinHash?: string; // SHA-256
}

export interface UserProgress {
  movieId: string;
  positionSec: number;
  durationSec: number;
  updatedAt: number;
}

export interface PartyMember {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  isHost: boolean;
  joinedAt: number;
}

export interface PartyMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export interface PartyReaction {
  id: string;
  senderId: string;
  emoji: string;
  timestamp: number;
}

export interface PartyRoom {
  code: string;
  movieId: string;
  hostId: string;
  controlMode: 'host_only' | 'all';
  isPlaying: boolean;
  positionSec: number;
  serverTimestamp: number;
  members: PartyMember[];
  messages: PartyMessage[];
  reactions: PartyReaction[];
}

export interface NightProposal {
  movieId: string;
  proposedByUserId: string;
  movie: Movie;
}

export interface MovieNightRoom {
  code: string;
  hostId: string;
  proposals: NightProposal[];
  votes: Record<string, string>; // userId -> movieId
  deadlineTs: number; // countdown ends at this timestamp
  status: 'voting' | 'finished';
  winnerMovieId?: string;
}

export interface Payment {
  id: string;
  userId: string;
  planId: 'monthly' | 'quarterly' | 'annual';
  provider: 'click' | 'payme';
  amountUzs: number;
  status: 'pending' | 'paid' | 'failed' | 'cancelled';
  createdAt: number;
}

class MemoryStore {
  public movies: Movie[] = [...SEED_MOVIES];
  public users: Map<string, User> = new Map();
  public profiles: Map<string, Profile[]> = new Map();
  public refreshTokens: Map<string, string> = new Map(); // token -> userId
  public telegramTokens: Map<string, { token: string; confirmed: boolean; userId: string; createdAt: number }> = new Map();
  public watchlists: Map<string, Set<string>> = new Map(); // userId -> Set<movieId>
  public favorites: Map<string, Set<string>> = new Map();
  public progress: Map<string, Map<string, UserProgress>> = new Map(); // userId -> movieId -> progress
  public history: Map<string, { movieId: string; timestamp: number }[]> = new Map();
  public parties: Map<string, PartyRoom> = new Map();
  public nights: Map<string, MovieNightRoom> = new Map();
  public payments: Map<string, Payment> = new Map();

  constructor() {
    this.seedDefaultUser();
  }

  private seedDefaultUser() {
    const demoUserId = 'user-demo';
    this.users.set(demoUserId, {
      id: demoUserId,
      phone: '+998901234567',
      isPremium: true,
      premiumExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });

    const defaultProfiles: Profile[] = [
      {
        id: 'prof-1',
        userId: demoUserId,
        name: 'Aziz',
        avatar: 'preset-1',
        isKids: false,
        maxAge: 18,
      },
      {
        id: 'prof-2',
        userId: demoUserId,
        name: 'Bolalar',
        avatar: 'preset-kids',
        isKids: true,
        maxAge: 12,
        // Default PIN: 1234 (sha256 hash)
        pinHash: '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4',
      },
    ];
    this.profiles.set(demoUserId, defaultProfiles);

    const userProgress = new Map<string, UserProgress>();
    userProgress.set('kadr-interstellar', {
      movieId: 'kadr-interstellar',
      positionSec: 6591,
      durationSec: 10140,
      updatedAt: Date.now() - 1800000,
    });
    userProgress.set('kadr-dune2', {
      movieId: 'kadr-dune2',
      positionSec: 3187,
      durationSec: 9960,
      updatedAt: Date.now() - 3600000,
    });
    userProgress.set('kadr-1', {
      movieId: 'kadr-1',
      positionSec: 1540,
      durationSec: 5280,
      updatedAt: Date.now() - 7200000,
    });
    userProgress.set('kadr-2', {
      movieId: 'kadr-2',
      positionSec: 2400,
      durationSec: 6300,
      updatedAt: Date.now() - 10800000,
    });
    this.progress.set(demoUserId, userProgress);

    const wl = new Set<string>(['kadr-dune2', 'kadr-gladiator2', 'kadr-darkknight', 'kadr-3', 'kadr-5']);
    this.watchlists.set(demoUserId, wl);
  }

  public getOrCreateUserByPhone(phone: string): User {
    for (const user of this.users.values()) {
      if (user.phone === phone) return user;
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      phone,
      isPremium: false,
    };
    this.users.set(newUser.id, newUser);

    // Create default profile
    const defaultProfile: Profile = {
      id: `prof-${Date.now()}`,
      userId: newUser.id,
      name: 'Asosiy',
      avatar: 'preset-1',
      isKids: false,
      maxAge: 18,
    };
    this.profiles.set(newUser.id, [defaultProfile]);
    return newUser;
  }
}

export const store = new MemoryStore();

