import { Router } from 'express'
import mongoose from 'mongoose'
import authRoutes from './auth.js'
import uploadRoutes from './uploads.js'
import usageRoutes from './usage.js'

const router = Router()

router.get('/health', (req, res) => {
  const db = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  res.json({ status: 'ok', db })
})

router.use('/auth', authRoutes)
router.use('/usage', usageRoutes)
router.use('/uploads', uploadRoutes)

export default router
