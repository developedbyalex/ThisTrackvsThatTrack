'use client';

import { useEffect } from 'react';
import * as Swetrix from 'swetrix';

export function SwetrixAnalytics() {
  useEffect(() => {
    // Initialize Swetrix with your project ID
    Swetrix.init('zFKaPD67JbEP');
    
    // Track page views
    Swetrix.trackViews();
    
    console.log('Swetrix analytics initialized');
  }, []);

  // This component doesn't render anything
  return null;
}

// Export functions for custom event tracking - disabled for build
export const trackEvent = (event: string, data?: Record<string, unknown>) => {
  console.log('Event:', event, data);
};

// Track specific tournament events - simplified for build
export const trackTournamentEvent = {
  start: () => console.log('Tournament started'),
  vote: (circuitName: string, round: number) => console.log('Vote:', circuitName, round),
  complete: (winner: string) => console.log('Tournament complete:', winner),
  viewLeaderboard: () => console.log('Leaderboard viewed'),
};
