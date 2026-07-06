import { PanelLeftClose, X } from 'lucide-react'

interface SidebarHeaderProps {
  onClose: () => void
}

const SidebarHeader = ({ onClose }: SidebarHeaderProps) => {
  return (
    <div className="flex h-10 shrink-0 items-center justify-between border-b border-black/20 px-4 dark:border-white/20">
      <div className="flex items-center gap-2">
        <PanelLeftClose size={16} className="text-black dark:text-white" />
        <span className="text-sm font-semibold text-black dark:text-white">메뉴</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="사이드바 닫기"
        className="flex h-7 w-7 items-center justify-center rounded-md bg-transparent text-black transition-colors hover:bg-black hover:text-white dark:text-white dark:hover:bg-white dark:hover:text-black"
      >
        <X size={16} />
      </button>
    </div>
  )
}

export default SidebarHeader
