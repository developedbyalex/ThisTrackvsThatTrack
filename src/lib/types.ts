export interface Track {
  id: string;
  name: string;
  country: string;
  image?: string;
  circuit?: string;
}

export interface Vote {
  trackId: string;
  timestamp: Date;
}

export interface Matchup {
  track1: Track;
  track2: Track;
}

export interface BracketState {
  currentRound: Matchup[];
  currentMatchupIndex: number;
  winners: Track[];
  isComplete: boolean;
  finalWinner?: Track;
}
