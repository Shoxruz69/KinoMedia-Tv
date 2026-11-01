export interface PartyMember {
  id: string;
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

export interface PartyState {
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

export type PartyAction =
  | { type: 'SET_STATE'; state: PartyState }
  | { type: 'SYNC_PLAYBACK'; isPlaying: boolean; positionSec: number; serverTimestamp: number }
  | { type: 'SET_CONTROL_MODE'; controlMode: 'host_only' | 'all' }
  | { type: 'MEMBER_JOINED'; member: PartyMember }
  | { type: 'MEMBER_LEFT'; memberId: string }
  | { type: 'ADD_MESSAGE'; message: PartyMessage }
  | { type: 'ADD_REACTION'; reaction: PartyReaction }
  | { type: 'PROMOTE_HOST'; newHostId: string };

export const initialPartyState: PartyState = {
  code: '',
  movieId: '',
  hostId: '',
  controlMode: 'host_only',
  isPlaying: false,
  positionSec: 0,
  serverTimestamp: 0,
  members: [],
  messages: [],
  reactions: [],
};

export function partyReducer(state: PartyState, action: PartyAction): PartyState {
  switch (action.type) {
    case 'SET_STATE':
      return { ...action.state };

    case 'SYNC_PLAYBACK':
      return {
        ...state,
        isPlaying: action.isPlaying,
        positionSec: action.positionSec,
        serverTimestamp: action.serverTimestamp,
      };

    case 'SET_CONTROL_MODE':
      return {
        ...state,
        controlMode: action.controlMode,
      };

    case 'MEMBER_JOINED': {
      if (state.members.some(m => m.id === action.member.id)) {
        return state;
      }
      return {
        ...state,
        members: [...state.members, action.member],
      };
    }

    case 'MEMBER_LEFT': {
      const remaining = state.members.filter(m => m.id !== action.memberId);
      let newHostId = state.hostId;

      // Promote next member if host left
      if (state.hostId === action.memberId && remaining.length > 0) {
        newHostId = remaining[0]!.id;
        remaining[0]!.isHost = true;
      }

      return {
        ...state,
        hostId: newHostId,
        members: remaining,
      };
    }

    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages.slice(-99), action.message],
      };

    case 'ADD_REACTION':
      return {
        ...state,
        reactions: [...state.reactions.slice(-49), action.reaction],
      };

    case 'PROMOTE_HOST': {
      const updatedMembers = state.members.map(m => ({
        ...m,
        isHost: m.id === action.newHostId,
      }));
      return {
        ...state,
        hostId: action.newHostId,
        members: updatedMembers,
      };
    }

    default:
      return state;
  }
}

/**
 * NTP clock offset & drift synchronization helper.
 * Drift threshold: 1.5 seconds.
 */
export function calculatePlaybackSync(
  currentClientPosition: number,
  serverPosition: number,
  serverTimestamp: number,
  isPlaying: boolean,
  clientNow: number,
  clockOffsetMs: number
): { targetPosition: number; driftSec: number; shouldHardSeek: boolean; speedNudge?: number } {
  const correctedNow = clientNow + clockOffsetMs;
  const elapsedSec = isPlaying ? Math.max(0, (correctedNow - serverTimestamp) / 1000) : 0;
  const targetPosition = serverPosition + elapsedSec;
  const driftSec = targetPosition - currentClientPosition;

  // Threshold: 1.5 seconds
  if (Math.abs(driftSec) > 1.5) {
    return {
      targetPosition,
      driftSec,
      shouldHardSeek: true,
    };
  }

  // Small drift: nudge speed
  let speedNudge: number | undefined;
  if (Math.abs(driftSec) > 0.3) {
    speedNudge = driftSec > 0 ? 1.05 : 0.95;
  }

  return {
    targetPosition,
    driftSec,
    shouldHardSeek: false,
    speedNudge,
  };
}

