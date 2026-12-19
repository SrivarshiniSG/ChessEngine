import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'
import playerRoutes from './routes/players.js'
import { requireAuth } from './middleware/auth.js'

const app = express()
const port = Number(process.env.PORT || 3001)

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  throw new Error('MONGODB_URI and JWT_SECRET must be configured in server/.env')
}

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' }))
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', authRoutes)
app.use('/api/players', playerRoutes)
app.get('/api/private', requireAuth, (req, res) => res.json({ user: req.user }))
app.use((error, _req, res, _next) => {
  console.error(error)
  if (error?.code === 11000) return res.status(409).json({ message: 'Email or username is already in use.' })
  res.status(500).json({ message: 'Server error. Please try again.' })
})

await mongoose.connect(process.env.MONGODB_URI)
app.listen(port, () => console.log(`ChessEngine Backend listening on http://localhost:${port}`))
