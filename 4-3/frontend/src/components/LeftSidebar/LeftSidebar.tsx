import { motion } from 'framer-motion'
import { PanelLeftClose, X } from 'lucide-react'
import { SIDEBAR_WIDTH, useSidebarStore } from '../../stores/sidebarStore'

const springTransition = { type: 'spring' as const, damping: 28, stiffness: 320 }

interface SidebarContentProps {
  onClose: () => void
}

const SidebarContent = ({ onClose }: SidebarContentProps) => {
  return (
    <div className="flex h-full w-72 flex-col bg-sky-100">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-black/20 px-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-sky-900">LeftSidebar</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="사이드바 닫기"
          className="flex h-7 w-7 items-center justify-center rounded-md bg-transparent transition-colors hover:bg-black hover:text-white"
        >
          <X size={16} />
        </button>
      </div>
      <div className="flex flex-1 items-center justify-center">
        <span className="text-lg font-medium text-sky-900">LeftSidebar</span>
      </div>
    </div>
  )
}

const LeftSidebar = () => {
  const isOpen = useSidebarStore((state) => state.isOpen)
  const close = useSidebarStore((state) => state.close)

  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-black/20 md:hidden"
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
        className="relative hidden h-screen shrink-0 overflow-hidden border-r border-black/20 md:flex"
        initial={false}
        animate={{ width: isOpen ? SIDEBAR_WIDTH : 0 }}
        transition={springTransition}
        aria-hidden={!isOpen}
      >
        <SidebarContent onClose={close} />
      </motion.aside>

      <motion.aside
        className="fixed inset-y-0 left-0 z-50 w-72 md:hidden"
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
