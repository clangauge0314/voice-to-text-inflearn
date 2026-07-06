import { randomUUID } from 'crypto'

export const PG_ORDER_ID_MAX_LENGTH = 40
export const INICIS_OID_MAX_LENGTH = PG_ORDER_ID_MAX_LENGTH

const PORTONE_API_BASE = 'https://api.portone.io'

function createConfigError(message) {
  const error = new Error(message)
  error.statusCode = 503
  return error
}

function getApiSecret() {
  const value = process.env.PORTONE_API_SECRET?.trim()
  if (!value) {
    throw createConfigError('PortOne API Secret이 설정되지 않았습니다.')
  }
  return value
}

export function getPortOneStoreId() {
  const value = process.env.PORTONE_STORE_ID?.trim()
  if (!value) {
    throw createConfigError('PortOne 스토어 ID가 설정되지 않았습니다.')
  }
  return value
}

export function getPortOneChannelKey() {
  const value = process.env.PORTONE_CHANNEL_KEY?.trim()
  if (!value) {
    throw createConfigError('PortOne 채널 키가 설정되지 않았습니다.')
  }
  return value
}

export function generatePortOneOrderId(prefix = '') {
  const uuid = randomUUID().replace(/-/g, '')
  const combined = `${prefix}${uuid}`
  if (combined.length <= PG_ORDER_ID_MAX_LENGTH) {
    return combined
  }
  return combined.slice(0, PG_ORDER_ID_MAX_LENGTH)
}

export function getFrontendRedirectUrl() {
  const base = (process.env.FRONTEND_URL || 'http://localhost:1000').replace(/\/$/, '')
  return `${base}/payment/complete`
}

function formatPortOneError(body, status) {
  if (body?.message && typeof body.message === 'string') {
    return body.message
  }
  if (body?.type && typeof body.type === 'string') {
    return `PortOne 오류: ${body.type}`
  }
  return `PortOne 결제 조회에 실패했습니다. (HTTP ${status})`
}

async function parsePortOneResponse(res) {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    return { message: text }
  }
}

export async function fetchPortOnePayment(paymentId) {
  const storeId = getPortOneStoreId()
  const apiSecret = getApiSecret()
  const url = `${PORTONE_API_BASE}/payments/${encodeURIComponent(paymentId)}?storeId=${encodeURIComponent(storeId)}`

  const res = await fetch(url, {
    headers: {
      Authorization: `PortOne ${apiSecret}`,
    },
  })

  const body = await parsePortOneResponse(res)

  if (res.status === 401) {
    const error = new Error(
      'PortOne 인증에 실패했습니다. V2 API Secret이 올바른지 확인해주세요. (PG 채널 키와 다릅니다)',
    )
    error.statusCode = 503
    error.portoneBody = body
    throw error
  }

  if (!res.ok) {
    const error = new Error(formatPortOneError(body, res.status))
    error.statusCode = res.status === 404 ? 404 : res.status >= 500 ? 503 : 400
    error.portoneBody = body
    throw error
  }

  return body
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export async function fetchPortOnePaymentWithRetry(paymentId, options = {}) {
  const { maxAttempts = 6, intervalMs = 1500 } = options
  let lastPayment = null
  let lastError = null

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const payment = await fetchPortOnePayment(paymentId)
      lastPayment = payment
      lastError = null

      if (payment.status === 'PAID') {
        return payment
      }
    } catch (err) {
      lastError = err
      if (err.statusCode !== 404) {
        throw err
      }
    }

    if (attempt < maxAttempts) {
      await sleep(intervalMs)
    }
  }

  if (lastPayment) {
    return lastPayment
  }

  if (lastError) {
    throw lastError
  }

  const error = new Error('결제 정보를 확인할 수 없습니다.')
  error.statusCode = 400
  throw error
}

export function resolvePortOnePaidAmount(payment) {
  if (typeof payment?.amount === 'number') {
    return payment.amount
  }
  if (payment?.amount?.total != null) {
    return payment.amount.total
  }
  return null
}
