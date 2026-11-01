export interface Proposal {
  movieId: string;
  proposedByUserId: string;
}

export interface TallyResult {
  winnerMovieId: string;
  voteCounts: Record<string, number>;
  tiedMovieIds: string[];
  totalVotes: number;
}

/**
 * Pure pseudo-random hash generator based on a string seed (e.g. room code).
 * Returns a number between 0 and 1.
 */
export function seededRandom(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  const positive = Math.abs(hash);
  return (positive % 100000) / 100000;
}

/**
 * Computes vote counts and determines the winner.
 * If there is a tie for first place, breaks the tie deterministically
 * using the room code as a seed.
 */
export function tallyMovieNightVotes(
  proposals: Proposal[],
  votes: Record<string, string>, // userId -> movieId
  roomCode: string
): TallyResult {
  if (proposals.length === 0) {
    throw new Error('Proposals list cannot be empty');
  }

  const voteCounts: Record<string, number> = {};
  for (const p of proposals) {
    voteCounts[p.movieId] = 0;
  }

  let totalVotes = 0;
  for (const movieId of Object.values(votes)) {
    if (voteCounts[movieId] !== undefined) {
      voteCounts[movieId] = (voteCounts[movieId] || 0) + 1;
      totalVotes++;
    }
  }

  // Find maximum votes
  let maxVotes = -1;
  for (const count of Object.values(voteCounts)) {
    if (count > maxVotes) {
      maxVotes = count;
    }
  }

  const tiedMovieIds = Object.keys(voteCounts).filter(
    movieId => voteCounts[movieId] === maxVotes
  );

  let winnerMovieId: string;

  if (tiedMovieIds.length === 1) {
    winnerMovieId = tiedMovieIds[0]!;
  } else {
    // Seeded deterministic tie-break using room code
    // Sort tied movie IDs lexicographically first to ensure cross-platform order
    tiedMovieIds.sort();
    const rand = seededRandom(roomCode);
    const index = Math.floor(rand * tiedMovieIds.length);
    winnerMovieId = tiedMovieIds[index] || tiedMovieIds[0]!;
  }

  return {
    winnerMovieId,
    voteCounts,
    tiedMovieIds,
    totalVotes,
  };
}

