import { Link } from 'react-router-dom'
import type { NoteSaveStatus } from '../../../hooks/useDebouncedNoteSave'
import { useWordNoteAi } from '../../../hooks/useWordNoteAi'
import { formatAiNotes, useUsageStore } from '../../../stores/usageStore'
import AiNoteSuggestionBanner from '../AiNoteSuggestionBanner'
import WordNoteAiButton from './WordNoteAiButton'
import WordNoteSaveStatus from './WordNoteSaveStatus'

interface WordNoteMemoFieldProps {
  memoId: string
  wordIndex: number
  value: string
  savedNote?: string
  isDirty?: boolean
  onChange: (value: string) => void
  onBlur?: () => void
  onAiGenerated?: (note: string) => void
  onAiGenerateStart?: () => void
  pendingAiNote?: string | null
  onApplyAiNote?: () => void
  onDismissAiNote?: () => void
  saveStatus?: NoteSaveStatus
  isSaving?: boolean
  rows?: number
  onRetry?: () => void
}

const WordNoteMemoField = ({
  memoId,
  wordIndex,
  value,
  savedNote,
  isDirty = false,
  onChange,
  onBlur,
  onAiGenerated,
  onAiGenerateStart,
  pendingAiNote,
  onApplyAiNote,
  onDismissAiNote,
  saveStatus = 'idle',
  isSaving = false,
  rows = 3,
  onRetry,
}: WordNoteMemoFieldProps) => {
  const usedAiNotes = useUsageStore((state) => state.usedAiNotes)
  const totalAiNotes = useUsageStore((state) => state.totalAiNotes)
  const remainingAiNotes = useUsageStore((state) => state.remainingAiNotes)

  const aiLimitReached = remainingAiNotes <= 0

  const { isGenerating, handleGenerate } = useWordNoteAi(memoId, wordIndex, {
    currentNote: savedNote,
    isDirty,
    onGenerateStart: onAiGenerateStart,
    onAiGenerated,
  })

  const aiButtonTitle = aiLimitReached
    ? '보유한 AI 메모 크레딧을 모두 사용했습니다'
    : 'AI가 문장 맥락을 읽고 메모 작성'

  const showOverlay = isSaving || isGenerating
  const showBanner = Boolean(pendingAiNote && onApplyAiNote && onDismissAiNote)

  return (
    <div className="relative">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-black/50 dark:text-white/50">메모</label>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-[11px] tabular-nums text-black/45 dark:text-white/45">
            AI {formatAiNotes(usedAiNotes)}/{formatAiNotes(totalAiNotes)}
          </span>
          <WordNoteAiButton
            isLoading={isGenerating}
            disabled={isSaving || aiLimitReached}
            title={aiButtonTitle}
            onClick={handleGenerate}
          />
        </div>
      </div>

      {aiLimitReached ? (
        <p className="mb-2 text-[11px] text-black/50 dark:text-white/50">
          <Link
            to="/membership"
            className="font-medium text-black underline underline-offset-2 hover:text-black/70 dark:text-white dark:hover:text-white/70"
          >
            AI 메모 크레딧 부족 · 충전하기
          </Link>
        </p>
      ) : null}

      {showBanner ? (
        <AiNoteSuggestionBanner
          preview={pendingAiNote!}
          onApply={onApplyAiNote!}
          onDismiss={onDismissAiNote!}
        />
      ) : null}

      <div className="relative">
        <textarea
          value={value}
          rows={rows}
          placeholder="이 단어에 대한 메모를 입력하세요"
          disabled={isGenerating}
          className="w-full resize-y rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none focus:border-black/40 disabled:opacity-70 dark:border-white/15 dark:bg-black dark:text-white dark:focus:border-white/40"
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />

        {showOverlay ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-white/70 dark:bg-black/70">
            <span className="text-xs font-medium text-black/70 dark:text-white/70">
              {isGenerating ? 'AI 작성 중' : '저장 중'}
            </span>
          </div>
        ) : null}

        <div className="absolute right-2 bottom-2">
          <WordNoteSaveStatus status={saveStatus} onRetry={onRetry} />
        </div>
      </div>
    </div>
  )
}

export default WordNoteMemoField
