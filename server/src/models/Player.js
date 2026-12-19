import mongoose from 'mongoose'

const ratingSchema = new mongoose.Schema({
  rating: { type: Number, default: 1200 },
  games: { type: Number, default: 0 },
  wins: { type: Number, default: 0 },
  losses: { type: Number, default: 0 },
  draws: { type: Number, default: 0 },
  peak: { type: Number, default: 1200 },
}, { _id: false })

const playerSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 24 },
  passwordHash: { type: String, select: false },
  emailVerified: { type: Boolean, default: false },
  emailVerificationTokenHash: { type: String, select: false },
  emailVerificationExpiresAt: { type: Date, select: false },
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
  googleId: { type: String, sparse: true, unique: true },
  name: { type: String, default: '' },
  avatar: { type: String, default: '' },
  ratings: {
    bullet: { type: ratingSchema, default: () => ({}) },
    blitz: { type: ratingSchema, default: () => ({}) },
    rapid: { type: ratingSchema, default: () => ({}) },
    classical: { type: ratingSchema, default: () => ({}) },
  },
  totalGamesPlayed: { type: Number, default: 0 },
  wins: { type: Number, default: 0 },
  losses: { type: Number, default: 0 },
  draws: { type: Number, default: 0 },
  averageAccuracy: { type: Number, default: 0 },
  lastLogin: { type: Date, default: null },
}, { timestamps: true })

export default mongoose.model('Player', playerSchema)
