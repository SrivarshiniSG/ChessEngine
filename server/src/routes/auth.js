import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Player from '../models/Player.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
const publicPlayer = player => ({
  id: player.id, username: player.username, email: player.email,
  name: player.name, avatar: player.avatar, ratings: player.ratings,
  totalGamesPlayed: player.totalGamesPlayed, wins: player.wins,
  losses: player.losses, draws: player.draws, averageAccuracy: player.averageAccuracy,
  createdAt: player.createdAt, updatedAt: player.updatedAt, lastLogin: player.lastLogin,
})

function issueToken(player) {
  return jwt.sign({ sub: player.id, username: player.username }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

router.post('/signup', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const username = String(req.body.username || '').trim()
    const password = String(req.body.password || '')
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email.' })
    if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) return res.status(400).json({ message: 'Username must be 3–24 letters, numbers, or underscores.' })
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    if (await Player.exists({ $or: [{ email }, { username }] })) return res.status(409).json({ message: 'Email or username is already in use.' })
    const player = await Player.create({ email, username, name: username, passwordHash: await bcrypt.hash(password, 12) })
    player.lastLogin = new Date()
    await player.save()
    res.status(201).json({ token: issueToken(player), player: publicPlayer(player) })
  } catch (error) { next(error) }
})

router.post('/signin', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const player = await Player.findOne({ email }).select('+passwordHash')
    if (!player || !player.passwordHash || !(await bcrypt.compare(String(req.body.password || ''), player.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' })
    }
    player.lastLogin = new Date()
    await player.save()
    res.json({ token: issueToken(player), player: publicPlayer(player) })
  } catch (error) { next(error) }
})

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const player = await Player.findById(req.user.sub)
    if (!player) return res.status(401).json({ message: 'Account no longer exists.' })
    res.json({ player: publicPlayer(player) })
  } catch (error) { next(error) }
})

export default router
