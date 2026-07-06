import { Loader2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { adminLogin } from '../../lib/adminApi'
import { useAdminAuthStore } from '../../stores/adminAuthStore'

const inputClassName =
  'w-full rounded-md border border-black/20 bg-white px-3 py-2 text-sm text-black outline-none transition-colors focus:border-black dark:border-white/20 dark:bg-black dark:text-white dark:focus:border-white'

const AdminLoginPage = () => {
  const navigate = useNavigate()
  const token = useAdminAuthStore((state) => state.token)
  const login = useAdminAuthStore((state) => state.login)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (token) {
    return <Navigate to="/admin" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { token: nextToken, admin } = await adminLogin(email, password)
      login(admin, nextToken)
      toast.success('관리자 로그인 성공')
      navigate('/admin', { replace: true })
    } catch (err) {
      const message = err instanceof Error ? err.message : '로그인에 실패했습니다.'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-white px-4 dark:bg-black">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-center text-xl font-semibold text-black dark:text-white">관리자 로그인</h1>
        <p className="mb-8 text-center text-sm text-black/60 dark:text-white/60">관리자 계정으로 로그인하세요.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-sm text-black/60 dark:text-white/60">
              이메일
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block text-sm text-black/60 dark:text-white/60">
              비밀번호
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClassName}
            />
          </div>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 dark:border-red-800 dark:bg-red-950">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-md border border-black bg-black px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-black disabled:opacity-50 dark:border-white dark:bg-white dark:text-black dark:hover:bg-black dark:hover:text-white"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : '로그인'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AdminLoginPage
