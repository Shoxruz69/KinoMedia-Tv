import {
  partyReducer,
  initialPartyState,
  calculatePlaybackSync,
} from '../features/party/partyReducer';

describe('Party Reducer & Sync Calculations', () => {
  it('handles SET_STATE, SET_CONTROL_MODE, and PROMOTE_HOST', () => {
    let state = partyReducer(initialPartyState, {
      type: 'SET_STATE',
      state: {
        ...initialPartyState,
        code: 'KADR01',
      },
    });
    expect(state.code).toBe('KADR01');

    state = partyReducer(state, {
      type: 'SET_CONTROL_MODE',
      controlMode: 'all',
    });
    expect(state.controlMode).toBe('all');

    state = partyReducer(state, {
      type: 'MEMBER_JOINED',
      member: { id: 'u1', name: 'User 1', avatar: 'preset-1', isHost: true, joinedAt: 100 },
    });
    state = partyReducer(state, {
      type: 'MEMBER_JOINED',
      member: { id: 'u2', name: 'User 2', avatar: 'preset-2', isHost: false, joinedAt: 105 },
    });

    state = partyReducer(state, {
      type: 'PROMOTE_HOST',
      newHostId: 'u2',
    });
    expect(state.hostId).toBe('u2');
    expect(state.members.find(m => m.id === 'u2')?.isHost).toBe(true);

    // Duplicate member join ignored
    const unchanged = partyReducer(state, {
      type: 'MEMBER_JOINED',
      member: { id: 'u1', name: 'User 1', avatar: 'preset-1', isHost: false, joinedAt: 100 },
    });
    expect(unchanged.members.length).toBe(state.members.length);

    // Unknown action returns state
    const unknown = partyReducer(state, { type: 'UNKNOWN' } as any);
    expect(unknown).toBe(state);
  });

  it('handles MEMBER_JOINED and MEMBER_LEFT with host promotion', () => {
    let state = partyReducer(initialPartyState, {
      type: 'MEMBER_JOINED',
      member: { id: 'user-1', name: 'Aziz', avatar: 'preset-1', isHost: true, joinedAt: 100 },
    });

    state = partyReducer(state, {
      type: 'MEMBER_JOINED',
      member: { id: 'user-2', name: 'Bobur', avatar: 'preset-2', isHost: false, joinedAt: 110 },
    });

    expect(state.members).toHaveLength(2);
    state.hostId = 'user-1';

    // When host user-1 leaves, user-2 should be promoted to host
    state = partyReducer(state, {
      type: 'MEMBER_LEFT',
      memberId: 'user-1',
    });

    expect(state.members).toHaveLength(1);
    expect(state.hostId).toBe('user-2');
    expect(state.members[0]?.isHost).toBe(true);
  });

  it('handles chat messages and reactions limits', () => {
    let state = { ...initialPartyState };
    state = partyReducer(state, {
      type: 'ADD_MESSAGE',
      message: { id: 'm1', senderId: 'u1', senderName: 'Aziz', text: 'Salom!', timestamp: 200 },
    });
    expect(state.messages).toHaveLength(1);
    expect(state.messages[0]?.text).toBe('Salom!');

    state = partyReducer(state, {
      type: 'ADD_REACTION',
      reaction: { id: 'r1', senderId: 'u1', emoji: '🔥', timestamp: 250 },
    });
    expect(state.reactions).toHaveLength(1);
    expect(state.reactions[0]?.emoji).toBe('🔥');

    state = partyReducer(state, {
      type: 'SYNC_PLAYBACK',
      isPlaying: true,
      positionSec: 120,
      serverTimestamp: 3000,
    });
    expect(state.isPlaying).toBe(true);
    expect(state.positionSec).toBe(120);
  });

  describe('calculatePlaybackSync', () => {
    it('nudges speed forward when client is slightly behind', () => {
      // Client is at 10.0s, Server target is at 10.8s (drift = +0.8s)
      const res = calculatePlaybackSync(10.0, 10.0, 1000, true, 1800, 0);
      expect(res.shouldHardSeek).toBe(false);
      expect(res.speedNudge).toBe(1.05);
    });

    it('nudges speed backward when client is slightly ahead', () => {
      // Client is at 10.8s, Server target is at 10.0s (drift = -0.8s)
      const res = calculatePlaybackSync(10.8, 10.0, 1000, true, 1000, 0);
      expect(res.shouldHardSeek).toBe(false);
      expect(res.speedNudge).toBe(0.95);
    });

    it('handles paused state sync calculation', () => {
      // When paused (isPlaying = false), elapsed time is 0
      const res = calculatePlaybackSync(10.0, 10.0, 1000, false, 5000, 0);
      expect(res.targetPosition).toBe(10.0);
      expect(res.shouldHardSeek).toBe(false);
    });

    it('triggers hard seek when drift exceeds 1.5s', () => {
      // Client is at 10.0s, Server target is at 14.0s (drift = 4.0s)
      const res = calculatePlaybackSync(10.0, 10.0, 1000, true, 5000, 0);
      expect(res.shouldHardSeek).toBe(true);
      expect(res.targetPosition).toBe(14.0);
    });
  });
});
