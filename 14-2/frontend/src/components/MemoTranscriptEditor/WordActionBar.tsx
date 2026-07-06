import { Merge, Scissors, X } from 'lucide-react'

interface WordActionBarProps {
  canMergeWords: boolean
  canMergeSegments: boolean
  canSplit: boolean
  onMergeWords: () => void
  onMergeSegments: () => void
  onSplit: () => void
  onClearSelection: () => void
}

const WordActionBar = ({
  canMergeWords,
  canMergeSegments,
  canSplit,
  onMergeWords,
  onMergeSegments,
  onSplit,
  onClearSelection,
}: WordActionBarProps) => {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border border-black/15 bg-white px-3 py-2 shadow-sm dark:border-white/15 dark:bg-black">
      <span className="text-xs font-medium text-black/60 dark:text-white/60">선택됨</span>
      {canMergeWords ? (
        <button
          type="button"
          onClick={onMergeWords}
          className="inline-flex items-center gap-1 rounded-md border border-black/15 px-2 py-1 text-xs text-black transition-colors hover:bg-black hover:text-white dark:border-white/15 dark:text-white dark:hover:bg-white dark:hover:text-black"
        >
          <Merge size={14} />
          단어 합치기
        </button>
      ) : null}
      {canMergeSegments ? (
        <button
          type="button"
          onClick={onMergeSegments}
          className="inline-flex items-center gap-1 rounded-md border border-black/15 px-2 py-1 text-xs text-black transition-colors hover:bg-black hover:text-white dark:border-white/15 dark:text-white dark:hover:bg-white dark:hover:text-black"
        >
          <Merge size={14} />
          문장 합치기
        </button>
      ) : null}
      {canSplit ? (
        <button
          type="button"
          onClick={onSplit}
          className="inline-flex items-center gap-1 rounded-md border border-black/15 px-2 py-1 text-xs text-black transition-colors hover:bg-black hover:text-white dark:border-white/15 dark:text-white dark:hover:bg-white dark:hover:text-black"
        >
          <Scissors size={14} />
          나누기
        </button>
      ) : null}
      <button
        type="button"
        onClick={onClearSelection}
        aria-label="선택 해제"
        className="ml-auto inline-flex items-center gap-1 rounded-md border border-black/15 px-2 py-1 text-xs text-black transition-colors hover:bg-black/5 dark:border-white/15 dark:text-white dark:hover:bg-white/5"
      >
        <X size={14} />
        선택 해제
      </button>
    </div>
  )
}

export default WordActionBar
