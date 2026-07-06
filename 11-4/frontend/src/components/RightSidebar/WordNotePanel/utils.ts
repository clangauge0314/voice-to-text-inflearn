import type { MemoWord } from '../../../stores/memoStore'
import { formatTimestampDetail, mergeWordNotes } from '../../../utils/transcriptToMemo'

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

export function getBulkDraftFromSelection(words: MemoWord[], indices: number[]): string {
  const selectedWords = indices.map((index) => words[index]).filter(Boolean)
  if (selectedWords.length === 0) return ''

  const notes = selectedWords.map((word) => word.note?.trim() ?? '')
  const first = notes[0]
  const allSame = notes.every((note) => note === first)

  if (allSame) return first

  return mergeWordNotes(selectedWords) ?? ''
}

export function hasDifferentNotesAmongSelection(words: MemoWord[], indices: number[]): boolean {
  const notes = indices
    .map((index) => words[index]?.note?.trim() ?? '')
    .filter((note) => note.length > 0)

  if (notes.length <= 1) return false

  const first = notes[0]
  return !notes.every((note) => note === first)
}

export function allSelectedHaveNote(words: MemoWord[], indices: number[], note: string): boolean {
  const trimmed = note.trim()
  return indices.every((index) => (words[index]?.note?.trim() ?? '') === trimmed)
}
