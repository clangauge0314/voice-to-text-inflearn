import { Outlet, useMatch } from 'react-router-dom'
import { useEffect } from 'react'
import { Toaster } from 'sonner'
import AuthModal from '../components/AuthModal/AuthModal'
import LeftSidebar from '../components/LeftSidebar/LeftSidebar'
import SidebarToggle from '../components/LeftSidebar/SidebarToggle'
import Navbar from '../components/Navbar/Navbar'
import { useAuthInit } from '../hooks/useAuthInit'
import { useMemoInit } from '../hooks/useMemoInit'
import { useUsageInit } from '../hooks/useUsageInit'
import { useRightSidebarStore } from '../stores/rightSidebarStore'

const isMobileViewport = () => window.matchMedia('(max-width: 767px)').matches

const MainLayout = () => {
  useAuthInit()
  useUsageInit()
  useMemoInit()

  const isMemoPage = useMatch({ path: '/memo/:id', end: true })
  const closeRightSidebar = useRightSidebarStore((state) => state.close)

  useEffect(() => {
    if (!isMemoPage && isMobileViewport()) {
      closeRightSidebar()
    }
  }, [closeRightSidebar, isMemoPage])

  return (
    <div className="flex h-screen overflow-hidden">
      <LeftSidebar />
      <SidebarToggle />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
          <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
            <Outlet />
          </div>
        </main>
      </div>
      <AuthModal />
      <Toaster position="top-center" richColors />
    </div>
  )
}

export default MainLayout
