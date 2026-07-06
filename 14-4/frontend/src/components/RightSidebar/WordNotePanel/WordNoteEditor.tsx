import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useWordNoteDraft } from '../../../hooks/useWordNoteDraft'
import type { WordNoteEditorRenderProps } from './types'
import { formatWordTimeRange } from './utils'
import WordNoteMemoField from './WordNoteMemoField'
import WordNoteSaveStatus from './WordNoteSaveStatus'

const WordNoteEditor = ({
  memoId,
  wordIndex,
  word,
  speakerLabel,
  isOpen,
  isHighlighted,
  isActive,
  onToggle,
  editorRef,
}: WordNoteEditorRenderProps) => {
  const note = word.note?.trim()
  const hasNote = Boolean(note)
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

  const cardClassName = [
    'rounded-md border px-3 py-2 transition-colors',
    isHighlighted
      ? 'border-black/50 bg-white ring-2 ring-black/15 dark:border-white/50 dark:bg-black dark:ring-white/15'
      : isActive
        ? 'border-black/35 bg-black/[0.06] ring-1 ring-black/10 dark:border-white/35 dark:bg-white/[0.06] dark:ring-white/10'
        : hasNote
          ? 'border-amber-500/35 bg-white dark:bg-black'
          : 'border-black/15 bg-white dark:border-white/15 dark:bg-black',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article ref={editorRef} className={cardClassName}>
      <button
        type="button"
        className="flex w-full items-start gap-2 text-left"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <ChevronDown
          size={16}
          className={`mt-0.5 shrink-0 text-black/50 transition-transform dark:text-white/50 ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-semibold text-black dark:text-white">{word.word}</span>
            {hasNote && !isOpen ? (
              <>
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-300">
                  메모
                </span>
                <span className="line-clamp-2 text-xs text-black/50 dark:text-white/50">{note}</span>
              </>
            ) : null}
            <WordNoteSaveStatus status={saveStatus} onRetry={retrySave} />
          </div>
          <p className="mt-1 text-[11px] text-black/50 dark:text-white/50">
            #{wordIndex + 1}
            {speakerLabel ? ` · ${speakerLabel}` : ''}
            {timeRange ? ` · ${timeRange}` : ''}
          </p>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            key="editor-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-3">
              <WordNoteMemoField
                memoId={memoId}
                wordIndex={wordIndex}
                value={draft}
                savedNote={word.note}
                isDirty={isDirty}
                saveStatus={saveStatus}
                isSaving={isSaving}
                pendingAiNote={pendingAiNote}
                onChange={handleChange}
                onBlur={handleBlur}
                onAiGenerated={handleAiGenerated}
                onAiGenerateStart={pauseAutosave}
                onApplyAiNote={applyPendingAiNote}
                onDismissAiNote={dismissPendingAiNote}
                onRetry={retrySave}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  )
}

export default WordNoteEditor
