import { useAdminAuthStore } from '../stores/adminAuthStore'

const API_BASE = '/api/admin'

interface ApiError {
  error?: string
  clientIp?: string
}

async function parseErrorBody(response: Response): Promise<ApiError> {
  try {
    return (await response.json()) as ApiError
  } catch {
    return { error: '요청에 실패했습니다.' }
  }
}

export class AdminApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'AdminApiError'
    this.status = status
  }
}

export async function adminApiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useAdminAuthStore.getState().token
  const headers = new Headers(options.headers)

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new Error('서버에 연결할 수 없습니다. 백엔드(npm run dev)가 실행 중인지 확인해주세요.')
  }

  if (!response.ok) {
    const data = await parseErrorBody(response)
    throw new AdminApiError(data.error ?? '요청에 실패했습니다.', response.status)
  }

  return response.json() as Promise<T>
}

export interface AdminUser {
  id: string
  name: string
  email: string
}

export interface AdminAuthResponse {
  token: string
  admin: AdminUser
}

export function adminLogin(email: string, password: string) {
  return adminApiFetch<AdminAuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function fetchAdminMe() {
  return adminApiFetch<{ admin: AdminUser }>('/auth/me')
}

export interface AdminAccessCheckResult {
  allowed: boolean
  clientIp?: string
  error?: string
}

export async function checkAdminAccess(): Promise<AdminAccessCheckResult> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}/access-check`)
  } catch {
    return { allowed: false, error: '서버에 연결할 수 없습니다.' }
  }

  const data = await parseErrorBody(response)

  if (response.status === 403) {
    return {
      allowed: false,
      clientIp: data.clientIp,
      error: data.error ?? '허용되지 않은 IP입니다.',
    }
  }

  if (!response.ok) {
    return { allowed: false, error: data.error ?? '요청에 실패했습니다.' }
  }

  return { allowed: true, clientIp: data.clientIp }
}

export interface AdminStatsSummary {
  users: number
  memos: number
  uploads: number
  payments: number
  revenue: number
  newUsersThisWeek: number
}

export interface AdminDailyTrend {
  date: string
  users: number
  memos: number
  uploads: number
  payments: number
  revenue: number
}

export interface AdminPackDistribution {
  packId: string
  count: number
  revenue: number
}

export interface AdminRecentUser {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface AdminRecentPayment {
  id: string
  paymentId: string
  packId: string
  packLabel: string
  amount: number
  orderName: string
  paidAt: string | null
  userName: string | null
  userEmail: string | null
  userId: string | null
}

export interface AdminStats {
  summary: AdminStatsSummary
  dailyTrend: AdminDailyTrend[]
  packDistribution: AdminPackDistribution[]
  recentUsers: AdminRecentUser[]
  recentPayments: AdminRecentPayment[]
}

export function fetchAdminStats() {
  return adminApiFetch<AdminStats>('/stats')
}
