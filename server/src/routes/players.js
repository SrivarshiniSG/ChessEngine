import { Router } from 'express'
import Player from '../models/Player.js'
import Game from '../models/Game.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/:username', async (req, res, next) => {
  try {
    const player = await Player.findOne({ username: req.params.username })
    if (!player) return res.status(404).json({ message: 'Player not found.' })
    res.json({ player: {
      id: player.id, username: player.username, name: player.name, avatar: player.avatar,
      ratings: player.ratings, totalGamesPlayed: player.totalGamesPlayed, wins: player.wins,
      losses: player.losses, draws: player.draws, averageAccuracy: player.averageAccuracy,
      createdAt: player.createdAt,
    } })
  } catch (error) { next(error) }
})

router.get('/:username/games', async (req, res, next) => {
  try {
    const player = await Player.findOne({ username: req.params.username }).select('_id')
    if (!player) return res.status(404).json({ message: 'Player not found.' })
    const games = await Game.find({
      status: 'completed',
      $or: [{ whitePlayerId: player._id }, { blackPlayerId: player._id }],
    }).sort({ completedAt: -1 }).limit(50)
      .populate('whitePlayerId', 'username')
      .populate('blackPlayerId', 'username')
      .lean()
    res.json({ games: games.map(game => {
      const isWhite = String(game.whitePlayerId?._id || game.whitePlayerId) === String(player._id)
      const opponent = isWhite ? game.blackPlayerId : game.whitePlayerId
      const result = game.result === 'draw' ? 'draw' :
        ((game.result === 'white' && isWhite) || (game.result === 'black' && !isWhite) ? 'win' : 'loss')
      return {
        id: game._id,
        opponent: opponent?.username || 'Guest',
        timeControl: game.timeControl,
        result,
        accuracy: isWhite ? game.accuracy?.white : game.accuracy?.black,
        completedAt: game.completedAt,
      }
    }) })
  } catch (error) { next(error) }
})

router.patch('/:username', requireAuth, async (req, res, next) => {
  try {
    if (req.user.username !== req.params.username) return res.status(403).json({ message: 'You can only edit your own profile.' })
    const updates = {}
    if (typeof req.body.name === 'string') updates.name = req.body.name.trim().slice(0, 60)
    if (typeof req.body.avatar === 'string') updates.avatar = req.body.avatar.trim().slice(0, 2048)
    const player = await Player.findOneAndUpdate({ username: req.params.username }, { $set: updates }, { new: true, runValidators: true })
    if (!player) return res.status(404).json({ message: 'Player not found.' })
    res.json({ player: { id: player.id, username: player.username, name: player.name, avatar: player.avatar } })
  } catch (error) { next(error) }
})

export default router
