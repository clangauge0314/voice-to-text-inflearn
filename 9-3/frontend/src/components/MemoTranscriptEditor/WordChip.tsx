import type { MemoWord } from '../../stores/memoStore'
import WordDetailTooltip from './WordDetailTooltip'

interface WordChipProps {
  word: MemoWord
  canEdit?: boolean
  canSeek?: boolean
  isActive?: boolean
  isSelected?: boolean
  isEditing?: boolean
}

const WordChip = ({
  word,
  canEdit = false,
  canSeek = false,
  isActive = false,
  isSelected = false,
  isEditing = false,
}: WordChipProps) => {
  const hasNote = Boolean(word.note?.trim())

  if (isEditing && canEdit) {
    return null
  }

  return (
    <WordDetailTooltip word={word}>
      <button
        type="button"
        disabled={!canSeek}
        aria-label={`단어 ${word.word}`}
        className={`relative inline-flex items-center rounded-md border px-2 py-1 text-sm text-black transition-colors ${
          isSelected
            ? 'border-black bg-black text-white'
            : isActive
              ? 'border-black/30 bg-black/10'
              : 'border-black/20 bg-white hover:border-black/40 hover:bg-black/5'
        } ${canSeek ? 'cursor-pointer' : 'cursor-default'}`}
        onClick={() => undefined}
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
