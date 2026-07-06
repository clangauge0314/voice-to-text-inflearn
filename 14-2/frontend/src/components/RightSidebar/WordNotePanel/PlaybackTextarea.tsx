import type { MemoWord } from '../../../stores/memoStore'
import { useWordNoteDraft } from '../../../hooks/useWordNoteDraft'
import { formatWordTimeRange } from './utils'
import WordNoteMemoField from './WordNoteMemoField'

interface PlaybackTextareaProps {
  memoId: string
  wordIndex: number
  word: MemoWord
  speakerLabel?: string
}

const PlaybackTextarea = ({ memoId, wordIndex, word, speakerLabel }: PlaybackTextareaProps) => {
  const timeRange = formatWordTimeRange(word)
  const {
    draft,
    saveStatus,
    isSaving,
    isDirty,
    pendingAiNote,
    pauseAutosave,
    handleChange,
    handleBlur,
    retrySave,
    handleAiGenerated,
    applyPendingAiNote,
    dismissPendingAiNote,
  } = useWordNoteDraft(memoId, wordIndex, word.note)

  return (
    <div className="sticky top-0 z-10 mb-3 rounded-lg border border-black/15 bg-white p-3 ring-2 ring-black/10 dark:border-white/15 dark:bg-black dark:ring-white/10">
      <div className="mb-2">
        <p className="text-xs font-medium text-black/50 dark:text-white/50">재생 중 · Lyrics 모드</p>
        <p className="mt-1 text-sm font-semibold text-black dark:text-white">{word.word}</p>
        <p className="mt-0.5 text-[11px] text-black/50 dark:text-white/50">
          #{wordIndex + 1}
          {speakerLabel ? ` · ${speakerLabel}` : ''}
          {timeRange ? ` · ${timeRange}` : ''}
        </p>
      </div>

      <WordNoteMemoField
        memoId={memoId}
        wordIndex={wordIndex}
        value={draft}
        savedNote={word.note}
        isDirty={isDirty}
        saveStatus={saveStatus}
        isSaving={isSaving}
        pendingAiNote={pendingAiNote}
        rows={4}
        onChange={handleChange}
        onBlur={handleBlur}
        onAiGenerated={handleAiGenerated}
        onAiGenerateStart={pauseAutosave}
        onApplyAiNote={applyPendingAiNote}
        onDismissAiNote={dismissPendingAiNote}
        onRetry={retrySave}
      />
    </div>
  )
}

export default PlaybackTextarea
