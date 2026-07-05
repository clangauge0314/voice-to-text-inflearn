import type { MouseEvent, PointerEvent } from 'react'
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
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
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
  onClick,
  onPointerDown,
  onPointerEnter,
}: WordChipProps) => {
  const hasNote = Boolean(word.note?.trim())

  if (isEditing && canEdit) {
    return null
  }

  const isInteractive = canSeek || canSelect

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
            ? 'border-black/60 bg-black/10 text-black ring-2 ring-black/25'
            : isActive
              ? 'border-black bg-black text-white'
              : 'border-black/20 bg-white text-black hover:border-black/40 hover:bg-black/5'
        } ${isInteractive ? 'cursor-pointer' : 'cursor-default'}`}
        onClick={(event) => {
          if (!isInteractive) return
          onClick?.(event)
        }}
        onPointerDown={canSelect ? onPointerDown : undefined}
        onPointerEnter={canSelect ? onPointerEnter : undefined}
        onContextMenu={(event) => event.preventDefault()}
      >
        <span>{word.word}</span>
        {hasNote ? (
          <span
            className="absolute -top-1 -right-1 h-2 w-2 rounded-full border border-white bg-amber-500"
            aria-label="메모 있음"
          />
        ) : null}
      </button>
    </WordDetailTooltip>
  )
}

export default WordChip
