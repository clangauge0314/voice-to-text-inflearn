import type { MemoSegment, MemoWord } from '../../stores/memoStore'
import {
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
}

const MemoTranscriptEditor = ({ segments = [], words = [], speakers }: MemoTranscriptEditorProps) => {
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

          return (
            <section
              key={`${segment.start ?? index}-${segment.end ?? index}`}
              className="rounded-md border border-black/10 bg-white px-4 py-3"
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
                  wordIndices.map((wordIndex) => (
                    <WordChip key={`${words[wordIndex]?.id ?? wordIndex}-${wordIndex}`} word={words[wordIndex]!} />
                  ))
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
      {words.map((word, index) => (
        <WordChip key={`${word.id}-${index}`} word={word} />
      ))}
    </div>
  )
}

export default MemoTranscriptEditor
