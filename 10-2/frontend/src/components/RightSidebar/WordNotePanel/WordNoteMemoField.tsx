import { Loader2 } from 'lucide-react'

interface WordNoteMemoFieldProps {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  isSaving?: boolean
  rows?: number
}

const WordNoteMemoField = ({
  value,
  onChange,
  onBlur,
  isSaving = false,
  rows = 3,
}: WordNoteMemoFieldProps) => {
  return (
    <div className="relative">
      <label className="mb-1.5 block text-xs font-medium text-black/50">메모</label>
      <textarea
        value={value}
        rows={rows}
        placeholder="이 단어에 대한 메모를 입력하세요"
        className="w-full resize-y rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none focus:border-black/40"
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
      />
      {isSaving ? (
        <div className="absolute right-2 bottom-2 flex items-center gap-1 text-xs text-black/50">
          <Loader2 size={12} className="animate-spin" aria-hidden />
          <span>저장 중</span>
        </div>
      ) : null}
    </div>
  )
}

export default WordNoteMemoField
