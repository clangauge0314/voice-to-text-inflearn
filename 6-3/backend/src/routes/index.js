import { Router } from 'express'
import mongoose from 'mongoose'
import uploadRoutes from './uploads.js'

const router = Router()

router.get('/health', (req, res) => {
  const db = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  res.json({ status: 'ok', db })
})

router.use('/uploads', uploadRoutes)

export default router
