import { Track, Matchup, BracketState } from './types';

interface RawTrackData {
  "Grand Prix": string;
  "Circuit": string;
  "image": string;
  "country_code": string;
}

export async function fetchTracks(): Promise<Track[]> {
  try {
    // For server-side, use the full path with baseUrl
    const baseUrl = typeof window === 'undefined' ? 'http://localhost:3000' : '';
    const response = await fetch(`${baseUrl}/tracks.json`);
    if (!response.ok) {
      throw new Error('Failed to fetch tracks');
    }
    const rawTracks: RawTrackData[] = await response.json();
    
    // Transform the raw data to our Track format
    return rawTracks.map((rawTrack, index) => ({
      id: `track-${index + 1}`,
      name: rawTrack["Grand Prix"],
      country: rawTrack.country_code,
      image: rawTrack.image,
      circuit: rawTrack["Circuit"] // Add circuit info
    }));
  } catch (error) {
    console.error('Error fetching tracks:', error);
    // Fallback data for development
    return generateFallbackTracks();
  }
}

function generateFallbackTracks(): Track[] {
  const countries = ['UK', 'US', 'DE', 'FR', 'IT', 'ES', 'NL', 'SE', 'NO', 'DK', 'FI', 'AU', 'CA', 'JP', 'KR', 'BR'];
  return countries.map((country, index) => ({
    id: `track-${index + 1}`,
    name: `Track ${index + 1}`,
    country,
    image: `https://placeholder.pics/svg/200x200/333-FFF/${country}`
  }));
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function createMatchups(tracks: Track[]): Matchup[] {
  const matchups: Matchup[] = [];
  for (let i = 0; i < tracks.length; i += 2) {
    if (i + 1 < tracks.length) {
      matchups.push({
        track1: tracks[i],
        track2: tracks[i + 1]
      });
    }
  }
  return matchups;
}

export function initializeBracket(tracks: Track[]): BracketState {
  // Following the video format: top 8 get a bye, bottom 16 compete in first round
  const shuffledTracks = shuffleArray(tracks);
  
  if (shuffledTracks.length === 24) {
    // World Cup style: top 8 advance automatically, bottom 16 compete
    const topEight = shuffledTracks.slice(0, 8); // These get a bye to round 2
    const bottomSixteen = shuffledTracks.slice(8); // These compete in round 1
    
    const round1Matchups = createMatchups(bottomSixteen); // 8 matchups from 16 circuits
    
    return {
      currentRound: round1Matchups,
      currentMatchupIndex: 0,
      winners: [...topEight], // Top 8 are already "winners" waiting for round 2
      isComplete: false
    };
  } else {
    // For other numbers, use standard bracket
    const evenTracks = shuffledTracks.length % 2 === 0 
      ? shuffledTracks 
      : shuffledTracks.slice(0, -1);
    
    const matchups = createMatchups(evenTracks);
    
    return {
      currentRound: matchups,
      currentMatchupIndex: 0,
      winners: [],
      isComplete: false
    };
  }
}

export function selectWinner(state: BracketState, winner: Track): BracketState {
  const newWinners = [...state.winners, winner];
  const nextMatchupIndex = state.currentMatchupIndex + 1;
  
  // If we've finished the current round (completed all matchups)
  if (nextMatchupIndex >= state.currentRound.length) {
    // Check if tournament is complete (only 1 winner left)
    if (newWinners.length === 1) {
      return {
        ...state,
        winners: newWinners,
        isComplete: true,
        finalWinner: newWinners[0]
      };
    }
    
    // Create next round with all winners
    const nextRoundMatchups = createMatchups(newWinners);
    
    return {
      currentRound: nextRoundMatchups,
      currentMatchupIndex: 0,
      winners: [], // Reset winners for the new round
      isComplete: false
    };
  }
  
  // Continue with current round - move to next matchup
  return {
    ...state,
    currentMatchupIndex: nextMatchupIndex,
    winners: newWinners
  };
}
