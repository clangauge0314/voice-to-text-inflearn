import '../src/config/env.js'
import mongoose from 'mongoose'
import { connectDB } from '../src/config/db.js'
import { getCreditPack, normalizeCreditPackId } from '../src/constants/creditPacks.js'
import Payment from '../src/models/Payment.js'
import User from '../src/models/User.js'

const standard = getCreditPack('standard')
if (!standard || standard.price !== 11900 || standard.audioSeconds !== 28800) {
  console.error('getCreditPack(standard) FAIL:', standard)
  process.exit(1)
}
console.log('getCreditPack(standard): OK', standard.price, standard.audioSeconds)

if (normalizeCreditPackId(' PLUS ') !== 'plus') {
  console.error('normalizeCreditPackId(" PLUS ") FAIL')
  process.exit(1)
}
console.log('normalizeCreditPackId(" PLUS "): OK → plus')

if (normalizeCreditPackId('invalid') !== null) {
  console.error('normalizeCreditPackId("invalid") FAIL')
  process.exit(1)
}
console.log('normalizeCreditPackId("invalid"): OK → null')

const uri = process.env.MONGODB_URI
if (!uri) {
  console.error('MONGODB_URI 없음 — Payment DB 테스트 스킵')
  process.exit(0)
}

await connectDB()

const email = `payment-model-test-${Date.now()}@example.com`
const user = await User.create({
  name: '결제모델테스트',
  email,
  password: 'secret123',
})

const pack = getCreditPack('nano')
const paymentId = `test-pay-${Date.now()}`

const payment = await Payment.create({
  user: user._id,
  paymentId,
  packId: 'nano',
  creditAudioSeconds: pack.audioSeconds,
  creditAiNotes: pack.aiNotes,
  orderName: `${pack.label} 크레딧 패키지`,
  amount: pack.price,
})

const found = await Payment.findById(payment._id).lean()
if (!found || found.status !== 'pending' || found.currency !== 'KRW') {
  console.error('Payment.create 조회 FAIL:', found)
  process.exit(1)
}
console.log('Payment.create: OK', found.paymentId, found.status)

let duplicateFailed = false
try {
  await Payment.create({
    user: user._id,
    paymentId,
    packId: 'nano',
    orderName: 'duplicate',
    amount: 2900,
  })
} catch (err) {
  if (err.code === 11000) duplicateFailed = true
}
if (!duplicateFailed) {
  console.error('paymentId unique 제약 FAIL')
  process.exit(1)
}
console.log('paymentId unique: OK')

await Payment.deleteOne({ _id: payment._id })
await User.deleteOne({ _id: user._id })
await mongoose.disconnect()
console.log('전체 검증 완료')
