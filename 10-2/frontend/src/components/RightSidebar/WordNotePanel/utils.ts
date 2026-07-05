import type { MemoWord } from '../../../stores/memoStore'
import { formatTimestampDetail } from '../../../utils/transcriptToMemo'

export function getDefaultOpenIndices(words: MemoWord[]): Set<number> {
  const indices = new Set<number>()
  words.forEach((word, index) => {
    if (word.note?.trim()) {
      indices.add(index)
    }
  })
  return indices
}

export function formatPreciseTimestamp(seconds?: number): string {
  return formatTimestampDetail(seconds)
}

export function formatWordTimeRange(word: MemoWord): string | null {
  if (word.start == null && word.end == null) return null
  if (word.start != null && word.end != null) {
    return `${formatPreciseTimestamp(word.start)}–${formatPreciseTimestamp(word.end)}`
  }
  if (word.start != null) return formatPreciseTimestamp(word.start)
  return formatPreciseTimestamp(word.end)
}
