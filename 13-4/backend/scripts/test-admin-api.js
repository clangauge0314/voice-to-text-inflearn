/**
 * 관리자 API 스모크 테스트 (access-check, auth, stats)
 *
 * 사전 조건:
 *   1. backend 폴더에서 npm run dev 실행 중
 *   2. npm run create-admin 으로 관리자 계정 생성
 *
 * 실행:
 *   cd backend
 *   npm run test:admin
 *
 * 환경 변수 (선택):
 *   ADMIN_TEST_EMAIL   기본 admin@example.com
 *   ADMIN_TEST_PASSWORD 기본 secret123
 *   API_BASE           기본 http://localhost:{PORT}/api
 */
import '../src/config/env.js'
import { connectDB } from '../src/config/db.js'
import Memo from '../src/models/Memo.js'
import Payment from '../src/models/Payment.js'
import Upload from '../src/models/Upload.js'
import User from '../src/models/User.js'
import { buildAdminStats } from '../src/utils/adminStats.js'
import mongoose from 'mongoose'

const BASE = process.env.API_BASE ?? `http://localhost:${process.env.PORT ?? 1001}/api`
const ADMIN_EMAIL = process.env.ADMIN_TEST_EMAIL ?? 'admin@example.com'
const ADMIN_PASSWORD = process.env.ADMIN_TEST_PASSWORD ?? 'secret123'

function authHeader(token) {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
}

async function parseJson(res) {
  return res.json().catch(() => ({}))
}

async function registerUser() {
  const email = `admin-api-test-${Date.now()}@example.com`
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '관리자API테스트', email, password: 'secret123' }),
  })
  const data = await parseJson(res)
  if (!res.ok || !data.token) {
    throw new Error(`유저 회원가입 실패: ${data.error ?? res.status}`)
  }
  return data.token
}

function assertStatsShape(stats) {
  const summaryKeys = ['users', 'memos', 'uploads', 'payments', 'revenue', 'newUsersThisWeek']
  for (const key of summaryKeys) {
    if (typeof stats.summary?.[key] !== 'number') {
      throw new Error(`summary.${key} 누락 또는 숫자 아님`)
    }
  }

  if (!Array.isArray(stats.dailyTrend) || stats.dailyTrend.length !== 7) {
    throw new Error(`dailyTrend 길이 오류: ${stats.dailyTrend?.length}`)
  }

  const trendKeys = ['date', 'users', 'memos', 'uploads', 'payments', 'revenue']
  for (const row of stats.dailyTrend) {
    for (const key of trendKeys) {
      if (row[key] === undefined) {
        throw new Error(`dailyTrend 행에 ${key} 누락`)
      }
    }
  }

  const dates = stats.dailyTrend.map((row) => row.date)
  const uniqueDates = new Set(dates)
  if (uniqueDates.size !== 7) {
    throw new Error('dailyTrend 날짜가 중복되거나 7일이 아님')
  }

  if (!Array.isArray(stats.packDistribution)) {
    throw new Error('packDistribution 배열 아님')
  }

  for (const pack of stats.packDistribution) {
    if (!pack.packId || typeof pack.count !== 'number' || typeof pack.revenue !== 'number') {
      throw new Error('packDistribution 항목 형식 오류')
    }
  }

  if (!Array.isArray(stats.recentUsers) || stats.recentUsers.length > 5) {
    throw new Error('recentUsers 형식 오류')
  }

  if (!Array.isArray(stats.recentPayments) || stats.recentPayments.length > 5) {
    throw new Error('recentPayments 형식 오류')
  }

  for (const payment of stats.recentPayments) {
    const keys = [
      'id',
      'paymentId',
      'packId',
      'packLabel',
      'amount',
      'orderName',
      'paidAt',
      'userName',
      'userEmail',
      'userId',
    ]
    for (const key of keys) {
      if (payment[key] === undefined) {
        throw new Error(`recentPayments 항목에 ${key} 누락`)
      }
    }
  }
}

