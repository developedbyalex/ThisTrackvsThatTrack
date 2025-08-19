import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import TournamentWin from '@/lib/models/TournamentWin';
import { fetchTracksServer } from '@/lib/tracks-server';

export async function GET() {
  try {
    await connectDB();
    
    // Get all tracks
    const tracks = fetchTracksServer();
    
    // Aggregate tournament wins by trackId
    const winAggregation = await TournamentWin.aggregate([
      {
        $group: {
          _id: '$trackId',
          wins: { $sum: 1 },
          trackName: { $first: '$trackName' },
          circuit: { $first: '$circuit' },
          country: { $first: '$country' }
        }
      },
      {
        $sort: { wins: -1 }
      }
    ]);
    
    // Create a map for quick lookup
    const winMap = new Map(
      winAggregation.map(item => [item._id, item.wins])
    );
    
    // Build leaderboard with track info - only show tracks with wins
    const tracksWithWins = tracks
      .map(track => ({
        track,
        votes: winMap.get(track.id) || 0 // Using 'votes' for compatibility with frontend
      }))
      .filter(entry => entry.votes > 0) // Only show tracks that have wins
      .sort((a, b) => b.votes - a.votes)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));

    console.log('Tracks with wins:', tracksWithWins.map(t => ({ 
      id: t.track.id, 
      name: t.track.name, 
      country: t.track.country, 
      wins: t.votes 
    })));

    const leaderboard = tracksWithWins;
    
    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}
