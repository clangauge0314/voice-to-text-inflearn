import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import type { MemoSegment, MemoWord } from '../../stores/memoStore'
import { useWordSelectionStore } from '../../stores/wordSelectionStore'
import {
  findActiveSegmentIndex,
  findActiveWordIndex,
  formatSpeakerLabel,
  formatTimestamp,
  getSpeakerColor,
  groupWordsBySegments,
} from '../../utils/transcriptToMemo'
import { shouldSelectOnClick, shouldSelectOnPointerDown } from './selection'
import WordChip from './WordChip'

interface MemoTranscriptEditorProps {
  memoId?: string
  segments?: MemoSegment[]
  words?: MemoWord[]
  speakers: string[]
  currentTime: number
  canSeek: boolean
  onSeek: (time?: number) => void
}

function sortIndices(indices: number[]): number[] {
  return [...indices].sort((a, b) => a - b)
}

function buildRangeIndices(start: number, end: number): number[] {
  const from = Math.min(start, end)
  const to = Math.max(start, end)
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}

const MemoTranscriptEditor = ({
  memoId,
  segments = [],
  words = [],
  speakers,
  currentTime,
  canSeek,
  onSeek,
}: MemoTranscriptEditorProps) => {
  const activeSegmentRef = useRef<HTMLElement | null>(null)
  const dragAnchorRef = useRef<number | null>(null)
  const dragSelectEnabledRef = useRef(false)
  const didDragRef = useRef(false)

  const [selectedIndices, setSelectedIndices] = useState<number[]>([])
  const setWordSelection = useWordSelectionStore((state) => state.setSelection)
  const clearWordSelection = useWordSelectionStore((state) => state.clearSelection)

  const isCoarsePointer = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
    [],
  )

  const activeWordIndex = useMemo(
    () => findActiveWordIndex(words, currentTime),
    [words, currentTime],
  )

  const activeSegmentIndex = useMemo(
    () => findActiveSegmentIndex(segments, currentTime),
    [segments, currentTime],
  )

  useEffect(() => {
    if (activeSegmentIndex < 0) return
    activeSegmentRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [activeSegmentIndex])

  useEffect(() => {
    if (!memoId) {
      clearWordSelection()
      return
    }

    setWordSelection(memoId, selectedIndices)
  }, [memoId, selectedIndices, setWordSelection, clearWordSelection])

  useEffect(() => {
    clearWordSelection()
    setSelectedIndices([])
    dragAnchorRef.current = null
    dragSelectEnabledRef.current = false
    didDragRef.current = false
  }, [memoId, clearWordSelection])

  useEffect(() => {
    setSelectedIndices([])
  }, [words, segments])

  useEffect(() => {
    const handlePointerUp = () => {
      dragAnchorRef.current = null
      dragSelectEnabledRef.current = false
    }

    window.addEventListener('pointerup', handlePointerUp)
    return () => window.removeEventListener('pointerup', handlePointerUp)
  }, [])

  const toggleSelection = (index: number) => {
    setSelectedIndices((prev) => {
      if (prev.includes(index)) {
        return prev.filter((item) => item !== index)
      }

      return sortIndices([...prev, index])
    })
  }

  const handleWordClick = (index: number, event: MouseEvent<HTMLButtonElement>) => {
    if (didDragRef.current) {
      didDragRef.current = false
      return
    }

    if (shouldSelectOnClick(event, isCoarsePointer)) {
      toggleSelection(index)
      return
    }

    if (!canSeek) return
    const start = words[index]?.start
    if (start == null) return
    onSeek(start)
  }

  const handlePointerDown = (index: number, event: PointerEvent<HTMLButtonElement>) => {
    if (!memoId) return

    dragAnchorRef.current = index
    didDragRef.current = false
    dragSelectEnabledRef.current = shouldSelectOnPointerDown(event, isCoarsePointer)
  }

  const handlePointerEnter = (index: number) => {
    if (!dragSelectEnabledRef.current || dragAnchorRef.current == null) return

    didDragRef.current = true
    setSelectedIndices(buildRangeIndices(dragAnchorRef.current, index))
  }

  const renderWord = (word: MemoWord, wordIndex: number) => (
    <WordChip
      key={`${word.id}-${wordIndex}`}
      word={word}
      canSeek={canSeek}
      canSelect={!!memoId}
      isActive={wordIndex === activeWordIndex}
      isSelected={selectedIndices.includes(wordIndex)}
      onClick={(event) => handleWordClick(wordIndex, event)}
      onPointerDown={(event) => handlePointerDown(wordIndex, event)}
      onPointerEnter={() => handlePointerEnter(wordIndex)}
    />
  )

  const selectionHint = memoId ? (
    <p className="mb-2 text-xs text-black/50">
      {isCoarsePointer
        ? '탭으로 선택/해제 · 드래그로 범위 선택'
        : 'Ctrl+클릭(⌘+클릭)으로 다중 선택 · 일반 클릭은 재생 위치 이동 · 드래그로 범위 선택'}
    </p>
  ) : null

  const hasWords = words.length > 0
  const hasSegments = segments.length > 0

  if (!hasWords && !hasSegments) {
    return (
      <p className="rounded-md border border-dashed border-black/15 px-4 py-8 text-center text-sm text-black/50">
        표시할 전사 단어가 없습니다.
      </p>
    )
  }

  if (hasSegments) {
    const groups = groupWordsBySegments(segments, words)

    return (
      <div className="space-y-3">
        {selectionHint}
        {segments.map((segment, index) => {
          const wordIndices = groups[index] ?? []
          const segmentSpeaker = segment.speaker ?? words[wordIndices[0]]?.speaker ?? null
          const isActiveSegment = index === activeSegmentIndex

          return (
            <section
              key={`${segment.start ?? index}-${segment.end ?? index}`}
              ref={isActiveSegment ? activeSegmentRef : undefined}
              className={`rounded-md border px-4 py-3 ${
                isActiveSegment
                  ? 'border-black/30 bg-black/[0.03]'
                  : 'border-black/10 bg-white'
              }`}
            >
              <header className="mb-2 flex flex-wrap items-center gap-2 text-xs text-black/60">
                {segment.start != null ? (
                  <span className="font-mono">{formatTimestamp(segment.start)}</span>
                ) : null}
                {segmentSpeaker ? (
                  <span className={`font-medium ${getSpeakerColor(segmentSpeaker, speakers)}`}>
                    {formatSpeakerLabel(segmentSpeaker)}
                  </span>
                ) : null}
              </header>

              <div className="flex flex-wrap gap-1.5">
                {wordIndices.length > 0 ? (
                  wordIndices.map((wordIndex) => renderWord(words[wordIndex]!, wordIndex))
                ) : (
                  <p className="text-sm leading-relaxed text-black/80">{segment.text || '내용 없음'}</p>
                )}
              </div>
            </section>
          )
        })}
      </div>
    )
  }

  return (
    <div>
      {selectionHint}
      <div className="flex flex-wrap gap-1.5 rounded-md border border-black/10 bg-white px-4 py-3">
        {words.map((word, index) => renderWord(word, index))}
      </div>
    </div>
  )
}

export default MemoTranscriptEditor
