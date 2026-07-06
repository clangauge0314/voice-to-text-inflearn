import { Link, Outlet } from 'react-router-dom'
import AppToaster from '../components/AppToaster/AppToaster'
import { useAdminAuthInit } from '../hooks/useAdminAuthInit'
import { useAdminAuthStore } from '../stores/adminAuthStore'

const AdminLayoutContent = () => {
  useAdminAuthInit()
  const admin = useAdminAuthStore((state) => state.admin)

  return (
    <div className="min-h-screen bg-white text-black">
      <header className="sticky top-0 z-10 border-b border-black/10 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link to="/admin" className="text-sm font-semibold">
            Admin Page
          </Link>
          {admin ? <span className="text-sm text-black/60">{admin.name}</span> : null}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
      <AppToaster />
    </div>
  )
}

export default AdminLayoutContent
