import { Track } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
      <div className="w-full max-w-4xl mx-auto px-4 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-muted-foreground">Loading leaderboard...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-4xl mx-auto px-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <Button
          onClick={onBack}
          variant="outline"
          size="lg"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <motion.h1 
          className="text-3xl md:text-4xl font-bold"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          Leaderboard
        </motion.h1>
        <div></div> {/* Spacer for flex layout */}
      </div>

      {/* Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="text-center text-xl">
            F1 Track Rankings by Tournament Wins
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {leaderboardData.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                No tournament winners yet
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Complete a tournament to see results here
              </p>
            </div>
          ) : (
            <div className="space-y-2 p-6">
              {leaderboardData.map((entry, index) => (
                <motion.div
                  key={entry.track.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  className={`flex items-center justify-between p-4 rounded-lg border transition-all hover:shadow-md ${getRankColor(entry.rank)}`}
                >
                  <div className="flex items-center space-x-4">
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
        </CardContent>
      </Card>
    </motion.div>
  );
}
