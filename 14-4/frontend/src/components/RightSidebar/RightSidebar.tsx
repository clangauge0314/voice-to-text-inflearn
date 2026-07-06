import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { motion } from 'framer-motion'
import { PanelRightClose, StickyNote } from 'lucide-react'
import { useSidebarStore } from '../../stores/sidebarStore'
import {
  useRightSidebarStore,
} from '../../stores/rightSidebarStore'
import WordNotePanel from './WordNotePanel/WordNotePanel'

const springTransition = { type: 'spring' as const, damping: 28, stiffness: 320 }
const MIN_MOBILE_SIDEBAR_WIDTH = 260

const isMobileViewport = () => window.matchMedia('(max-width: 767px)').matches

interface RightSidebarPanelProps {
  onClose: () => void
  width: number
  onResizeStart: (event: ReactPointerEvent<HTMLDivElement>) => void
  showResizeHandle?: boolean
}

const RightSidebarPanel = ({
  onClose,
  width,
  onResizeStart,
  showResizeHandle = true,
}: RightSidebarPanelProps) => {
  return (
    <div className="relative flex h-full flex-col bg-white dark:bg-black" style={{ width }}>
      {showResizeHandle ? (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="사이드바 너비 조절"
          className="absolute left-0 top-0 z-10 h-full w-1.5 cursor-col-resize hover:bg-black/10 dark:hover:bg-white/10"
          onPointerDown={onResizeStart}
        />
      ) : null}

      <div className="flex h-10 shrink-0 items-center justify-between border-b border-black/20 px-4 dark:border-white/20">
        <div className="flex items-center gap-2">
          <StickyNote size={16} className="text-black dark:text-white" />
          <span className="text-sm font-medium text-black dark:text-white">단어 메모</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="오른쪽 사이드바 닫기"
          className="flex h-7 w-7 items-center justify-center rounded-md text-black transition-colors hover:bg-black hover:text-white dark:text-white dark:hover:bg-white dark:hover:text-black"
        >
          <PanelRightClose size={16} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-4 py-4">
        <WordNotePanel />
      </div>
    </div>
  )
}

const RightSidebar = () => {
  const isOpen = useRightSidebarStore((state) => state.isOpen)
  const width = useRightSidebarStore((state) => state.width)
  const close = useRightSidebarStore((state) => state.close)
  const setWidth = useRightSidebarStore((state) => state.setWidth)
  const prevOpenRef = useRef(isOpen)

  const [mobileWidth, setMobileWidth] = useState(width)

  useEffect(() => {
    if (isOpen && !prevOpenRef.current && isMobileViewport()) {
      useSidebarStore.getState().close()
    }
    prevOpenRef.current = isOpen
  }, [isOpen])

  useEffect(() => {
    const updateMobileWidth = () => {
      setMobileWidth(Math.min(width, Math.max(window.innerWidth - 40, MIN_MOBILE_SIDEBAR_WIDTH)))
    }

    updateMobileWidth()
    window.addEventListener('resize', updateMobileWidth)
    return () => window.removeEventListener('resize', updateMobileWidth)
  }, [width])

  const handleResizeStart = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      event.preventDefault()

      const startX = event.clientX
      const startWidth = width

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const delta = startX - moveEvent.clientX
        setWidth(startWidth + delta)
      }

      const handlePointerUp = () => {
        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerup', handlePointerUp)
      }

      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
    },
    [setWidth, width],
  )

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
        className="relative hidden h-full shrink-0 overflow-hidden border-l border-black/20 bg-white md:flex dark:border-white/20 dark:bg-black"
        initial={false}
        animate={{ width: isOpen ? width : 0 }}
        transition={springTransition}
        aria-hidden={!isOpen}
      >
        {isOpen ? (
          <RightSidebarPanel
            onClose={close}
            width={width}
            onResizeStart={handleResizeStart}
          />
        ) : null}
      </motion.aside>

      <motion.aside
        className="fixed inset-y-0 right-0 z-50 max-w-[calc(100vw-2.5rem)] border-l border-black/20 bg-white md:hidden dark:border-white/20 dark:bg-black"
        style={{ width: mobileWidth }}
        initial={false}
        animate={{ x: isOpen ? 0 : '100%' }}
        transition={springTransition}
        aria-hidden={!isOpen}
      >
        {isOpen ? (
          <RightSidebarPanel
            onClose={close}
            width={mobileWidth}
            onResizeStart={handleResizeStart}
            showResizeHandle={false}
          />
        ) : null}
      </motion.aside>
    </>
  )
}

export default RightSidebar
