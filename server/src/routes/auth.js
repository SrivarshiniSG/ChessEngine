import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { createHash, randomBytes } from 'node:crypto'
import Player from '../models/Player.js'
import { requireAuth } from '../middleware/auth.js'
import { sendEmail } from '../services/mailer.js'

const router = Router()

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

function getClientUrl() {
  return (process.env.CLIENT_ORIGIN || 'http://localhost:5173').replace(/\/$/, '')
}

function publicPlayer(player) {
  return {
    id: player.id,
    username: player.username,
    email: player.email,
    name: player.name,
    avatar: player.avatar,
    ratings: player.ratings,
    totalGamesPlayed: player.totalGamesPlayed,
    wins: player.wins,
    losses: player.losses,
    draws: player.draws,
    averageAccuracy: player.averageAccuracy,
    createdAt: player.createdAt,
    updatedAt: player.updatedAt,
    lastLogin: player.lastLogin,
  }
}

function issueToken(player) {
  return jwt.sign({ sub: player.id, username: player.username }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

async function createGoogleUsername() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const number = randomBytes(4).readUInt32BE(0)
    const username = `player${number}`
    if (!(await Player.exists({ username }))) {
      return username
    }
  }
  throw new Error('Could not create an available player username.')
}

router.post('/google', async (req, res, next) => {
  try {
    const accessToken = String(req.body.accessToken || '')
    if (!accessToken || !process.env.GOOGLE_CLIENT_ID) {
      return res.status(400).json({ message: 'Google sign-in is not configured.' })
    }
  
    const tokenResponse = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`)
    if (!tokenResponse.ok) {
      return res.status(401).json({ message: 'Google sign-in could not be verified.' })
    }
    const tokenDetails = await tokenResponse.json()
    if (tokenDetails.aud !== process.env.GOOGLE_CLIENT_ID) {
      return res.status(401).json({ message: 'Google sign-in could not be verified.' })
    }

    const googleResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!googleResponse.ok) {
      return res.status(401).json({ message: 'Google sign-in could not be verified.' })
    }
    const profile = await googleResponse.json()
    if (!profile?.email || !profile.email_verified) {
      return res.status(401).json({ message: 'Google could not verify this email address.' })
    }

    const email = profile.email.toLowerCase()
    let player = await Player.findOne({ $or: [{ googleId: profile.sub }, { email }] })

    if (!player) {
      try {
        player = await Player.create({
          email,
          username: await createGoogleUsername(),
          name: profile.name || email.split('@')[0],
          avatar: profile.picture || '',
          googleId: profile.sub,
          emailVerified: true,
          lastLogin: new Date(),
        })
      } catch (error) {
        if (error.code !== 11000) throw error
        player = await Player.findOne({ $or: [{ googleId: profile.sub }, { email }] })
        if (!player) throw error
      }
    }

    player.googleId = profile.sub
    player.emailVerified = true
    player.lastLogin = new Date()
    if (!player.name) player.name = profile.name || player.username
    if (!player.avatar) player.avatar = profile.picture || ''
    await player.save()

    res.json({ token: issueToken(player), player: publicPlayer(player) })
  } catch (error) {
    next(error)
  }
})

router.post('/signup', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const username = String(req.body.username || '').trim()
    const password = String(req.body.password || '')
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Enter a valid email.' })
    }
    if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) {
      return res.status(400).json({
        message: 'Username must be 3–24 letters, numbers, or underscores.',
      })
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    }
    if (await Player.exists({ $or: [{ email }, { username }] })) {
      return res.status(409).json({ message: 'Email or username is already in use.' })
    }

    const verificationToken = randomBytes(32).toString('base64url')
    const player = await Player.create({
      email,
      username,
      name: username,
      passwordHash: await bcrypt.hash(password, 12),
      emailVerificationTokenHash: hashToken(verificationToken),
      emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    })

    const link = `${getClientUrl()}/verify-email?token=${encodeURIComponent(verificationToken)}`
    try {
      await sendEmail({
        to: email,
        subject: 'ChessEngine | Verify your email',
        text: `Welcome to ChessEngine, ${username}!

Verify your email within 24 hours to finish setting up your account:
${link}

If you did not create a ChessEngine account, you can ignore this email.

The ChessEngine Team`,
        html: `
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#0b1326;font-family:Arial,sans-serif;color:#dae2fd">
            <tr><td align="center" style="padding:24px 12px">
              <table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:560px;background:#171f33;border:1px solid #3c4a42;border-radius:12px">
                <tr><td style="padding:28px">
                  <p style="margin:0 0 20px;color:#4997d0;font-size:18px;font-weight:bold;text-align:center">ChessEngine</p>
                  <h1 style="margin:0 0 14px;color:#dae2fd;font-size:24px">Welcome, ${username}!</h1>
                  <p style="margin:0 0 22px;color:#bbcabf;font-size:16px;line-height:1.5">Verify your email to finish setting up your account. This link expires in 24 hours.</p>
                  <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td bgcolor="#4997d0" style="border-radius:8px">
                    <a href="${link}" style="display:inline-block;padding:14px 22px;color:#001e31;text-decoration:none;font-weight:bold">Verify email</a>
                  </td></tr></table>
                  <p style="margin:24px 0 0;color:#bbcabf;font-size:13px;line-height:1.5">If the button doesn’t work, <a href="${link}" style="color:#91ccff">Click Here</a>.</p>
                  <p style="margin:22px 0 0;color:#bbcabf;font-size:13px">If you didn’t create an account, you can ignore this email.</p>
                  <p style="margin:12px 0 0;color:#dae2fd">The ChessEngine Team</p>
                </td></tr>
              </table>
            </td></tr>
          </table>`,
      })
    } catch (error) {
      await Player.deleteOne({ _id: player._id })
      throw error
    }
    res.status(201).json({ message: 'Account created. Check your email for a verification link.' })
  } catch (error) {
    next(error)
  }
})

router.post('/signin', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const player = await Player.findOne({ email }).select('+passwordHash')
    const passwordMatches = player?.passwordHash
      && await bcrypt.compare(String(req.body.password || ''), player.passwordHash)

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Email or password is incorrect.' })
    }

    if (!player.emailVerified) {
      return res.status(403).json({ message: 'Verify your email before signing in.' })
    }

    player.lastLogin = new Date()
    await player.save()
    res.json({ token: issueToken(player), player: publicPlayer(player) })
  } catch (error) {
    next(error)
  }
})

router.post('/verify-email', async (req, res, next) => {
  try {
    const token = String(req.body.token || '')
    if (!token) {
      return res.status(400).json({ message: 'Verification link is invalid or expired.' })
    }

    const player = await Player.findOne({
      emailVerificationTokenHash: hashToken(token),
      emailVerificationExpiresAt: { $gt: new Date() },
    }).select('+emailVerificationTokenHash +emailVerificationExpiresAt')
    if (!player) {
      return res.status(400).json({ message: 'Verification link is invalid or expired.' })
    }

    player.emailVerified = true
    player.emailVerificationTokenHash = undefined
    player.emailVerificationExpiresAt = undefined
    await player.save()
    res.json({ message: 'Email verified. You can now sign in.' })
  } catch (error) {
    next(error)
  }
})

router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const player = await Player.findOne({ email, emailVerified: true })

    if (player) {
      const token = randomBytes(32).toString('base64url')
      player.passwordResetTokenHash = hashToken(token)
      player.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000)
      await player.save()

      const link = `${getClientUrl()}/reset-password?token=${encodeURIComponent(token)}`
      await sendEmail({
        to: email,
        subject: 'ChessEngine | Password reset',
        text: `We received a request to reset your ChessEngine password.

Use this link within 1 hour to choose a new password:
${link}

If you did not request a reset, you can ignore this email. Your password will remain unchanged.

The ChessEngine Team`,
        html: `
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#0b1326;font-family:Arial,sans-serif;color:#dae2fd">
            <tr><td align="center" style="padding:24px 12px">
              <table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:560px;background:#171f33;border:1px solid #3c4a42;border-radius:12px">
                <tr><td style="padding:28px">
                  <p style="margin:0 0 20px;color:#4997d0;font-size:18px;font-weight:bold;text-align:center">ChessEngine</p>
                  <h1 style="margin:0 0 14px;color:#dae2fd;font-size:24px">Reset your password</h1>
                  <p style="margin:0 0 22px;color:#bbcabf;font-size:16px;line-height:1.5">We received a request to reset your password. This link expires in one hour.</p>
                  <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td bgcolor="#4997d0" style="border-radius:8px">
                    <a href="${link}" style="display:inline-block;padding:14px 22px;color:#001e31;text-decoration:none;font-weight:bold">Reset password</a>
                  </td></tr></table>
                  <p style="margin:24px 0 0;color:#bbcabf;font-size:13px;line-height:1.5">If the button doesn’t work, <a href="${link}" style="color:#91ccff">Click Here</a>.</p>
                  <p style="margin:22px 0 0;color:#bbcabf;font-size:13px">If you didn’t request a reset, you can ignore this email.</p>
                  <p style="margin:12px 0 0;color:#dae2fd">The ChessEngine Team</p>
                </td></tr>
              </table>
            </td></tr>
          </table>`,
      })
      return res.json({
        message: 'Password reset email sent. Check your inbox for the link.',
      })
    }

    res.json({ message: 'Account does not exist or is not verified yet.' })
  } catch (error) {
    next(error)
  }
})

router.post('/reset-password', async (req, res, next) => {
  try {
    const token = String(req.body.token || '')
    const password = String(req.body.password || '')
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    }
    if (!token) {
      return res.status(400).json({ message: 'Reset link is invalid or expired.' })
    }

    const player = await Player.findOne({
      passwordResetTokenHash: hashToken(token),
      passwordResetExpiresAt: { $gt: new Date() },
    }).select('+passwordResetTokenHash +passwordResetExpiresAt +passwordHash')
    
    if (!player) {
      return res.status(400).json({ message: 'Reset link is invalid or expired.' })
    }

    player.passwordHash = await bcrypt.hash(password, 12)
    player.passwordResetTokenHash = undefined
    player.passwordResetExpiresAt = undefined
    await player.save()
    res.json({ message: 'Password updated. You can now sign in.' })
  } catch (error) {
    next(error)
  }
})

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const player = await Player.findById(req.user.sub)
    if (!player) {
      return res.status(401).json({ message: 'Account no longer exists.' })
    }
    res.json({ player: publicPlayer(player) })
  } catch (error) {
    next(error)
  }
})

export default router
