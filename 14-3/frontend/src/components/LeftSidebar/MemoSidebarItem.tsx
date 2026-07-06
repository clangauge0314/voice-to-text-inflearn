import { useState, type MouseEvent } from 'react'
import { FileText, Loader2, Pencil, Trash2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import type { Memo } from '../../stores/memoStore'
import { useMemoStore } from '../../stores/memoStore'

interface MemoSidebarItemProps {
  memo: Memo
  isActive: boolean
}

const MemoSidebarItem = ({ memo, isActive }: MemoSidebarItemProps) => {
  const navigate = useNavigate()
  const { id: activeMemoId } = useParams()
  const renameMemo = useMemoStore((state) => state.renameMemo)
  const deleteMemo = useMemoStore((state) => state.deleteMemo)
  const [isRenaming, setIsRenaming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleNavigate = () => {
    if (isRenaming || isDeleting) return
    navigate(`/memo/${memo.id}`)
  }

  const handleRenameClick = async (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    const title = prompt('메모 제목을 입력하세요.', memo.title)
    if (title == null) return

    const nextTitle = title.trim()
    if (!nextTitle) {
      toast.error('제목을 입력해주세요.')
      return
    }

    setIsRenaming(true)
    try {
      await renameMemo(memo.id, nextTitle)
      toast.success('제목이 저장되었습니다.')
    } catch (err) {
      const message = err instanceof Error ? err.message : '제목 저장에 실패했습니다.'
      toast.error(message)
    } finally {
      setIsRenaming(false)
    }
  }

  const handleDeleteClick = async (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (!confirm('메모를 삭제할까요?')) return

    setIsDeleting(true)
    try {
      await deleteMemo(memo.id)
      toast.success('메모가 삭제되었습니다.')
      if (activeMemoId === memo.id) {
        navigate('/')
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '메모 삭제에 실패했습니다.'
      toast.error(message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <li
      className={`flex items-start gap-1 rounded-lg px-2 py-2 transition-colors ${
        isActive ? 'bg-black text-white dark:bg-white dark:text-black' : 'text-black hover:bg-black/5 dark:text-white dark:hover:bg-white/5'
      }`}
    >
      <FileText size={15} className="mt-0.5 shrink-0" />
      <button
        type="button"
        onClick={handleNavigate}
        disabled={isRenaming || isDeleting}
        className="min-w-0 flex-1 text-left"
      >
        <p className="truncate text-sm font-medium">{memo.title}</p>
        <p
          className={`mt-0.5 truncate text-xs ${
            isActive ? 'text-white/70 dark:text-black/70' : 'text-black/50 dark:text-white/50'
          }`}
        >
          {memo.preview}
        </p>
        <p
          className={`mt-1 text-[10px] ${isActive ? 'text-white/50 dark:text-black/50' : 'text-black/40 dark:text-white/40'}`}
        >
          {memo.updatedAt}
        </p>
      </button>
      <div className="flex shrink-0 flex-col gap-0.5">
        <button
          type="button"
          aria-label="메모 이름 변경"
          onClick={handleRenameClick}
          disabled={isRenaming || isDeleting}
          className={`flex h-6 w-6 items-center justify-center rounded transition-colors ${
            isActive ? 'hover:bg-white/10 dark:hover:bg-black/10' : 'hover:bg-black/5 dark:hover:bg-white/5'
          } disabled:opacity-60`}
        >
          {isRenaming ? <Loader2 size={12} className="animate-spin" /> : <Pencil size={12} />}
        </button>
        <button
          type="button"
          aria-label="메모 삭제"
          onClick={handleDeleteClick}
          disabled={isRenaming || isDeleting}
          className="flex h-6 w-6 items-center justify-center rounded text-red-500/70 transition-colors hover:bg-red-500/10 disabled:opacity-60"
        >
          {isDeleting ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
        </button>
      </div>
    </li>
  )
}

export default MemoSidebarItem
