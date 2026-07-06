import { motion } from 'framer-motion'
import { PanelRightOpen } from 'lucide-react'
import { useRightSidebarStore } from '../../stores/rightSidebarStore'
import { useSidebarStore } from '../../stores/sidebarStore'

const isMobileViewport = () => window.matchMedia('(max-width: 767px)').matches

const RightSidebarToggle = () => {
  const isOpen = useRightSidebarStore((state) => state.isOpen)
  const open = useRightSidebarStore((state) => state.open)
  const closeLeftSidebar = useSidebarStore((state) => state.close)

  if (isOpen) return null

  return (
    <motion.button
      type="button"
      className="fixed right-0 top-1/2 z-40 flex h-11 w-9 -translate-y-1/2 items-center justify-center rounded-l-md border border-r-0 border-black/20 bg-white text-black transition-colors hover:border-black hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25 dark:border-white/20 dark:bg-black dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black dark:focus-visible:ring-white/25"
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => {
        if (isMobileViewport()) {
          closeLeftSidebar()
        }
        open()
      }}
      aria-label="오른쪽 사이드바 열기"
    >
      <PanelRightOpen size={16} strokeWidth={2} />
    </motion.button>
  )
}

export default RightSidebarToggle
