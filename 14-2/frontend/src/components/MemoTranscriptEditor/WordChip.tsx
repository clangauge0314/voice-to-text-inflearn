import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import type { MemoWord } from '../../stores/memoStore'
import WordDetailTooltip from './WordDetailTooltip'

interface WordChipProps {
  word: MemoWord
  canEdit?: boolean
  canSeek?: boolean
  canSelect?: boolean
  isActive?: boolean
  isSelected?: boolean
  isEditing?: boolean
  draft?: string
  onDraftChange?: (value: string) => void
  onCommit?: () => void
  onCancel?: () => void
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
  onDoubleClick?: () => void
  onContextMenu?: (event: MouseEvent<HTMLButtonElement>) => void
  onPointerDown?: (event: PointerEvent<HTMLButtonElement>) => void
  onPointerEnter?: () => void
}

const WordChip = ({
  word,
  canEdit = false,
  canSeek = false,
  canSelect = false,
  isActive = false,
  isSelected = false,
  isEditing = false,
  draft = '',
  onDraftChange,
  onCommit,
  onCancel,
  onClick,
  onDoubleClick,
  onContextMenu,
  onPointerDown,
  onPointerEnter,
}: WordChipProps) => {
  const hasNote = Boolean(word.note?.trim())

  if (isEditing && canEdit) {
    return (
      <input
        type="text"
        autoFocus
        value={draft}
        aria-label="단어 편집"
        className="rounded-md border border-black/30 bg-white px-2 py-1 text-sm text-black outline-none focus:border-black dark:border-white/30 dark:bg-black dark:text-white dark:focus:border-white"
        onChange={(event) => onDraftChange?.(event.target.value)}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            onCommit?.()
          }
          if (event.key === 'Escape') {
            event.preventDefault()
            onCancel?.()
          }
        }}
        onBlur={() => onCommit?.()}
      />
    )
  }

  const isInteractive = canSeek || canSelect || canEdit

  return (
    <WordDetailTooltip word={word}>
      <button
        type="button"
        disabled={!isInteractive}
        aria-label={`단어 ${word.word}`}
        aria-current={isActive ? 'true' : undefined}
        aria-pressed={isSelected ? 'true' : undefined}
        className={`relative inline-flex items-center rounded-md border px-2 py-1 text-sm transition-colors select-none ${
          isSelected
            ? 'border-black/60 bg-black/10 text-black ring-2 ring-black/25 dark:border-white/60 dark:bg-white/10 dark:text-white dark:ring-white/25'
            : isActive
              ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
              : 'border-black/20 bg-white text-black hover:border-black/40 hover:bg-black/5 dark:border-white/20 dark:bg-black dark:text-white dark:hover:border-white/40 dark:hover:bg-white/5'
        } ${isInteractive ? 'cursor-pointer' : 'cursor-default'}`}
        onClick={(event) => {
          if (!isInteractive) return
          onClick?.(event)
        }}
        onDoubleClick={(event) => {
          if (!canEdit) return
          event.preventDefault()
          onDoubleClick?.()
        }}
        onContextMenu={(event) => {
          if (!canEdit) return
          event.preventDefault()
          onContextMenu?.(event)
        }}
        onPointerDown={canSelect ? onPointerDown : undefined}
        onPointerEnter={canSelect ? onPointerEnter : undefined}
      >
        <span>{word.word}</span>
        {hasNote ? (
          <span
            className="absolute -top-1 -right-1 h-2 w-2 rounded-full border border-white bg-amber-500 dark:border-black"
            aria-label="메모 있음"
          />
        ) : null}
      </button>
    </WordDetailTooltip>
  )
}

export default WordChip
