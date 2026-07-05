import { FileText } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useMemoPlaybackStore } from '../../../stores/memoPlaybackStore'
import { useMemoStore } from '../../../stores/memoStore'
import { useWordSelectionStore } from '../../../stores/wordSelectionStore'
import { findActiveWordIndex, formatSpeakerLabel } from '../../../utils/transcriptToMemo'
import BulkWordNoteEditor from './BulkWordNoteEditor'
import WordNoteEditor from './WordNoteEditor'
import { getDefaultOpenIndices } from './utils'

const WordNotePanel = () => {
  const { id: memoId = '' } = useParams()
  const memo = useMemoStore((state) =>
    memoId ? state.memos.find((item) => item.id === memoId) : undefined,
  )
  const words = memo?.words ?? []

  const selectionMemoId = useWordSelectionStore((state) => state.memoId)
  const storeSelectedIndices = useWordSelectionStore((state) => state.selectedIndices)
  const clearWordSelection = useWordSelectionStore((state) => state.clearSelection)
  const selectedIndices = selectionMemoId === memoId ? storeSelectedIndices : []
  const selectedIndexSet = useMemo(() => new Set(selectedIndices), [selectedIndices])
  const currentTime = useMemoPlaybackStore((state) => state.currentTime)

  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set())
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Map<number, HTMLElement>>(new Map())
  const prevSelectionRef = useRef<number[]>([])

  const noteCount = words.filter((word) => word.note?.trim()).length
  const activeWordIndex = useMemo(
    () => findActiveWordIndex(words, currentTime),
    [words, currentTime],
  )

  useEffect(() => {
    setOpenIndices(getDefaultOpenIndices(words))
  }, [memoId])

  useEffect(() => {
    if (words.length === 0) return
    setOpenIndices((prev) => (prev.size === 0 ? getDefaultOpenIndices(words) : prev))
  }, [memoId, words.length])

  useEffect(() => {
    if (selectionMemoId !== memoId || selectedIndices.length === 0) {
      prevSelectionRef.current = []
      return
    }

    const selectionKey = selectedIndices.join(',')
    const prevKey = prevSelectionRef.current.join(',')
    if (selectionKey === prevKey) return

    prevSelectionRef.current = selectedIndices

    setOpenIndices((prev) => {
      const next = new Set(prev)
      selectedIndices.forEach((index) => next.add(index))
      return next
    })

    const firstIndex = selectedIndices[0]
    requestAnimationFrame(() => {
      itemRefs.current.get(firstIndex)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    })
  }, [selectedIndices, selectionMemoId, memoId])

  const toggleWord = useCallback((index: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return next
    })
  }, [])

  const expandAll = useCallback(() => {
    setOpenIndices(new Set(words.map((_, index) => index)))
  }, [words])

  const collapseAll = useCallback(() => {
    setOpenIndices(new Set())
  }, [])

  const setItemRef = useCallback((index: number, el: HTMLElement | null) => {
    if (el) {
      itemRefs.current.set(index, el)
    } else {
      itemRefs.current.delete(index)
    }
  }, [])

  const handleClearSelection = useCallback(() => {
    clearWordSelection()
  }, [clearWordSelection])

  const isBulkSelection = selectedIndices.length >= 2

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
      <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
        <p className="text-xs text-black/50">
          총 {words.length}개
          {noteCount > 0 ? ` · 메모 ${noteCount}개` : ''}
          {selectedIndices.length > 0 ? (
            isBulkSelection ? (
              <span className="ml-1 inline-flex rounded px-1 font-medium text-black ring-2 ring-black/15">
                · 선택 {selectedIndices.length}개
              </span>
            ) : (
              ` · 선택 ${selectedIndices.length}개`
            )
          ) : null}
        </p>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            className="rounded px-2 py-0.5 text-[11px] text-black/50 hover:bg-black hover:text-white"
            onClick={expandAll}
          >
            전체 펼치기
          </button>
          <button
            type="button"
            className="rounded px-2 py-0.5 text-[11px] text-black/50 hover:bg-black hover:text-white"
            onClick={collapseAll}
          >
            전체 접기
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-y-auto pr-1"
      >
        {isBulkSelection ? (
          <BulkWordNoteEditor
            memoId={memoId}
            words={words}
            selectedIndices={selectedIndices}
            onClearSelection={handleClearSelection}
          />
        ) : null}

        <div className="space-y-2">
          {words.map((word, index) => (
            <WordNoteEditor
              key={`word-${word.id}-${index}`}
              memoId={memoId}
              wordIndex={index}
              word={word}
              speakerLabel={word.speaker ? formatSpeakerLabel(word.speaker) : ''}
              isOpen={openIndices.has(index)}
              isHighlighted={selectedIndexSet.has(index)}
              isActive={index === activeWordIndex}
              onToggle={() => toggleWord(index)}
              editorRef={(el) => setItemRef(index, el)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default WordNotePanel
