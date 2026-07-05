import { motion } from 'framer-motion'
import { PanelRightClose, StickyNote } from 'lucide-react'
import { useRightSidebarStore } from '../../stores/rightSidebarStore'

const springTransition = { type: 'spring' as const, damping: 28, stiffness: 320 }

interface RightSidebarPanelProps {
  onClose: () => void
  width: number
}

const RightSidebarPanel = ({ onClose, width }: RightSidebarPanelProps) => {
  return (
    <div className="flex h-full flex-col bg-white" style={{ width }}>
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-black/20 px-4">
        <div className="flex items-center gap-2">
          <StickyNote size={16} className="text-black" />
          <span className="text-sm font-medium text-black">단어 메모</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="오른쪽 사이드바 닫기"
          className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-black hover:text-white"
        >
          <PanelRightClose size={16} />
        </button>
      </div>
      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <p className="text-center text-sm text-black/50">여기에 단어 노트가 표시됩니다.</p>
      </div>
    </div>
  )
}

const RightSidebar = () => {
  const isOpen = useRightSidebarStore((state) => state.isOpen)
  const width = useRightSidebarStore((state) => state.width)
  const close = useRightSidebarStore((state) => state.close)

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
        className="relative hidden h-full shrink-0 overflow-hidden border-l border-black/20 md:flex"
        initial={false}
        animate={{ width: isOpen ? width : 0 }}
        transition={springTransition}
        aria-hidden={!isOpen}
      >
        <RightSidebarPanel onClose={close} width={width} />
      </motion.aside>

      <motion.aside
        className="fixed inset-y-0 right-0 z-50 md:hidden"
        style={{ width }}
        initial={false}
        animate={{ x: isOpen ? 0 : '100%' }}
        transition={springTransition}
        aria-hidden={!isOpen}
      >
        <RightSidebarPanel onClose={close} width={width} />
      </motion.aside>
    </>
  )
}

export default RightSidebar
