'use client';

import { useState, useEffect } from 'react';
import { Track, BracketState } from '@/lib/types';
import { fetchTracks, initializeBracket, selectWinner } from '@/lib/bracket-logic';
import { Round } from '@/components/Round';
import { WinnerScreen } from '@/components/WinnerScreen';
import { Leaderboard } from '@/components/Leaderboard';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Play, BarChart3 } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { trackTournamentEvent } from '@/components/SwetrixAnalytics';

type AppState = 'loading' | 'start' | 'playing' | 'winner' | 'leaderboard';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('loading');
  const [bracketState, setBracketState] = useState<BracketState | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      const fetchedTracks = await fetchTracks();
      setTracks(fetchedTracks);
      setAppState('start');
    } catch (error) {
      console.error('Error initializing app:', error);
      setAppState('start'); // Continue with fallback data
    }
  };

  const startTournament = () => {
    const newBracket = initializeBracket(tracks);
    setBracketState(newBracket);
    setAppState('playing');
    
    // Track tournament start
    trackTournamentEvent.start();
  };

  const handleWinnerSelected = async (winner: Track) => {
    if (!bracketState) return;

    // Track the vote for analytics
    trackTournamentEvent.vote(winner.name, getRoundNumber());

    // Update bracket state
    const newState = selectWinner(bracketState, winner);
    setBracketState(newState);

    if (newState.isComplete && newState.finalWinner) {
      // Record tournament win in database
      try {
        await fetch('/api/tournament-win', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            trackId: newState.finalWinner.id,
            trackName: newState.finalWinner.name,
            circuit: newState.finalWinner.circuit,
            country: newState.finalWinner.country,
          }),
        });
      } catch (error) {
        console.error('Error saving tournament win:', error);
      }

      trackTournamentEvent.complete(newState.finalWinner.name);
      setAppState('winner');
    }
  };

  const getCurrentMatchup = () => {
    if (!bracketState || bracketState.currentMatchupIndex >= bracketState.currentRound.length) {
      return null;
    }
    return bracketState.currentRound[bracketState.currentMatchupIndex];
  };

  const getRoundNumber = () => {
    if (!bracketState) return 1;
    
    const currentRoundSize = bracketState.currentRound.length;
    
    // For 24 circuits with World Cup style seeding:
    // Round 1: 8 matchups (16 circuits, bottom seeded)
    // Round 2: 8 matchups (8 winners + 8 top seeds = 16 circuits)  
    // Round 3: 4 matchups (8 winners)
    // Round 4: 2 matchups (4 winners)
    // Round 5: 1 matchup (2 winners)
    
    if (tracks.length === 24) {
      if (currentRoundSize === 8 && bracketState.winners.length === 8) {
        return 1; // First round: bottom 16 compete
      } else if (currentRoundSize === 8 && bracketState.winners.length === 0) {
        return 2; // Round of 16: 8 winners + 8 top seeds
      } else if (currentRoundSize === 4) {
        return 3; // Quarter-finals
      } else if (currentRoundSize === 2) {
        return 4; // Semi-finals
      } else if (currentRoundSize === 1) {
        return 5; // Final
      }
    }
    
    // Fallback for other tournament sizes
    const initialRoundSize = Math.floor(tracks.length / 2);
    let roundSize = initialRoundSize;
    let round = 1;
    
    while (roundSize > currentRoundSize) {
      roundSize = Math.floor(roundSize / 2);
      round++;
    }
    
    return round;
  };

  const getTotalRounds = () => {
    if (tracks.length === 24) {
      return 5; // World Cup style: Round 1 → Round of 16 → Quarter → Semi → Final
    }
    return Math.ceil(Math.log2(tracks.length));
  };

  if (appState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner message="Loading tracks..." size="lg" />
      </div>
    );
  }

  if (appState === 'start') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl w-full"
        >
          <motion.h1 
            className="text-3xl sm:text-4xl md:text-6xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            This Track vs That Track
          </motion.h1>
          <motion.p 
            className="text-lg sm:text-xl md:text-2xl text-muted-foreground mb-6 sm:mb-8 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            World Cup style tournament! Vote for your favorite F1 tracks in head-to-head matchups.
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="space-y-4"
          >
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={startTournament}
                size="lg"
                className="text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto"
              >
                <Play className="w-4 sm:w-5 h-4 sm:h-5 mr-2" />
                Start Tournament
              </Button>
              <Button
                onClick={() => setAppState('leaderboard')}
                variant="outline"
                size="lg"
                className="text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto"
              >
                <BarChart3 className="w-4 sm:w-5 h-4 sm:h-5 mr-2" />
                View Leaderboard
              </Button>
            </div>
            <div className="text-xs sm:text-sm text-muted-foreground space-y-1 px-4">
              <div>{tracks.length} F1 circuits ready to compete</div>
              <div className="hidden sm:block">Top 8 seeded circuits advance automatically • Bottom 16 compete in Round 1</div>
              <div className="block sm:hidden">Top 8 advance automatically<br />Bottom 16 compete in Round 1</div>
            </div>
          </motion.div>
        </motion.div>

        {/* Footer */}
        <motion.footer 
          className="fixed bottom-0 left-0 right-0 p-2 sm:p-4 text-center text-xs sm:text-sm text-muted-foreground bg-background/90 backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <div className="space-y-1">
            <div className="hidden sm:block">
              Based on the &apos;This Track vs That Track&apos; video by Matt & Tommy –{' '}
              <a 
                href="https://www.youtube.com/watch?v=3rqr1zYX3Ag" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline hover:text-primary"
              >
                YouTube
              </a>
            </div>
            <div className="block sm:hidden">
              Based on Matt & Tommy&apos;s{' '}
              <a 
                href="https://www.youtube.com/watch?v=3rqr1zYX3Ag" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline hover:text-primary"
              >
                YouTube video
              </a>
            </div>
            <div className="hidden sm:block">
              Circuit images courtesy of{' '}
              <a 
                href="https://racingnews365.com/formula-1-circuits" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline hover:text-primary"
              >
                Racing News 365
              </a>
            </div>
          </div>
        </motion.footer>
      </div>
    );
  }

  if (appState === 'playing' && bracketState) {
    const currentMatchup = getCurrentMatchup();
    if (!currentMatchup) {
      console.error('No current matchup available');
      return (
        <div className="min-h-screen flex items-center justify-center py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Round Complete!</h2>
            <p className="text-muted-foreground mb-4">Processing results...</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-primary text-primary-foreground rounded"
            >
              Restart Tournament
            </button>
          </div>
        </div>
      );
    }

    try {
      return (
        <div className="min-h-screen flex items-center justify-center py-8">
          <Round
            matchup={currentMatchup}
            onWinnerSelected={handleWinnerSelected}
            roundNumber={getRoundNumber()}
            totalRounds={getTotalRounds()}
            matchupNumber={bracketState.currentMatchupIndex + 1}
            totalMatchups={bracketState.currentRound.length}
          />
        </div>
      );
    } catch (error) {
      console.error('Error rendering Round component:', error);
      return (
        <div className="min-h-screen flex items-center justify-center py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Error</h2>
            <p className="text-muted-foreground mb-4">Something went wrong with the tournament</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-primary text-primary-foreground rounded"
            >
              Restart Tournament
            </button>
          </div>
        </div>
      );
    }
  }

  if (appState === 'winner' && bracketState?.finalWinner) {
    return (
      <div className="min-h-screen flex items-center justify-center py-8">
        <WinnerScreen
          winner={bracketState.finalWinner}
          onViewLeaderboard={() => setAppState('leaderboard')}
          onPlayAgain={() => {
            startTournament();
          }}
        />
      </div>
    );
  }

  if (appState === 'leaderboard') {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1 flex items-start justify-center py-4 md:py-8">
          <Leaderboard
            onBack={() => setAppState('start')}
          />
        </div>
      </div>
    );
  }

  return null;
}
