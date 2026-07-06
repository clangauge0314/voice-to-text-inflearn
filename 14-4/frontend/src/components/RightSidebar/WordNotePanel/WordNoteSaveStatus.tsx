import { Check, Loader2 } from 'lucide-react'
import type { NoteSaveStatus } from '../../../hooks/useDebouncedNoteSave'

interface WordNoteSaveStatusProps {
  status: NoteSaveStatus
  className?: string
  onRetry?: () => void
}

const WordNoteSaveStatus = ({ status, className = '', onRetry }: WordNoteSaveStatusProps) => {
  if (status === 'idle') return null

  const baseClassName = `inline-flex shrink-0 items-center gap-1 ${className}`

  if (status === 'pending') {
    return (
      <span className={`${baseClassName} text-[10px] text-black/40 dark:text-white/40`}>자동 저장 예정</span>
    )
  }

  if (status === 'saving') {
    return (
      <span className={`${baseClassName} text-xs text-black/50 dark:text-white/50`}>
        <Loader2 size={12} className="animate-spin" aria-hidden />
        저장 중
      </span>
    )
  }

  if (status === 'saved') {
    return (
      <span className={`${baseClassName} text-xs text-emerald-700 dark:text-emerald-400`}>
        <Check size={12} aria-hidden />
        저장됨
      </span>
    )
  }

  return (
    <span className={`${baseClassName} text-xs text-red-600`}>
      저장 실패
      {onRetry ? (
        <button
          type="button"
          className="ml-1 underline hover:text-red-700"
          onClick={onRetry}
        >
          다시 시도
        </button>
      ) : null}
    </span>
  )
}

export default WordNoteSaveStatus
