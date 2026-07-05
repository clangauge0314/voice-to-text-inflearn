import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import AuthModal from '../components/AuthModal/AuthModal'
import LeftSidebar from '../components/LeftSidebar/LeftSidebar'
import SidebarToggle from '../components/LeftSidebar/SidebarToggle'
import Navbar from '../components/Navbar/Navbar'
import { useAuthInit } from '../hooks/useAuthInit'
import { useMemoInit } from '../hooks/useMemoInit'
import { useUsageInit } from '../hooks/useUsageInit'

const MainLayout = () => {
  useAuthInit()
  useUsageInit()
  useMemoInit()

  return (
    <div className="flex h-screen overflow-hidden">
      <LeftSidebar />
      <SidebarToggle />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
          <Outlet />
        </main>
      </div>
      <AuthModal />
      <Toaster position="top-center" richColors />
    </div>
  )
}

export default MainLayout
