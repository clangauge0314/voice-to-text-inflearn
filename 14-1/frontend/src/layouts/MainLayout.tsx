import { Outlet, useMatch } from 'react-router-dom'
import { useEffect } from 'react'
import AppToaster from '../components/AppToaster/AppToaster'
import AuthModal from '../components/AuthModal/AuthModal'
import LeftSidebar from '../components/LeftSidebar/LeftSidebar'
import SidebarToggle from '../components/LeftSidebar/SidebarToggle'
import Navbar from '../components/Navbar/Navbar'
import ThemeToggle from '../components/ThemeToggle/ThemeToggle'
import { useAuthInit } from '../hooks/useAuthInit'
import { useMemoInit } from '../hooks/useMemoInit'
import { useUsageInit } from '../hooks/useUsageInit'
import { useRightSidebarStore } from '../stores/rightSidebarStore'
import { applyTheme, useThemeStore } from '../stores/themeStore'

const isMobileViewport = () => window.matchMedia('(max-width: 767px)').matches

const MainLayout = () => {
  useAuthInit()
  useUsageInit()
  useMemoInit()

  const theme = useThemeStore((state) => state.theme)
  const isMemoPage = useMatch({ path: '/memo/:id', end: true })
  const closeRightSidebar = useRightSidebarStore((state) => state.close)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    if (!isMemoPage && isMobileViewport()) {
      closeRightSidebar()
    }
  }, [closeRightSidebar, isMemoPage])

  return (
    <div className="flex h-screen overflow-hidden bg-white text-black transition-colors dark:bg-black dark:text-white">
      <LeftSidebar />
      <SidebarToggle />
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="scrollbar-modern flex min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-black">
          <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
            <Outlet />
          </div>
        </main>
        <ThemeToggle />
      </div>
      <AuthModal />
      <AppToaster />
    </div>
  )
}

export default MainLayout
