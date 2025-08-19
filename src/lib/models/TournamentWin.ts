import mongoose from 'mongoose';

const TournamentWinSchema = new mongoose.Schema({
  trackId: {
    type: String,
    required: true,
  },
  trackName: {
    type: String,
    required: true,
  },
  circuit: {
    type: String,
    required: false,
  },
  country: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Create indexes for better performance
TournamentWinSchema.index({ trackId: 1 });
TournamentWinSchema.index({ timestamp: -1 });

export default mongoose.models.TournamentWin || mongoose.model('TournamentWin', TournamentWinSchema);
