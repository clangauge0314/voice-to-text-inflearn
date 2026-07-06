import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { useRightSidebarStore } from '../../stores/rightSidebarStore'
import { useSidebarStore } from '../../stores/sidebarStore'
import RightSidebar from '../RightSidebar/RightSidebar'
import RightSidebarToggle from '../RightSidebar/RightSidebarToggle'

const isMobileViewport = () => window.matchMedia('(max-width: 767px)').matches

interface MemoPageShellProps {
  children: ReactNode
}

const MemoPageShell = ({ children }: MemoPageShellProps) => {
  useEffect(() => {
    if (!isMobileViewport()) return

    const leftOpen = useSidebarStore.getState().isOpen
    const rightOpen = useRightSidebarStore.getState().isOpen
    if (leftOpen && rightOpen) {
      useSidebarStore.getState().close()
    }

    return () => {
      if (isMobileViewport()) {
        useRightSidebarStore.getState().close()
      }
    }
  }, [])

  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      <div className="min-w-0 flex-1 overflow-hidden">{children}</div>
      <RightSidebar />
      <RightSidebarToggle />
    </div>
  )
}

export default MemoPageShell
