import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import TournamentWin from '@/lib/models/TournamentWin';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { trackId, trackName, circuit, country } = body;
    
    if (!trackId || !trackName || !country) {
      return NextResponse.json(
        { error: 'Track ID, name, and country are required' },
        { status: 400 }
      );
    }
    
    const tournamentWin = new TournamentWin({
      trackId,
      trackName,
      circuit,
      country,
      timestamp: new Date()
    });
    
    await tournamentWin.save();
    
    return NextResponse.json(
      { success: true, winId: tournamentWin._id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error saving tournament win:', error);
    return NextResponse.json(
      { error: 'Failed to save tournament win' },
      { status: 500 }
    );
  }
}
