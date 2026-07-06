import type { ReactNode } from 'react'
import type { MemoWord } from '../../stores/memoStore'
import { formatSpeakerLabel, formatTimestampDetail } from '../../utils/transcriptToMemo'

interface WordDetailTooltipProps {
  word: MemoWord
  children: ReactNode
}

const WordDetailTooltip = ({ word, children }: WordDetailTooltipProps) => {
  const hasTiming = word.start != null || word.end != null
  const hasSpeaker = Boolean(word.speaker)

  if (!hasTiming && !hasSpeaker) {
    return <span className="inline-flex">{children}</span>
  }

  return (
    <span className="group relative inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-max max-w-xs -translate-x-1/2 rounded-md border border-black/10 bg-white px-2 py-1 text-xs text-black shadow-sm group-hover:block group-focus-within:block dark:border-white/10 dark:bg-black dark:text-white"
      >
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          {word.start != null ? <span>{formatTimestampDetail(word.start)}</span> : null}
          {word.start != null && word.end != null ? (
            <span className="text-black/40 dark:text-white/40">–</span>
          ) : null}
          {word.end != null ? <span>{formatTimestampDetail(word.end)}</span> : null}
          {hasTiming && hasSpeaker ? <span className="text-black/40 dark:text-white/40">·</span> : null}
          {word.speaker ? <span>{formatSpeakerLabel(word.speaker)}</span> : null}
        </span>
      </span>
    </span>
  )
}

export default WordDetailTooltip
