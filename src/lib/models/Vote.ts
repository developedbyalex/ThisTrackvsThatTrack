import mongoose from 'mongoose';

const VoteSchema = new mongoose.Schema({
  trackId: {
    type: String,
    required: true,
  },
  trackName: {
    type: String,
    required: false,
  },
  circuit: {
    type: String,
    required: false,
  },
  country: {
    type: String,
    required: false,
  },
  round: {
    type: Number,
    required: false,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Create indexes for better performance
VoteSchema.index({ trackId: 1 });
VoteSchema.index({ timestamp: -1 });

export default mongoose.models.Vote || mongoose.model('Vote', VoteSchema);
