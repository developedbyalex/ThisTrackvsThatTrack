import { Track, Matchup } from '@/lib/types';
import { MatchupCard } from './MatchupCard';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

interface RoundProps {
  matchup: Matchup;
  onWinnerSelected: (winner: Track) => void;
  roundNumber: number;
  totalRounds: number;
  matchupNumber: number;
  totalMatchups: number;
}

export function Round({ 
  matchup, 
  onWinnerSelected, 
  roundNumber, 
  matchupNumber, 
  totalMatchups 
}: RoundProps) {
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Reset state when matchup changes
  useEffect(() => {
    setSelectedTrack(null);
    setIsProcessing(false);
  }, [matchup]);

  const handleTrackSelect = async (track: Track) => {
    if (isProcessing) return;
    
    setSelectedTrack(track);
    setIsProcessing(true);
    
    // Add a small delay for visual feedback
    setTimeout(() => {
      onWinnerSelected(track);
    }, 500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-6xl mx-auto px-4"
    >
      {/* Round Information */}
      <div className="text-center mb-6 sm:mb-8 px-4">
        <motion.h1 
          className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          {roundNumber === 1 ? 'First Round' : `Round ${roundNumber}`}
        </motion.h1>
        <motion.p 
          className="text-muted-foreground text-base sm:text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Matchup {matchupNumber} of {totalMatchups}
        </motion.p>
        {roundNumber === 1 && (
          <motion.p 
            className="text-xs sm:text-sm text-muted-foreground mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            Top 8 circuits have already advanced to Round 2
          </motion.p>
        )}
      </div>

      {/* VS Section */}
      <div className="flex flex-col items-center justify-center gap-6 md:gap-8 lg:gap-12 max-w-4xl mx-auto">
        {/* Mobile: Stack vertically, Desktop: Side by side */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 w-full">
          {/* Track 1 */}
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="w-full max-w-sm lg:max-w-md"
          >
            <MatchupCard
              track={matchup.track1}
              onSelect={handleTrackSelect}
              disabled={isProcessing}
              isSelected={selectedTrack?.id === matchup.track1.id}
            />
          </motion.div>

          {/* VS Divider - Different layouts for mobile/desktop */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6, duration: 0.3 }}
            className="flex items-center justify-center lg:mx-4"
          >
            <div className="bg-primary text-primary-foreground rounded-full w-12 h-12 lg:w-16 lg:h-16 flex items-center justify-center text-lg lg:text-xl font-bold shadow-lg">
              VS
            </div>
          </motion.div>

          {/* Track 2 */}
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="w-full max-w-sm lg:max-w-md"
          >
            <MatchupCard
              track={matchup.track2}
              onSelect={handleTrackSelect}
              disabled={isProcessing}
              isSelected={selectedTrack?.id === matchup.track2.id}
            />
          </motion.div>
        </div>
      </div>

      {/* Instructions */}
      {!isProcessing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-8"
        >
          <p className="text-muted-foreground">
            Click on your preferred track to vote
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
