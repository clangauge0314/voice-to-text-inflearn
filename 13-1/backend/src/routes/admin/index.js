import { Router } from 'express'
import { ipWhitelistMiddleware } from '../../middleware/ipWhitelist.js'
import { getClientIp } from '../../utils/clientIp.js'
import authRoutes from './auth.js'

const router = Router()

router.use(ipWhitelistMiddleware)

router.get('/access-check', (req, res) => {
  res.json({ allowed: true, clientIp: getClientIp(req) })
})

router.use('/auth', authRoutes)

export default router
