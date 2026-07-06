interface AiNoteSuggestionBannerProps {
  preview: string
  onApply: () => void
  onDismiss: () => void
}

const AiNoteSuggestionBanner = ({ preview, onApply, onDismiss }: AiNoteSuggestionBannerProps) => {
  return (
    <div className="mb-2 rounded-md border border-violet-200 bg-violet-50 px-3 py-2.5 dark:border-violet-800 dark:bg-violet-950">
      <p className="text-xs font-semibold text-violet-900 dark:text-violet-200">AI가 메모를 제안했습니다</p>
      <p className="mt-1 line-clamp-2 text-xs text-black/70 dark:text-white/70">{preview}</p>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={onApply}
          className="rounded-md bg-violet-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-violet-700"
        >
          적용
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="AI 제안 되돌리기"
          className="rounded-md border border-black/15 bg-white px-2.5 py-1 text-xs font-medium text-black transition-colors hover:bg-black hover:text-white dark:border-white/15 dark:bg-black dark:text-white dark:hover:bg-white dark:hover:text-black"
        >
          되돌리기
        </button>
      </div>
    </div>
  )
}

export default AiNoteSuggestionBanner
