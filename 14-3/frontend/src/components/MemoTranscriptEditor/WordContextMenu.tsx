import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

interface WordContextMenuProps {
  x: number
  y: number
  canMerge: boolean
  canSplit: boolean
  canSeek: boolean
  hasSelection: boolean
  mergePreview?: string
  splitPreview?: string
  onMerge: () => void
  onSplit: () => void
  onSeek: () => void
  onClearSelection: () => void
  onClose: () => void
}

const WordContextMenu = ({
  x,
  y,
  canMerge,
  canSplit,
  canSeek,
  hasSelection,
  mergePreview,
  splitPreview,
  onMerge,
  onSplit,
  onSeek,
  onClearSelection,
  onClose,
}: WordContextMenuProps) => {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current?.contains(event.target as Node)) return
      onClose()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const handleScroll = () => onClose()

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScroll, true)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScroll, true)
    }
  }, [onClose])

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      className="fixed z-[55] min-w-[180px] rounded-md border border-black/15 bg-white py-1 shadow-lg dark:border-white/15 dark:bg-black"
      style={{ left: x, top: y }}
    >
      {canMerge ? (
        <button
          type="button"
          role="menuitem"
          className="flex w-full flex-col items-start px-3 py-2 text-left text-sm text-black hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
          onClick={() => {
            onMerge()
            onClose()
          }}
        >
          <span>합치기</span>
          <span className="text-xs text-black/50 dark:text-white/50">Ctrl+M {mergePreview ? `· ${mergePreview}` : ''}</span>
        </button>
      ) : null}
      {canSplit ? (
        <button
          type="button"
          role="menuitem"
          className="flex w-full flex-col items-start px-3 py-2 text-left text-sm text-black hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
          onClick={() => {
            onSplit()
            onClose()
          }}
        >
          <span>나누기</span>
          <span className="text-xs text-black/50 dark:text-white/50">
            Ctrl+Shift+M {splitPreview ? `· ${splitPreview}` : ''}
          </span>
        </button>
      ) : null}
      {canSeek ? (
        <button
          type="button"
          role="menuitem"
          className="w-full px-3 py-2 text-left text-sm text-black hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
          onClick={() => {
            onSeek()
            onClose()
          }}
        >
          이 위치로 이동
        </button>
      ) : null}
      {hasSelection ? (
        <button
          type="button"
          role="menuitem"
          className="w-full px-3 py-2 text-left text-sm text-black hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
          onClick={() => {
            onClearSelection()
            onClose()
          }}
        >
          선택 해제
        </button>
      ) : null}
    </div>,
    document.body,
  )
}

export default WordContextMenu
