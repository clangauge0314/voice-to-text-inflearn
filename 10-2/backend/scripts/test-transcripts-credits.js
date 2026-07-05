import 'dotenv/config'
import fs from 'fs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import Transcript from '../src/models/Transcript.js'
import Upload from '../src/models/Upload.js'
import User from '../src/models/User.js'

const BASE = process.env.API_BASE ?? `http://localhost:${process.env.PORT ?? 1003}/api`
const DEFAULT_AUDIO = './scripts/audio/Monologue.ogg'

function authHeader(token) {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
}

async function parseJson(res) {
  return res.json().catch(() => ({}))
}

async function registerUser() {
  const email = `credit-test-${Date.now()}@example.com`
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '크레딧테스트', email, password: 'secret123' }),
  })
  const data = await parseJson(res)
  if (!res.ok || !data.token) {
    throw new Error(`회원가입 실패: ${data.error ?? res.status}`)
  }
  return { token: data.token, userId: data.user.id, email }
}

async function uploadAudio(token, filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`오디오 파일 없음: ${filePath}`)
  }

  const form = new FormData()
  const blob = new Blob([fs.readFileSync(filePath)])
  form.append('file', blob, filePath.split('/').pop())

  const res = await fetch(`${BASE}/uploads/audio`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  })
  const data = await parseJson(res)
  if (!res.ok || !data.id) {
    throw new Error(`업로드 실패: ${data.error ?? res.status}`)
  }
  return data
}

async function getUsage(token) {
  const res = await fetch(`${BASE}/usage/me`, { headers: authHeader(token) })
  const data = await parseJson(res)
  if (!res.ok) throw new Error(`usage 조회 실패: ${data.error ?? res.status}`)
  return data
}

async function postTranscript(token, uploadId) {
  const res = await fetch(`${BASE}/transcripts`, {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify({ uploadId }),
  })
  return { status: res.status, data: await parseJson(res) }
}

console.log('API_BASE:', BASE)
console.log('AUDIO:', DEFAULT_AUDIO)

try {
  await fetch(`${BASE}/health`)
} catch {
  throw new Error('서버에 연결할 수 없습니다. npm run dev 로 서버를 먼저 실행하세요.')
}

await mongoose.connect(process.env.MONGODB_URI)

const { token, userId, email } = await registerUser()
console.log('\n=== 새 사용자 ===')
console.log('email:', email)

console.log('\n=== 업로드 ===')
const uploaded = await uploadAudio(token, DEFAULT_AUDIO)
console.log('uploadId:', uploaded.id, uploaded.originalName)

console.log('\n=== GET /usage/me (전사 전) ===')
const usageBefore = await getUsage(token)
console.log('remainingSeconds:', usageBefore.remainingSeconds)

console.log('\n=== POST /transcripts (최초) ===')
const first = await postTranscript(token, uploaded.id)
console.log('HTTP', first.status, '(기대: 201)')
console.log('status:', first.data.status)
console.log('usage.remainingSeconds:', first.data.usage?.remainingSeconds)
console.log('words:', first.data.content?.words?.length ?? 0)

if (first.status !== 201 || first.data.status !== 'completed') {
  throw new Error(`최초 전사 실패: HTTP ${first.status} status=${first.data.status}`)
}

const usageAfter = await getUsage(token)
const deducted = usageBefore.remainingSeconds - usageAfter.remainingSeconds
console.log('\n=== GET /usage/me (전사 후) ===')
console.log('remainingSeconds:', usageAfter.remainingSeconds, `(차감: ${deducted.toFixed(3)}초)`)

if (deducted <= 0) {
  throw new Error('크레딧이 차감되지 않았습니다.')
}

const transcript = await Transcript.findOne({ upload: uploaded.id })
console.log('billedSeconds (DB):', transcript?.billedSeconds)

console.log('\n=== POST /transcripts (멱등) ===')
const second = await postTranscript(token, uploaded.id)
const usageRepost = await getUsage(token)
console.log('HTTP', second.status, '(기대: 200)')
console.log('status:', second.data.status)
console.log(
  '추가 차감 없음:',
  usageRepost.remainingSeconds === usageAfter.remainingSeconds ? 'OK' : 'FAIL',
  `(${usageAfter.remainingSeconds} → ${usageRepost.remainingSeconds})`,
)

if (second.status !== 200) {
  throw new Error(`멱등 요청 실패: HTTP ${second.status}`)
}

console.log('\n=== 403 크레딧 부족 테스트 ===')
const lowUser = await User.create({
  name: 'low-credit',
  email: `low-credit-${Date.now()}@example.com`,
  password: 'secret123',
  audioSecondsBalance: 1,
})
const lowToken = jwt.sign({ userId: lowUser._id.toString() }, process.env.JWT_SECRET, {
  expiresIn: '1h',
})
const lowUpload = await Upload.create({
  user: lowUser._id,
  originalName: uploaded.originalName,
  cloudinaryUrl: (await Upload.findById(uploaded.id)).cloudinaryUrl,
  publicId: `low-credit-${Date.now()}`,
  duration: (await Upload.findById(uploaded.id)).duration,
  format: (await Upload.findById(uploaded.id)).format,
  status: 'uploaded',
})

const denied = await postTranscript(lowToken, lowUpload._id.toString())
const lowAfter = await User.findById(lowUser._id)
console.log('HTTP', denied.status, '(기대: 403)')
console.log('error:', denied.data.error?.slice(0, 50))
console.log('잔액 유지:', lowAfter.audioSecondsBalance === 1 ? 'OK' : 'FAIL')

await Transcript.deleteOne({ upload: lowUpload._id })
await Upload.deleteOne({ _id: lowUpload._id })

await User.deleteOne({ _id: lowUser._id })

console.log('\nOK')

await mongoose.disconnect()
