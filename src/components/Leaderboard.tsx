import { Track } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ArrowLeft, Trophy, Medal, Award } from 'lucide-react';
import { useState, useEffect } from 'react';

interface LeaderboardEntry {
  track: Track;
  votes: number;
  rank: number;
}

interface LeaderboardProps {
  onBack: () => void;
}

export function Leaderboard({ onBack }: LeaderboardProps) {
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard');
      if (response.ok) {
        const data = await response.json();
        setLeaderboardData(data);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-lg font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20';
      case 2:
        return 'border-gray-400 bg-gray-50 dark:bg-gray-950/20';
      case 3:
        return 'border-amber-600 bg-amber-50 dark:bg-amber-950/20';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <motion.div 
        className="w-full max-w-5xl mx-auto px-4 py-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="space-y-6">
          <div className="w-16 h-16 mx-auto border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <div>
            <p className="text-xl font-medium text-muted-foreground">Loading champions...</p>
            <p className="text-sm text-muted-foreground mt-2">Gathering tournament results</p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-5xl mx-auto px-4 py-6"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex justify-start mb-6">
          <Button
            onClick={onBack}
            variant="outline"
            size="lg"
            className="hover:scale-105 transition-transform"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-2"
        >
          <h1 className="text-4xl md:text-5xl font-bold">
            Leaderboard
          </h1>
          <p className="text-lg text-muted-foreground">
            F1 Track Championship Rankings
          </p>
        </motion.div>
      </div>

      {/* Leaderboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="w-full"
      >
        {leaderboardData.length === 0 ? (
          <motion.div 
            className="text-center py-16 space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
              <Trophy className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <p className="text-muted-foreground text-xl font-medium">
                No champions yet
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Complete a tournament to crown the first champion
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {leaderboardData.map((entry, index) => (
              <motion.div
                key={entry.track.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1, duration: 0.4 }}
                className={`flex items-center justify-between p-4 rounded-lg border transition-all hover:shadow-md ${getRankColor(entry.rank)}`}
              >
                <div className="flex items-center space-x-4 flex-1">
                  {/* Rank Icon */}
                  <div className="flex-shrink-0">
                    {getRankIcon(entry.rank)}
                  </div>
                  
                  {/* Track Info */}
                  <div className="flex items-center space-x-3">
                    <img 
                      src={`https://flagsapi.com/${entry.track.country}/flat/32.png`}
                      alt={`${entry.track.country} flag`}
                      className="w-8 h-6 object-cover rounded-sm shadow-sm flex-shrink-0"
                      onError={(e) => {
                        // Fallback to country code if flag fails to load
                        const fallback = document.createElement('div');
                        fallback.className = 'w-8 h-6 bg-muted rounded-sm flex items-center justify-center text-xs font-bold text-muted-foreground flex-shrink-0';
                        fallback.textContent = entry.track.country;
                        e.currentTarget.parentNode?.replaceChild(fallback, e.currentTarget);
                      }}
                    />
                    <div>
                      <h3 className="font-semibold text-lg">
                        {entry.track.name}
                      </h3>
                      {entry.track.circuit && (
                        <p className="text-sm text-muted-foreground">
                          {entry.track.circuit}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Vote Count */}
                <div className="text-right">
                  <div className="text-2xl font-bold">
                    {entry.votes}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {entry.votes === 1 ? 'win' : 'wins'}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
