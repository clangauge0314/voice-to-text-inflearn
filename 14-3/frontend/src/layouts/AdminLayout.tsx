import { useEffect, useState } from 'react'
import { checkAdminAccess } from '../lib/adminApi'
import AdminBlockedPage from '../pages/admin/AdminBlockedPage'
import { applyTheme, useThemeStore } from '../stores/themeStore'
import AdminLayoutContent from './AdminLayoutContent'

const AdminLayout = () => {
  const theme = useThemeStore((state) => state.theme)
  const [status, setStatus] = useState<'loading' | 'blocked' | 'allowed'>('loading')
  const [blockInfo, setBlockInfo] = useState<{ message: string; clientIp?: string }>({
    message: '',
  })

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    checkAdminAccess().then((result) => {
      if (result.allowed) {
        setStatus('allowed')
        return
      }

      setBlockInfo({
        message: result.error ?? '허용되지 않은 IP입니다.',
        clientIp: result.clientIp,
      })
      setStatus('blocked')
    })
  }, [])

  if (status === 'loading') {
    return <div className="min-h-screen bg-white dark:bg-black" />
  }

  if (status === 'blocked') {
    return <AdminBlockedPage message={blockInfo.message} clientIp={blockInfo.clientIp} />
  }

  return <AdminLayoutContent />
}

export default AdminLayout
