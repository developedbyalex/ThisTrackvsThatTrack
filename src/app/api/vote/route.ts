import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Vote from '@/lib/models/Vote';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { trackId } = body;
    
    if (!trackId) {
      return NextResponse.json(
        { error: 'Track ID is required' },
        { status: 400 }
      );
    }
    
    const vote = new Vote({
      trackId,
      timestamp: new Date()
    });
    
    await vote.save();
    
    return NextResponse.json(
      { success: true, voteId: vote._id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error saving vote:', error);
    return NextResponse.json(
      { error: 'Failed to save vote' },
      { status: 500 }
    );
  }
}
