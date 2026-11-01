import { tallyMovieNightVotes, seededRandom } from '../features/night/tally';

describe('Movie Night Vote Tally & Deterministic Tie Breaking', () => {
  const proposals = [
    { movieId: 'movie-a', proposedByUserId: 'u1' },
    { movieId: 'movie-b', proposedByUserId: 'u2' },
    { movieId: 'movie-c', proposedByUserId: 'u3' },
  ];

  it('determines unambiguous winner with most votes', () => {
    const votes = {
      'user-1': 'movie-b',
      'user-2': 'movie-b',
      'user-3': 'movie-a',
    };

    const res = tallyMovieNightVotes(proposals, votes, 'KADR26');
    expect(res.winnerMovieId).toBe('movie-b');
    expect(res.totalVotes).toBe(3);
    expect(res.voteCounts['movie-b']).toBe(2);
    expect(res.tiedMovieIds).toEqual(['movie-b']);
  });

  it('breaks tie deterministically using seeded room code', () => {
    const votes = {
      'user-1': 'movie-a',
      'user-2': 'movie-b',
    };

    const res1 = tallyMovieNightVotes(proposals, votes, 'ROOM99');
    const res2 = tallyMovieNightVotes(proposals, votes, 'ROOM99');

    // Both calls must produce 100% identical winner
    expect(res1.winnerMovieId).toBe(res2.winnerMovieId);
    expect(res1.tiedMovieIds).toEqual(['movie-a', 'movie-b']);
  });

  it('throws when proposals list is empty', () => {
    expect(() => tallyMovieNightVotes([], {}, 'TEST')).toThrow();
  });

  describe('seededRandom', () => {
    it('produces identical floating number for identical seed', () => {
      const r1 = seededRandom('ROOM42');
      const r2 = seededRandom('ROOM42');
      expect(r1).toBe(r2);
      expect(r1).toBeGreaterThanOrEqual(0);
      expect(r1).toBeLessThan(1);
    });
  });
});

