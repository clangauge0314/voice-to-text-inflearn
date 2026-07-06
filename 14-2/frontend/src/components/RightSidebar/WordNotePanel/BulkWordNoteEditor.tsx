import { X } from 'lucide-react'
import { useBulkWordNoteDraft } from '../../../hooks/useBulkWordNoteDraft'
import type { MemoWord } from '../../../stores/memoStore'
import WordNoteSaveStatus from './WordNoteSaveStatus'

interface BulkWordNoteEditorProps {
  memoId: string
  words: MemoWord[]
  selectedIndices: number[]
  onClearSelection: () => void
}

const BulkWordNoteEditor = ({
  memoId,
  words,
  selectedIndices,
  onClearSelection,
}: BulkWordNoteEditorProps) => {
  const {
    draft,
    saveStatus,
    isSaving,
    selectionCount,
    hasMergedNotes,
    handleChange,
    handleBlur,
    handleSave,
    retrySave,
  } = useBulkWordNoteDraft(memoId, selectedIndices, words)

  const previewWords = selectedIndices
    .map((index) => words[index]?.word)
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="sticky top-0 z-10 mb-3 rounded-lg border border-black/15 bg-white p-3 ring-2 ring-black/15 dark:border-white/15 dark:bg-black dark:ring-white/15">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-black dark:text-white">선택 {selectionCount}개 · 일괄 메모</p>
            <WordNoteSaveStatus status={saveStatus} onRetry={retrySave} />
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-black/50 dark:text-white/50">{previewWords}</p>
        </div>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-xs text-black/50 hover:bg-black hover:text-white dark:text-white/50 dark:hover:bg-white dark:hover:text-black"
          onClick={onClearSelection}
        >
          <X size={12} aria-hidden />
          선택 해제
        </button>
      </div>

      <p className="mb-2 text-xs text-black/50 dark:text-white/50">선택한 모든 단어에 같은 메모가 적용됩니다.</p>
      {hasMergedNotes ? (
        <p className="mb-2 text-xs text-black/50 dark:text-white/50">
          기존 메모가 합쳐져 표시됩니다. 저장 시 선택 단어 모두에 동일 내용이 적용됩니다.
        </p>
      ) : null}

      <div className="relative">
        <textarea
          value={draft}
          rows={4}
          placeholder="선택한 단어들에 공통으로 넣을 메모"
          className="w-full resize-y rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none focus:border-black/40 dark:border-white/15 dark:bg-black dark:text-white dark:focus:border-white/40"
          onChange={(event) => handleChange(event.target.value)}
          onBlur={handleBlur}
        />
        <div className="absolute right-2 bottom-2">
          <WordNoteSaveStatus status={isSaving ? 'saving' : saveStatus} onRetry={retrySave} />
        </div>
      </div>

      <div className="mt-2 flex items-center justify-end gap-2">
        {saveStatus === 'error' ? (
          <button
            type="button"
            className="rounded px-3 py-1 text-xs text-red-600 underline hover:text-red-700"
            onClick={retrySave}
          >
            다시 저장
          </button>
        ) : null}
        <button
          type="button"
          disabled={isSaving}
          className="rounded px-3 py-1 text-xs text-black/50 hover:bg-black hover:text-white disabled:opacity-50 dark:text-white/50 dark:hover:bg-white dark:hover:text-black"
          onClick={handleSave}
        >
          저장
        </button>
      </div>
    </div>
  )
}

export default BulkWordNoteEditor
