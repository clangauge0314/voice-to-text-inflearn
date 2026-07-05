import { FileText } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { useMemoStore } from '../../../stores/memoStore'
import { useWordSelectionStore } from '../../../stores/wordSelectionStore'
import { formatSpeakerLabel } from '../../../utils/transcriptToMemo'

const WordNotePanel = () => {
  const { id: memoId = '' } = useParams()
  const memo = useMemoStore((state) =>
    memoId ? state.memos.find((item) => item.id === memoId) : undefined,
  )
  const words = memo?.words ?? []

  const selectionMemoId = useWordSelectionStore((state) => state.memoId)
  const storeSelectedIndices = useWordSelectionStore((state) => state.selectedIndices)
  const selectedIndices = selectionMemoId === memoId ? storeSelectedIndices : []

  const noteCount = words.filter((word) => word.note?.trim()).length

  if (!memoId || !memo) {
    return <p className="text-sm text-black/50">메모를 불러오는 중…</p>
  }

  if (words.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-2 text-center">
        <FileText size={28} className="text-black/30" aria-hidden />
        <p className="text-sm font-medium text-black">단어가 없습니다</p>
        <p className="text-xs text-black/50">전사가 완료되면 단어 목록이 여기에 표시됩니다.</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <p className="mb-3 shrink-0 text-xs text-black/50">
        총 {words.length}개
        {noteCount > 0 ? ` · 메모 ${noteCount}개` : ''}
        {selectedIndices.length > 0 ? ` · 선택 ${selectedIndices.length}개` : ''}
      </p>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {words.map((word, index) => {
          const isSelected = selectedIndices.includes(index)
          const note = word.note?.trim()

          return (
            <article
              key={`${word.id}-${index}`}
              className={`rounded-md border px-3 py-2 ${
                isSelected
                  ? 'border-black/60 bg-black/10 ring-2 ring-black/25'
                  : 'border-black/10 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <p className="text-sm font-medium text-black">{word.word}</p>
                {word.speaker ? (
                  <span className="text-xs text-black/50">{formatSpeakerLabel(word.speaker)}</span>
                ) : null}
              </div>
              {note ? (
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-black/50">{note}</p>
              ) : null}
            </article>
          )
        })}
      </div>
    </div>
  )
}

export default WordNotePanel
