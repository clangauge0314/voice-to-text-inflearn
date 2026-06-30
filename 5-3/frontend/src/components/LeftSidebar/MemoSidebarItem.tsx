import type { MouseEvent } from 'react'
import { FileText, Pencil, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Memo } from '../../stores/memoStore'

interface MemoSidebarItemProps {
  memo: Memo
  isActive: boolean
}

const MemoSidebarItem = ({ memo, isActive }: MemoSidebarItemProps) => {
  const navigate = useNavigate()

  const handleNavigate = () => {
    navigate(`/memo/${memo.id}`)
  }

  const handleActionClick = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <li
      className={`flex items-start gap-1 rounded-lg px-2 py-2 transition-colors ${
        isActive ? 'bg-black text-white' : 'text-black hover:bg-black/5'
      }`}
    >
      <FileText size={15} className="mt-0.5 shrink-0" />
      <button
        type="button"
        onClick={handleNavigate}
        className="min-w-0 flex-1 text-left"
      >
        <p className="truncate text-sm font-medium">{memo.title}</p>
        <p
          className={`mt-0.5 truncate text-xs ${
            isActive ? 'text-white/70' : 'text-black/50'
          }`}
        >
          {memo.preview}
        </p>
        <p
          className={`mt-1 text-[10px] ${isActive ? 'text-white/50' : 'text-black/40'}`}
        >
          {memo.updatedAt}
        </p>
      </button>
      <div className="flex shrink-0 flex-col gap-0.5">
        <button
          type="button"
          aria-label="메모 이름 변경"
          onClick={handleActionClick}
          className={`flex h-6 w-6 items-center justify-center rounded transition-colors ${
            isActive ? 'hover:bg-white/10' : 'hover:bg-black/5'
          }`}
        >
          <Pencil size={12} />
        </button>
        <button
          type="button"
          aria-label="메모 삭제"
          onClick={handleActionClick}
          className="flex h-6 w-6 items-center justify-center rounded text-red-500/70 transition-colors hover:bg-red-500/10"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </li>
  )
}

export default MemoSidebarItem
