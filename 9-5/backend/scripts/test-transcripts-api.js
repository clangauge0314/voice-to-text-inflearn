import 'dotenv/config'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import Upload from '../src/models/Upload.js'
import { getWhisperxHealthStatus } from '../src/utils/checkWhisperx.js'

const BASE = process.env.API_BASE ?? `http://localhost:${process.env.PORT ?? 1003}/api`
const uploadIdArg = process.argv[2]

function authHeader(userId) {
  const token = jwt.sign({ userId: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '1h' })
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
}

async function request(method, path, { userId, body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: userId ? authHeader(userId) : { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

await mongoose.connect(process.env.MONGODB_URI)

const upload = uploadIdArg
  ? await Upload.findById(uploadIdArg)
  : await Upload.findOne().sort({ createdAt: -1 })

if (!upload) {
  throw new Error('Upload 없음 — 먼저 파일을 업로드하거나 uploadId를 인자로 전달하세요.')
}

console.log('API_BASE:', BASE)
console.log('Upload:', upload._id.toString(), upload.originalName)
console.log('User:', upload.user.toString())

console.log('\n=== GET /health ===')
try {
  const health = await request('GET', '/health')
  console.log('HTTP', health.status, health.data)
} catch (err) {
  console.error('서버에 연결할 수 없습니다. npm run dev 로 서버를 먼저 실행하세요.')
  throw err
}

console.log('\n=== getWhisperxHealthStatus ===')
console.log(await getWhisperxHealthStatus())

console.log('\n=== POST /transcripts (최초 또는 completed) ===')
const first = await request('POST', '/transcripts', {
  userId: upload.user,
  body: { uploadId: upload._id.toString() },
})
console.log('HTTP', first.status)
console.log('status:', first.data.status, 'id:', first.data.id)
console.log('words:', first.data.content?.words?.length ?? 0, 'segments:', first.data.content?.segments?.length ?? 0)
if (first.data.error) console.log('error:', first.data.error)

const transcriptId = first.data.id
if (!transcriptId) {
  throw new Error('transcript id 없음 — 응답 확인 필요')
}

console.log('\n=== POST /transcripts (멱등) ===')
const second = await request('POST', '/transcripts', {
  userId: upload.user,
  body: { uploadId: upload._id.toString() },
})
console.log('HTTP', second.status, '(기대: 200 if completed, 201 if 재시도)')
console.log('status:', second.data.status, 'same id:', second.data.id === transcriptId)

console.log('\n=== GET /transcripts/:id ===')
const got = await request('GET', `/transcripts/${transcriptId}`, { userId: upload.user })
console.log('HTTP', got.status, 'status:', got.data.status)

console.log('\n=== POST /transcripts (타인 upload 시뮬레이션) ===')
const otherUpload = await Upload.findOne({ user: { $ne: upload.user } }).sort({ createdAt: -1 })
if (otherUpload) {
  const forbidden = await request('POST', '/transcripts', {
    userId: upload.user,
    body: { uploadId: otherUpload._id.toString() },
  })
  console.log('HTTP', forbidden.status, '(기대: 404)', forbidden.data.error)
} else {
  console.log('skip — 다른 사용자 Upload 없음')
}

console.log('\nOK')

await mongoose.disconnect()
