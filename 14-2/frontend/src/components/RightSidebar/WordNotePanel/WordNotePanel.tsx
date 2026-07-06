import { FileText } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useMemoPlaybackStore } from '../../../stores/memoPlaybackStore'
import { useMemoStore } from '../../../stores/memoStore'
import { useWordSelectionStore } from '../../../stores/wordSelectionStore'
import { findActiveWordIndex, formatSpeakerLabel } from '../../../utils/transcriptToMemo'
import BulkWordNoteEditor from './BulkWordNoteEditor'
import type { WordNoteEditorRenderProps } from './types'
import { getDefaultOpenIndices } from './utils'
import VirtualWordNoteList, {
  VIRTUAL_SCROLL_THRESHOLD,
  type VirtualWordNoteListHandle,
} from './VirtualWordNoteList'
import WordNoteEditor from './WordNoteEditor'
import PlaybackTextarea from './PlaybackTextarea'

const WordNotePanel = () => {
  const { id: memoId = '' } = useParams()
  const memo = useMemoStore((state) =>
    memoId ? state.memos.find((item) => item.id === memoId) : undefined,
  )
  const words = memo?.words ?? []
  const speakers = memo?.speakers ?? []

  const selectionMemoId = useWordSelectionStore((state) => state.memoId)
  const storeSelectedIndices = useWordSelectionStore((state) => state.selectedIndices)
  const clearWordSelection = useWordSelectionStore((state) => state.clearSelection)
  const selectedIndices = selectionMemoId === memoId ? storeSelectedIndices : []
  const selectedIndexSet = useMemo(() => new Set(selectedIndices), [selectedIndices])
  const currentTime = useMemoPlaybackStore((state) => state.currentTime)

  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set())
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const virtualListRef = useRef<VirtualWordNoteListHandle>(null)
  const itemRefs = useRef<Map<number, HTMLElement>>(new Map())
  const prevSelectionRef = useRef<number[]>([])
  const prevActiveWordRef = useRef(-1)

  const noteCount = words.filter((word) => word.note?.trim()).length
  const activeWordIndex = useMemo(
    () => findActiveWordIndex(words, currentTime),
    [words, currentTime],
  )
  const useVirtualList = words.length >= VIRTUAL_SCROLL_THRESHOLD

  useEffect(() => {
    setOpenIndices(getDefaultOpenIndices(words))
  }, [memoId])

  useEffect(() => {
    if (words.length === 0) return
    setOpenIndices((prev) => (prev.size === 0 ? getDefaultOpenIndices(words) : prev))
  }, [memoId, words.length])

  const scrollActiveToCenter = useCallback(
    (index: number, behavior: ScrollBehavior) => {
      if (useVirtualList && virtualListRef.current) {
        virtualListRef.current.scrollToIndex(index, behavior)
        return
      }

      const element = itemRefs.current.get(index)
      if (!element) return

      element.scrollIntoView({ block: 'center', behavior })
    },
    [useVirtualList],
  )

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

    requestAnimationFrame(() => {
      scrollActiveToCenter(selectedIndices[0], 'smooth')
    })
  }, [selectedIndices, selectionMemoId, memoId, scrollActiveToCenter])

  useEffect(() => {
    if (selectedIndices.length > 0) {
      prevActiveWordRef.current = activeWordIndex
      return
    }

    if (activeWordIndex < 0) return
    if (prevActiveWordRef.current === activeWordIndex) return

    prevActiveWordRef.current = activeWordIndex
    scrollActiveToCenter(activeWordIndex, 'smooth')
  }, [activeWordIndex, selectedIndices.length, scrollActiveToCenter])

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

  const renderWordEditor = useCallback(
    (props: WordNoteEditorRenderProps) => (
      <WordNoteEditor
        key={`word-${props.word.id}-${props.wordIndex}`}
        memoId={props.memoId}
        wordIndex={props.wordIndex}
        word={props.word}
        speakerLabel={props.speakerLabel}
        isOpen={props.isOpen}
        isHighlighted={props.isHighlighted}
        isActive={props.isActive}
        onToggle={props.onToggle}
        editorRef={props.editorRef}
      />
    ),
    [],
  )

  const isBulkSelection = selectedIndices.length >= 2

  const renderWordItems = () => {
    if (useVirtualList) {
      return (
        <VirtualWordNoteList
          ref={virtualListRef}
          memoId={memoId}
          scrollContainerRef={scrollContainerRef}
          words={words}
          speakers={speakers}
          openIndices={openIndices}
          activeWordIndex={activeWordIndex}
          selectedIndexSet={selectedIndexSet}
          renderEditor={renderWordEditor}
          onToggleWord={toggleWord}
          itemRefs={itemRefs}
        />
      )
    }

    return words.map((word, index) => (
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
    ))
  }

  if (!memoId || !memo) {
    return <p className="text-sm text-black/50 dark:text-white/50">메모를 불러오는 중…</p>
  }

  if (words.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-2 text-center">
        <FileText size={28} className="text-black/30 dark:text-white/30" aria-hidden />
        <p className="text-sm font-medium text-black dark:text-white">단어가 없습니다</p>
        <p className="text-xs text-black/50 dark:text-white/50">전사가 완료되면 단어 목록이 여기에 표시됩니다.</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
        <p className="text-xs text-black/50 dark:text-white/50">
          총 {words.length}개
          {noteCount > 0 ? ` · 메모 ${noteCount}개` : ''}
          {selectedIndices.length > 0 ? (
            isBulkSelection ? (
              <span className="ml-1 inline-flex rounded px-1 font-medium text-black ring-2 ring-black/15 dark:text-white dark:ring-white/15">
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
            className="rounded px-2 py-0.5 text-[11px] text-black/50 hover:bg-black hover:text-white dark:text-white/50 dark:hover:bg-white dark:hover:text-black"
            onClick={expandAll}
          >
            전체 펼치기
          </button>
          <button
            type="button"
            className="rounded px-2 py-0.5 text-[11px] text-black/50 hover:bg-black hover:text-white dark:text-white/50 dark:hover:bg-white dark:hover:text-black"
            onClick={collapseAll}
          >
            전체 접기
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="scrollbar-modern min-h-0 flex-1 overflow-y-auto pr-1"
      >
        {isBulkSelection ? (
          <BulkWordNoteEditor
            memoId={memoId}
            words={words}
            selectedIndices={selectedIndices}
            onClearSelection={handleClearSelection}
          />
        ) : activeWordIndex >= 0 && words[activeWordIndex] ? (
          <PlaybackTextarea
            memoId={memoId}
            wordIndex={activeWordIndex}
            word={words[activeWordIndex]}
            speakerLabel={
              words[activeWordIndex].speaker
                ? formatSpeakerLabel(words[activeWordIndex].speaker!)
                : ''
            }
          />
        ) : null}

        <div className={useVirtualList ? '' : 'space-y-2 py-2'}>{renderWordItems()}</div>
      </div>
    </div>
  )
}

export default WordNotePanel
