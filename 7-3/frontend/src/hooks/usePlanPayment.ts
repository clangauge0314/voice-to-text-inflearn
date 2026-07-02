import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import type { CreditPackId } from '../components/Membership/creditPacks'
import { useAuthModalStore } from '../stores/authModalStore'
import { useAuthStore } from '../stores/authStore'

export function usePlanPayment() {
  const user = useAuthStore((state) => state.user)
  const openLogin = useAuthModalStore((state) => state.openLogin)
  const [isPaying, setIsPaying] = useState(false)

  const requestPlanPayment = useCallback(
    async (_packId: CreditPackId) => {
      if (!user) {
        toast.error('로그인이 필요합니다.')
        openLogin()
        return
      }

      setIsPaying(true)
      try {
        toast.info('결제 기능은 다음 단계에서 제공됩니다.')
      } finally {
        setIsPaying(false)
      }
    },
    [user, openLogin],
  )

  return { requestPlanPayment, isPaying }
}
