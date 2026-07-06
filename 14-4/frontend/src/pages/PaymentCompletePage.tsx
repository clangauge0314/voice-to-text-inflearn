import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { completePayment } from '../lib/api'
import { useAuthStore } from '../stores/authStore'
import { useUsageStore } from '../stores/usageStore'

const PaymentCompletePage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const setUsage = useUsageStore((state) => state.setUsage)
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function confirmPayment() {
      if (!user) {
        if (!cancelled) {
          setStatus('error')
          setMessage('로그인이 필요합니다.')
        }
        return
      }

      const code = searchParams.get('code')
      if (code) {
        if (!cancelled) {
          setStatus('error')
          setMessage(searchParams.get('message') ?? '결제가 취소되었거나 실패했습니다.')
        }
        return
      }

      const paymentId = searchParams.get('paymentId')?.trim()
      if (!paymentId) {
        if (!cancelled) {
          setStatus('error')
          setMessage('결제 정보를 찾을 수 없습니다.')
        }
        return
      }

      if (!cancelled) {
        setStatus('loading')
      }

      try {
        const result = await completePayment(paymentId)
        if (cancelled) return
        setUsage(result.usage)
        setStatus('success')
        setMessage(result.message ?? '크레딧 충전이 완료되었습니다.')
        toast.success('충전이 완료되었습니다.')
      } catch (err) {
        if (cancelled) return
        setStatus('error')
        setMessage(err instanceof Error ? err.message : '결제 확인에 실패했습니다.')
      }
    }

    void confirmPayment()

    return () => {
      cancelled = true
    }
  }, [retryCount, searchParams, setUsage, user])

  const handleRetry = () => {
    setStatus('loading')
    setRetryCount((count) => count + 1)
  }

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center bg-white px-6 py-16 text-center text-black dark:bg-black dark:text-white">
      {status === 'loading' && (
        <div className="max-w-md">
          <Loader2 size={40} className="mx-auto animate-spin text-black/70 dark:text-white/70" />
          <p className="mt-6 text-lg font-semibold">결제를 확인하는 중입니다...</p>
          <p className="mt-2 text-sm text-black/55 dark:text-white/55">
            PG 승인 반영까지 최대 10초 정도 걸릴 수 있습니다.
          </p>
        </div>
      )}

      {status === 'success' && (
        <div className="max-w-md">
          <h1 className="text-2xl font-bold">충전 완료</h1>
          <p className="mt-4 text-base text-black/70 dark:text-white/70">{message}</p>
          <Link
            to="/membership"
            className="mt-8 inline-flex items-center justify-center rounded-lg border border-black bg-black px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-black dark:border-white dark:bg-white dark:text-black dark:hover:bg-black dark:hover:text-white"
          >
            충전 페이지로 돌아가기
          </Link>
        </div>
      )}

      {status === 'error' && (
        <div className="max-w-md">
          <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-8 dark:border-red-800 dark:bg-red-950">
            <h1 className="text-2xl font-bold text-red-600 dark:text-red-400">결제 실패</h1>
            <p className="mt-4 text-base text-red-700 dark:text-red-300">{message}</p>
          </div>
          <p className="mt-3 text-sm text-black/50 dark:text-white/50">
            결제가 완료된 것으로 보이면 잠시 후 「충전 확인 다시 시도」를 눌러 주세요. 카드
            승인 문자가 왔는데도 실패하면 고객센터로 문의해 주세요.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            {user && searchParams.get('paymentId') && !searchParams.get('code') && (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center justify-center rounded-lg border border-black bg-black px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-black dark:border-white dark:bg-white dark:text-black dark:hover:bg-black dark:hover:text-white"
              >
                충전 확인 다시 시도
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/membership')}
              className="inline-flex items-center justify-center rounded-lg border border-black/20 px-5 py-2.5 text-sm font-medium text-black transition-colors hover:border-black hover:bg-black hover:text-white dark:border-white/20 dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
            >
              충전 페이지로 돌아가기
            </button>
            {!user && (
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-lg border border-black/20 px-5 py-2.5 text-sm font-medium text-black transition-colors hover:border-black hover:bg-black hover:text-white dark:border-white/20 dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
              >
                홈으로
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default PaymentCompletePage
