import type { ReactNode } from 'react'
import type { MemoWord } from '../../stores/memoStore'
import { formatSpeakerLabel, formatTimestamp } from '../../utils/transcriptToMemo'

interface WordDetailTooltipProps {
  word: MemoWord
  children: ReactNode
}

const WordDetailTooltip = ({ word, children }: WordDetailTooltipProps) => {
  const hasTiming = word.start != null || word.end != null

  return (
    <span className="group relative inline-flex">
      {children}
      {hasTiming || word.speaker ? (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-max max-w-xs -translate-x-1/2 rounded-md border border-black/10 bg-white px-2 py-1 text-xs text-black shadow-sm group-hover:block group-focus-within:block"
        >
          {word.start != null ? <span>{formatTimestamp(word.start)}</span> : null}
          {word.end != null ? (
            <span>
              {word.start != null ? ' – ' : ''}
              {formatTimestamp(word.end)}
            </span>
          ) : null}
          {word.speaker ? (
            <span className={hasTiming ? ' · ' : ''}>{formatSpeakerLabel(word.speaker)}</span>
          ) : null}
        </span>
      ) : null}
    </span>
  )
}

export default WordDetailTooltip
