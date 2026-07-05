import { useEffect, useMemo, useRef } from 'react'
import type { MemoSegment, MemoWord } from '../../stores/memoStore'
import {
  findActiveSegmentIndex,
  findActiveWordIndex,
  formatSpeakerLabel,
  formatTimestamp,
  getSpeakerColor,
  groupWordsBySegments,
} from '../../utils/transcriptToMemo'
import WordChip from './WordChip'

interface MemoTranscriptEditorProps {
  segments?: MemoSegment[]
  words?: MemoWord[]
  speakers: string[]
  currentTime: number
  canSeek: boolean
  onSeek: (time?: number) => void
}

const MemoTranscriptEditor = ({
  segments = [],
  words = [],
  speakers,
  currentTime,
  canSeek,
  onSeek,
}: MemoTranscriptEditorProps) => {
  const activeSegmentRef = useRef<HTMLElement | null>(null)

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

  const handleWordClick = (index: number) => {
    if (!canSeek) return
    const start = words[index]?.start
    if (start == null) return
    onSeek(start)
  }

  const renderWord = (word: MemoWord, wordIndex: number) => (
    <WordChip
      key={`${word.id}-${wordIndex}`}
      word={word}
      canSeek={canSeek}
      isActive={wordIndex === activeWordIndex}
      onClick={() => handleWordClick(wordIndex)}
    />
  )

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
    <div className="flex flex-wrap gap-1.5 rounded-md border border-black/10 bg-white px-4 py-3">
      {words.map((word, index) => renderWord(word, index))}
    </div>
  )
}

export default MemoTranscriptEditor