// health
const healthRes = await fetch(`${BASE}/health`)
const health = await parseJson(healthRes)
if (!healthRes.ok || health.status !== 'ok') {
  console.error('health FAIL — npm run dev 가 실행 중인지 확인하세요:', health)
  process.exit(1)
}
console.log('GET /api/health: OK', health.db)

// access-check
const accessRes = await fetch(`${BASE}/admin/access-check`)
const access = await parseJson(accessRes)
if (!accessRes.ok || !access.allowed || !access.clientIp) {
  console.error('access-check FAIL:', accessRes.status, access)
  process.exit(1)
}
console.log('GET /admin/access-check: OK', access.clientIp)

// admin login
const loginRes = await fetch(`${BASE}/admin/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
})
const login = await parseJson(loginRes)
if (!loginRes.ok || !login.token || !login.admin?.email) {
  console.error('admin login FAIL:', loginRes.status, login)
  console.error('힌트: npm run create-admin -- --email ... --password ... --name ...')
  process.exit(1)
}
console.log('POST /admin/auth/login: OK', login.admin.email)

// admin me
const meRes = await fetch(`${BASE}/admin/auth/me`, { headers: authHeader(login.token) })
const me = await parseJson(meRes)
if (!meRes.ok || !me.admin?.id) {
  console.error('admin me FAIL:', meRes.status, me)
  process.exit(1)
}
console.log('GET /admin/auth/me: OK', me.admin.name)

// stats
const statsRes = await fetch(`${BASE}/admin/stats`, { headers: authHeader(login.token) })
const stats = await parseJson(statsRes)
if (!statsRes.ok) {
  console.error('admin stats FAIL:', statsRes.status, stats)
  process.exit(1)
}
try {
  assertStatsShape(stats)
} catch (err) {
  console.error('stats 응답 형식 FAIL:', err.message)
  process.exit(1)
}
console.log('GET /admin/stats: OK')
console.log('  summary:', stats.summary)
console.log('  dailyTrend:', stats.dailyTrend.map((row) => row.date).join(' → '))
console.log('  packDistribution:', stats.packDistribution.length, '종')
console.log('  recentUsers:', stats.recentUsers.length, '명')
console.log('  recentPayments:', stats.recentPayments.length, '건')

// stats without token → 401
const noTokenRes = await fetch(`${BASE}/admin/stats`)
if (noTokenRes.status !== 401) {
  console.error('stats without token FAIL:', noTokenRes.status)
  process.exit(1)
}
console.log('GET /admin/stats (토큰 없음) → 401: OK')

// user JWT on admin me → 401
const userToken = await registerUser()
const userMeRes = await fetch(`${BASE}/admin/auth/me`, { headers: authHeader(userToken) })
if (userMeRes.status !== 401) {
  console.error('user JWT on admin me FAIL:', userMeRes.status)
  process.exit(1)
}
console.log('GET /admin/auth/me (유저 JWT) → 401: OK')

// admin email user register → 403
const blockRegRes = await fetch(`${BASE}/auth/register`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'x', email: ADMIN_EMAIL, password: 'secret123' }),
})
const blockReg = await parseJson(blockRegRes)
if (blockRegRes.status !== 403) {
  console.error('admin email register FAIL:', blockRegRes.status, blockReg)
  process.exit(1)
}
console.log('POST /auth/register (admin 이메일) → 403: OK')

// IP block → 403
const ipBlockRes = await fetch(`${BASE}/admin/access-check`, {
  headers: { 'X-Forwarded-For': '203.0.113.1' },
})
const ipBlock = await parseJson(ipBlockRes)
if (ipBlockRes.status !== 403 || !ipBlock.clientIp) {
  console.error('IP block FAIL:', ipBlockRes.status, ipBlock)
  process.exit(1)
}
console.log('GET /admin/access-check (비허용 IP) → 403: OK', ipBlock.clientIp)

// buildAdminStats 직접 호출 (DB)
if (process.env.MONGODB_URI) {
  await connectDB()
  const directStats = await buildAdminStats({ User, Memo, Upload, Payment })
  assertStatsShape(directStats)
  await mongoose.disconnect()
  console.log('buildAdminStats (DB 직접): OK')
}

console.log('admin API smoke test 완료')
