import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { useMemoStore } from '../../stores/memoStore'
import { useRightSidebarStore } from '../../stores/rightSidebarStore'
import { SIDEBAR_WIDTH, useSidebarStore } from '../../stores/sidebarStore'
import SidebarHeader from './SidebarHeader'
import SidebarLoginButton from './SidebarLoginButton'
import SidebarMemoList from './SidebarMemoList'
import SidebarPageNav from './SidebarPageNav'

const springTransition = { type: 'spring' as const, damping: 28, stiffness: 320 }

const isMobileViewport = () => window.matchMedia('(max-width: 767px)').matches

interface SidebarContentProps {
  onClose: () => void
}

const SidebarContent = ({ onClose }: SidebarContentProps) => {
  return (
    <div className="flex h-full w-72 flex-col bg-white dark:bg-black">
      <SidebarHeader onClose={onClose} />
      <div className="scrollbar-modern flex min-h-0 flex-1 flex-col overflow-y-auto">
        <SidebarPageNav />
        <SidebarMemoList />
      </div>
      <SidebarLoginButton />
    </div>
  )
}

const LeftSidebar = () => {
  const isOpen = useSidebarStore((state) => state.isOpen)
  const close = useSidebarStore((state) => state.close)
  const location = useLocation()
  const selectMemo = useMemoStore((state) => state.selectMemo)
  const clearSelection = useMemoStore((state) => state.clearSelection)
  const prevOpenRef = useRef(isOpen)

  useEffect(() => {
    const match = location.pathname.match(/^\/memo\/([^/]+)$/)
    if (match) {
      selectMemo(match[1])
      return
    }
    clearSelection()
  }, [location.pathname, selectMemo, clearSelection])

  useEffect(() => {
    if (isMobileViewport()) {
      close()
    }
  }, [close, location.pathname])

  useEffect(() => {
    if (isOpen && !prevOpenRef.current && isMobileViewport()) {
      useRightSidebarStore.getState().close()
    }
    prevOpenRef.current = isOpen
  }, [isOpen])

  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-black/20 dark:bg-white/20 md:hidden"
        initial={false}
        animate={{
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
        transition={springTransition}
        onClick={close}
        aria-hidden="true"
      />

      <motion.aside
        className="relative hidden h-screen shrink-0 overflow-hidden border-r border-black/20 dark:border-white/20 md:flex"
        initial={false}
        animate={{ width: isOpen ? SIDEBAR_WIDTH : 0 }}
        transition={springTransition}
        aria-hidden={!isOpen}
      >
        <SidebarContent onClose={close} />
      </motion.aside>

      <motion.aside
        className="fixed inset-y-0 left-0 z-50 border-r border-black/20 bg-white dark:border-white/20 dark:bg-black md:hidden"
        initial={false}
        animate={{ x: isOpen ? 0 : '-100%' }}
        transition={springTransition}
        aria-hidden={!isOpen}
      >
        <SidebarContent onClose={close} />
      </motion.aside>
    </>
  )
}

export default LeftSidebar
