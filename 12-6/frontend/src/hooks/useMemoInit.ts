import { useEffect } from 'react'
import { useAuthStore } from '../stores/authStore'
import { useMemoStore } from '../stores/memoStore'

export function useMemoInit() {
  const user = useAuthStore((state) => state.user)

  useEffect(() => {
    const { loadMemos, setMemos, clearSelection } = useMemoStore.getState()

    if (!user) {
      setMemos([])
      clearSelection()
      return
    }

    loadMemos().catch(() => {
      setMemos([])
      clearSelection()
    })
  }, [user])
}
