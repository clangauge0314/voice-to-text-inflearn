import { Loader2, Sparkles } from 'lucide-react'

interface WordNoteAiButtonProps {
  isLoading?: boolean
  disabled?: boolean
  title?: string
  className?: string
  onClick: () => void
}

const WordNoteAiButton = ({
  isLoading = false,
  disabled = false,
  title,
  className = '',
  onClick,
}: WordNoteAiButtonProps) => {
  return (
    <button
      type="button"
      aria-label="AI 메모 작성"
      title={title}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-md border border-black/15 bg-white px-2.5 py-1 text-xs font-medium text-black transition-colors hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 disabled:pointer-events-none disabled:opacity-50 dark:border-white/15 dark:bg-black dark:text-white dark:hover:bg-white dark:hover:text-black dark:focus-visible:ring-white/20 ${className}`}
    >
      {isLoading ? (
        <Loader2 size={14} className="animate-spin" aria-hidden />
      ) : (
        <Sparkles size={14} aria-hidden />
      )}
      {isLoading ? '작성 중' : 'AI 메모'}
    </button>
  )
}

export default WordNoteAiButton
