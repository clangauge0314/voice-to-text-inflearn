import type { NoteSaveStatus } from '../../../hooks/useDebouncedNoteSave'
import WordNoteSaveStatus from './WordNoteSaveStatus'

interface WordNoteMemoFieldProps {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  saveStatus?: NoteSaveStatus
  rows?: number
  onRetry?: () => void
}

const WordNoteMemoField = ({
  value,
  onChange,
  onBlur,
  saveStatus = 'idle',
  rows = 3,
  onRetry,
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
      <div className="absolute right-2 bottom-2">
        <WordNoteSaveStatus status={saveStatus} onRetry={onRetry} />
      </div>
    </div>
  )
}

export default WordNoteMemoField
