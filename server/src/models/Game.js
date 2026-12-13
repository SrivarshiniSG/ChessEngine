import mongoose from 'mongoose'

const gameSchema = new mongoose.Schema({
  whitePlayerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', default: null },
  blackPlayerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', default: null },
  timeControl: { type: String, required: true },
  initialTime: { type: Number, required: true },
  increment: { type: Number, default: 0 },
  status: { type: String, enum: ['ongoing', 'completed', 'abandoned'], default: 'ongoing' },
  result: { type: String, default: null },
  resultReason: { type: String, default: null },
  pgn: { type: String, default: '' },
  moves: { type: [mongoose.Schema.Types.Mixed], default: [] },
  accuracy: { white: { type: Number, default: null }, black: { type: Number, default: null } },
  ratings: {
    whiteBefore: { type: Number, default: null }, whiteAfter: { type: Number, default: null },
    blackBefore: { type: Number, default: null }, blackAfter: { type: Number, default: null },
  },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
}, { timestamps: true })

export default mongoose.model('Game', gameSchema)
