import { Track } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Trophy, BarChart3 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { trackTournamentEvent } from './SwetrixAnalytics';
import confetti from 'canvas-confetti';

interface WinnerScreenProps {
  winner: Track;
  onViewLeaderboard: () => void;
  onPlayAgain: () => void;
}

export function WinnerScreen({ winner, onViewLeaderboard, onPlayAgain }: WinnerScreenProps) {
  const [imageError, setImageError] = useState(false);

  // Confetti effects
  const fireConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      
      // Since particles fall down, start a bit higher than random
      confetti(Object.assign({}, defaults, { 
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      }));
      confetti(Object.assign({}, defaults, { 
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      }));
    }, 250);
  };

  const fireworksConfetti = () => {
    const count = 200;
    const defaults = {
      origin: { y: 0.7 }
    };

    function fire(particleRatio: number, opts: Record<string, unknown>) {
      confetti(Object.assign({}, defaults, opts, {
        particleCount: Math.floor(count * particleRatio)
      }));
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });
    fire(0.2, {
      spread: 60,
    });
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  };

  useEffect(() => {
    // Initial celebration burst
    setTimeout(() => {
      fireworksConfetti();
    }, 500);

    // Continuous confetti rain
    setTimeout(() => {
      fireConfetti();
    }, 1000);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-4xl mx-auto px-4 text-center"
    >
      {/* Celebration Header */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mb-6 sm:mb-8"
      >
        <motion.div
          animate={{ 
            rotate: [0, -10, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 2,
            repeat: Infinity,
            repeatDelay: 3
          }}
          className="inline-block mb-4"
        >
          <Trophy className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 text-yellow-500 mx-auto" />
        </motion.div>
        <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
          Winner!
        </h1>
        <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground">
          🎉 Congratulations! 🎉
        </p>
      </motion.div>

      {/* Winner Card */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="mb-8"
      >
        <Card className="border-2 border-yellow-500 shadow-2xl">
          <CardContent className="p-8">
            {/* Country Flag */}
            <div className="flex justify-center mb-6">
              <img 
                src={`https://flagsapi.com/${winner.country}/flat/64.png`}
                alt={`${winner.country} flag`}
                className="w-16 h-12 object-cover rounded-md shadow-md"
                onError={(e) => {
                  // Fallback to country code if flag fails to load
                  const fallback = document.createElement('div');
                  fallback.className = 'w-16 h-12 bg-muted rounded-md flex items-center justify-center text-sm font-bold text-muted-foreground';
                  fallback.textContent = winner.country;
                  e.currentTarget.parentNode?.replaceChild(fallback, e.currentTarget);
                }}
              />
            </div>
            
            {/* Winner Image */}
            {winner.image && !imageError ? (
              <div className="relative mx-auto w-48 h-48 md:w-56 md:h-56 mb-6">
                <img
                  src={winner.image}
                  alt={`${winner.name} cover`}
                  className="w-full h-full object-cover rounded-lg shadow-lg"
                  onError={() => setImageError(true)}
                />
              </div>
            ) : (
              <div className="mx-auto w-48 h-48 md:w-56 md:h-56 bg-muted rounded-lg flex items-center justify-center mb-6 shadow-lg">
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-muted-foreground mb-2">
                    {winner.country}
                  </div>
                  <div className="text-sm text-muted-foreground">Champion</div>
                </div>
              </div>
            )}
            
            {/* Winner Name */}
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              {winner.name}
            </h2>
            {winner.circuit && (
              <p className="text-muted-foreground text-lg mb-2">
                {winner.circuit}
              </p>
            )}
            <p className="text-muted-foreground">
              Your tournament champion
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.5 }}
        className="flex flex-col sm:flex-row gap-4 justify-center"
      >
        <Button
          onClick={() => {
            trackTournamentEvent.viewLeaderboard();
            onViewLeaderboard();
          }}
          size="lg"
          variant="outline"
          className="text-lg px-8 py-3"
        >
          <BarChart3 className="w-5 h-5 mr-2" />
          View Leaderboard
        </Button>
        <Button
          onClick={onPlayAgain}
          size="lg"
          className="text-lg px-8 py-3"
        >
          Play Again
        </Button>
      </motion.div>
    </motion.div>
  );
}
