import { Router } from 'express'
import mongoose from 'mongoose'
import { getCreditPack, normalizeCreditPackId } from '../constants/creditPacks.js'
import { authMiddleware } from '../middleware/auth.js'
import Payment from '../models/Payment.js'
import User from '../models/User.js'
import {
  fetchPortOnePaymentWithRetry,
  generatePortOneOrderId,
  getFrontendRedirectUrl,
  getPortOneChannelKey,
  getPortOneStoreId,
  resolvePortOnePaidAmount,
} from '../utils/portone.js'
import { ensureCurrentPeriod, toUsageResponse } from '../utils/usage.js'

const router = Router()

function buildOrderName(packId) {
  const pack = getCreditPack(packId)
  const minutes = Math.floor(pack.audioSeconds / 60)
  return `Voice-to-Text ${pack.label} 충전 (${minutes}분 · AI ${pack.aiNotes}회)`
}

async function applyCreditPack({ user, order, session }) {
  user.plan = 'credit'
  user.audioSecondsBalance = (user.audioSecondsBalance ?? 0) + order.creditAudioSeconds
  user.aiNotesBalance = (user.aiNotesBalance ?? 0) + order.creditAiNotes
  await user.save({ session })
}

async function verifyPortonePayment({ order }) {
  const payment = await fetchPortOnePaymentWithRetry(order.paymentId)

  if (payment.status !== 'PAID') {
    const error = new Error('결제가 완료되지 않았습니다.')
    error.statusCode = 400
    throw error
  }

  const paidAmount = resolvePortOnePaidAmount(payment)
  if (paidAmount == null || Math.trunc(paidAmount) !== Math.trunc(order.amount)) {
    const error = new Error('결제 금액이 주문 금액과 일치하지 않습니다.')
    error.statusCode = 400
    throw error
  }

  return payment
}

async function finalizePaidOrder({ orderId, userId }) {
  let updatedUser = null

  await mongoose.connection.transaction(async (session) => {
    const order = await Payment.findOne({ _id: orderId, user: userId }).session(session)
    if (!order) {
      const error = new Error('결제 내역을 찾을 수 없습니다.')
      error.statusCode = 404
      throw error
    }

    if (order.status === 'paid') {
      updatedUser = await User.findById(userId).session(session)
      return
    }

    const user = await User.findById(userId).session(session)
    if (!user) {
      const error = new Error('사용자를 찾을 수 없습니다.')
      error.statusCode = 404
      throw error
    }

    await applyCreditPack({ user, order, session })
    order.status = 'paid'
    order.portoneStatus = 'PAID'
    order.paidAt = new Date()
    await order.save({ session })
    updatedUser = user
  })

  return updatedUser
}

function resolveWebhookPaymentId(body) {
  const candidates = [
    body?.data?.paymentId,
    body?.data?.id,
    body?.paymentId,
    body?.id,
    body?.payment?.id,
  ]

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim()
    }
  }

  return null
}

router.post('/webhook/portone', async (req, res) => {
  try {
    const paymentId = resolveWebhookPaymentId(req.body)

    if (!paymentId) {
      return res.json({ ok: true, ignored: true })
    }

    const order = await Payment.findOne({ paymentId })
    if (!order) {
      return res.json({ ok: true, ignored: true })
    }

    const user = await User.findById(order.user)
    if (!user) {
      return res.json({ ok: true, ignored: true })
    }

    if (order.status === 'paid') {
      return res.json({ ok: true, alreadyProcessed: true })
    }

    await verifyPortonePayment({ order })
    await finalizePaidOrder({ orderId: order._id, userId: user._id })

    return res.json({ ok: true })
  } catch (err) {
    console.error('PortOne webhook 처리 실패:', err.portoneBody ?? err)
    return res.status(500).json({ error: '웹훅 처리에 실패했습니다.' })
  }
})

router.post('/prepare', authMiddleware, async (req, res) => {
  try {
    const packId = normalizeCreditPackId(req.body?.packId)
    if (!packId) {
      return res.status(400).json({ error: '유효하지 않은 충전 상품입니다.' })
    }

    const pack = getCreditPack(packId)
    const paymentId = generatePortOneOrderId('p')
    const orderName = buildOrderName(packId)

    await Payment.create({
      user: req.user._id,
      paymentId,
      packId,
      creditAudioSeconds: pack.audioSeconds,
      creditAiNotes: pack.aiNotes,
      orderName,
      amount: pack.price,
      currency: 'KRW',
      status: 'pending',
      paymentType: 'credit_pack',
    })

    return res.json({
      paymentId,
      packId,
      orderName,
      totalAmount: pack.price,
      currency: 'CURRENCY_KRW',
      storeId: getPortOneStoreId(),
      channelKey: getPortOneChannelKey(),
      redirectUrl: getFrontendRedirectUrl(),
      payMethod: 'CARD',
    })
  } catch (err) {
    console.error(err)
    const status = err.statusCode ?? 500
    return res.status(status).json({
      error: err.message ?? '결제 준비 중 오류가 발생했습니다.',
    })
  }
})

router.post('/complete', authMiddleware, async (req, res) => {
  try {
    const paymentId = typeof req.body?.paymentId === 'string' ? req.body.paymentId.trim() : ''
    if (!paymentId) {
      return res.status(400).json({ error: '결제 ID가 필요합니다.' })
    }

    const order = await Payment.findOne({ paymentId, user: req.user._id })
    if (!order) {
      return res.status(404).json({ error: '결제 내역을 찾을 수 없습니다.' })
    }

    if (order.status === 'paid') {
      const user = await User.findById(req.user._id)
      await ensureCurrentPeriod(user)
      return res.json({
        success: true,
        packId: order.packId,
        usage: toUsageResponse(user),
      })
    }

    await verifyPortonePayment({ order })
    const user = await finalizePaidOrder({ orderId: order._id, userId: req.user._id })
    await ensureCurrentPeriod(user)

    const pack = getCreditPack(order.packId)

    return res.json({
      success: true,
      packId: order.packId,
      usage: toUsageResponse(user),
      message: `${pack.label} 패키지 충전이 완료되었습니다.`,
    })
  } catch (err) {
    console.error(err)
    const status = err.statusCode ?? 500
    return res.status(status).json({
      error: err.message ?? '결제 완료 처리 중 오류가 발생했습니다.',
    })
  }
})

export default router
