import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAdminAuthStore } from '../../../stores/adminAuthStore'

const DashboardHeader = () => {
  const navigate = useNavigate()
  const admin = useAdminAuthStore((state) => state.admin)
  const logout = useAdminAuthStore((state) => state.logout)

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-black/10 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-white/10">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-black/45 dark:text-white/45">Overview</p>
        <h1 className="mt-1 text-2xl font-semibold text-black dark:text-white">관리자 대시보드</h1>
        {admin ? (
          <p className="mt-2 text-sm text-black/60 dark:text-white/60">
            {admin.name} · {admin.email}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={handleLogout}
        className="inline-flex items-center gap-2 self-start rounded-md border border-black/20 px-3 py-2 text-sm text-black transition-colors hover:bg-black/5 dark:border-white/20 dark:text-white dark:hover:bg-white/5"
      >
        <LogOut size={16} aria-hidden />
        로그아웃
      </button>
    </div>
  )
}

export default DashboardHeader
