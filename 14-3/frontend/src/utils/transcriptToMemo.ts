import type {
  MemoSegmentResponse,
  MemoWordResponse,
  TranscriptResponse,
} from '../lib/api'

function getSegmentEnd(segment: MemoSegmentResponse, nextSegment?: MemoSegmentResponse) {
  if (typeof segment.end === 'number') return segment.end
  if (typeof nextSegment?.start === 'number') return nextSegment.start
  return Number.POSITIVE_INFINITY
}

function normalizeSpeaker(value: unknown): string | null {
  if (value == null || value === '') return null
  return String(value)
}

function toMemoWord(word: Record<string, unknown>, index: number): MemoWordResponse | null {
  const text = typeof word.word === 'string' ? word.word.trim() : ''
  if (!text) return null

  const normalized: MemoWordResponse = {
    id: typeof word.id === 'number' ? word.id : index,
    word: text,
    speaker: normalizeSpeaker(word.speaker),
  }

  if (typeof word.start === 'number') normalized.start = word.start
  if (typeof word.end === 'number') normalized.end = word.end

  const note = typeof word.note === 'string' ? word.note.trim() : ''
  if (note) normalized.note = note

  return normalized
}

function toMemoSegment(segment: Record<string, unknown>): MemoSegmentResponse | null {
  const text = typeof segment.text === 'string' ? segment.text.trim() : ''
  const start = typeof segment.start === 'number' ? segment.start : undefined
  const end = typeof segment.end === 'number' ? segment.end : undefined

  if (!text && start == null && end == null) return null

  return {
    start,
    end,
    text,
    speaker: normalizeSpeaker(segment.speaker),
  }
}

export function toMemoWords(content: Record<string, unknown>): MemoWordResponse[] {
  if (!Array.isArray(content.words)) return []

  return content.words
    .map((word, index) => toMemoWord(word as Record<string, unknown>, index))
    .filter((word): word is MemoWordResponse => word !== null)
}

export function toMemoSegments(content: Record<string, unknown>): MemoSegmentResponse[] {
  if (!Array.isArray(content.segments)) return []

  return content.segments
    .map((segment) => toMemoSegment(segment as Record<string, unknown>))
    .filter((segment): segment is MemoSegmentResponse => segment !== null)
}

export interface BuiltMemoTranscript {
  words: MemoWordResponse[]
  segments: MemoSegmentResponse[]
  speakers: string[]
  duration?: number
  language?: string | null
  wordCount?: number
  segmentCount?: number
}

export interface BuildMemoFromTranscriptOptions {
  audioUrl?: string
}

export function buildMemoFromTranscript(
  transcript: TranscriptResponse,
  _title?: string,
  _options?: BuildMemoFromTranscriptOptions,
): BuiltMemoTranscript {
  const content =
    transcript.content && typeof transcript.content === 'object'
      ? (transcript.content as Record<string, unknown>)
      : {}

  const words = toMemoWords(content)
  const segments = toMemoSegments(content)
  const speakers = Array.isArray(content.speakers)
    ? content.speakers.map((speaker) => String(speaker))
    : []

  return {
    words,
    segments,
    speakers,
    duration: typeof content.duration === 'number' ? content.duration : undefined,
    language: typeof content.language === 'string' ? content.language : null,
    wordCount:
      typeof content.word_count === 'number' ? content.word_count : words.length || undefined,
    segmentCount:
      typeof content.segment_count === 'number'
        ? content.segment_count
        : segments.length || undefined,
  }
}

export function formatTimestamp(seconds?: number): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) {
    return '0:00'
  }

  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function formatTimestampDetail(seconds?: number): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) {
    return '0:00.000'
  }

  const minutes = Math.floor(seconds / 60)
  const remaining = (seconds % 60).toFixed(3).padStart(6, '0')
  return `${minutes}:${remaining}`
}

export function formatSpeakerLabel(speaker?: string | null): string {
  if (!speaker) return '화자 미상'
  return speaker.startsWith('SPEAKER_') ? speaker.replace('SPEAKER_', '화자 ') : speaker
}

export function mergeWordNotes(words: MemoWordResponse[]): string | undefined {
  const notes = words.map((word) => word.note?.trim()).filter(Boolean)
  if (notes.length === 0) return undefined
  return notes.join('\n\n')
}

export const SPEAKER_COLORS = [
  'text-sky-700',
  'text-violet-700',
  'text-amber-700',
  'text-emerald-700',
  'text-rose-700',
  'text-cyan-700',
] as const

export function getSpeakerColor(speaker: string | null | undefined, speakers: string[]): string {
  if (!speaker) return 'text-black/60 dark:text-white/60'

  const index = speakers.findIndex((item) => item === speaker)
  const colorIndex = index >= 0 ? index : 0
  return SPEAKER_COLORS[colorIndex % SPEAKER_COLORS.length]
}

export function groupWordsBySegments(
  segments: MemoSegmentResponse[],
  words: MemoWordResponse[],
): number[][] {
  if (segments.length === 0) return []

  const groups = segments.map(() => [] as number[])

  words.forEach((word, wordIndex) => {
    if (typeof word.start !== 'number') return

    const segmentIndex = segments.findIndex((segment, index) => {
      const start = typeof segment.start === 'number' ? segment.start : 0
      const end = getSegmentEnd(segment, segments[index + 1])
      return word.start! >= start && word.start! < end
    })

    if (segmentIndex >= 0) {
      groups[segmentIndex].push(wordIndex)
    }
  })

  return groups
}

export function syncSegmentTextsFromWords(
  segments: MemoSegmentResponse[],
  words: MemoWordResponse[],
): MemoSegmentResponse[] {
  if (segments.length === 0) return segments

  const groups = groupWordsBySegments(segments, words)

  return segments.map((segment, index) => {
    const text = groups[index]
      .map((wordIndex) => words[wordIndex]?.word ?? '')
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()

    return {
      ...segment,
      text: text || segment.text || '',
    }
  })
}

export function findActiveWordIndex(words: MemoWordResponse[], currentTime: number): number {
  if (!words.length || currentTime < 0) return -1

  for (let index = 0; index < words.length; index += 1) {
    const word = words[index]
    if (typeof word.start !== 'number') continue

    const end = typeof word.end === 'number' ? word.end : Number.POSITIVE_INFINITY
    if (currentTime >= word.start && currentTime < end) {
      return index
    }
  }

  let fallback = -1
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index]
    if (typeof word.start !== 'number') continue
    if (word.start <= currentTime) {
      fallback = index
    }
  }

  return fallback
}

export function findActiveSegmentIndex(
  segments: MemoSegmentResponse[],
  currentTime: number,
): number {
  if (!segments.length || currentTime < 0) return -1

  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index]
    const start = typeof segment.start === 'number' ? segment.start : 0
    const end = getSegmentEnd(segment, segments[index + 1])

    if (currentTime >= start && currentTime < end) {
      return index
    }
  }

  return -1
}

function sortIndices(indices: number[]): number[] {
  return [...indices].sort((a, b) => a - b)
}

function areConsecutive(indices: number[]): boolean {
  if (indices.length < 2) return false
  const sorted = sortIndices(indices)
  for (let index = 1; index < sorted.length; index += 1) {
    if (sorted[index] !== sorted[index - 1] + 1) return false
  }
  return true
}

export function reindexMemoWords(words: MemoWordResponse[]): MemoWordResponse[] {
  return words.map((word, index) => ({ ...word, id: index }))
}

export function canMergeSelectedIndices(indices: number[]): boolean {
  return indices.length >= 2 && areConsecutive(indices)
}

export function canMergeSelectedSegmentIndices(indices: number[]): boolean {
  return indices.length >= 2 && areConsecutive(indices)
}

export function canSplitSelectedIndices(words: MemoWordResponse[], indices: number[]): boolean {
  if (indices.length !== 1) return false
  const word = words[indices[0]]
  return Boolean(word?.word && /\s/.test(word.word))
}

export function getMergePreview(words: MemoWordResponse[], indices: number[]): string {
  return sortIndices(indices)
    .map((index) => words[index]?.word ?? '')
    .filter(Boolean)
    .join(' ')
}

export function getSplitPreview(words: MemoWordResponse[], index: number): string {
  const parts = words[index]?.word.split(/\s+/).filter(Boolean) ?? []
  if (parts.length <= 1) return ''
  return parts.join(' | ')
}

export function mergeWordRange(
  words: MemoWordResponse[],
  indices: number[],
): MemoWordResponse[] {
  const sorted = sortIndices(indices)
  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  const mergedWord = sorted
    .map((index) => words[index]?.word ?? '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()

  const merged: MemoWordResponse = {
    ...words[first],
    word: mergedWord,
    end: words[last]?.end ?? words[first]?.end,
  }

  const next = [...words]
  next.splice(first, sorted.length, merged)
  return reindexMemoWords(next)
}

export function applyWordMergeWithSegments(
  words: MemoWordResponse[],
  segments: MemoSegmentResponse[],
  indices: number[],
): { words: MemoWordResponse[]; segments: MemoSegmentResponse[] } {
  const mergedWords = mergeWordRange(words, indices)
  return {
    words: mergedWords,
    segments: syncSegmentTextsFromWords(segments, mergedWords),
  }
}

export function mergeSelectedSegments(
  segments: MemoSegmentResponse[],
  words: MemoWordResponse[],
  indices: number[],
): { words: MemoWordResponse[]; segments: MemoSegmentResponse[] } {
  const sorted = sortIndices(indices)
  if (sorted.length < 2) {
    return { words, segments }
  }

  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  const groups = groupWordsBySegments(segments, words)
  const wordIndices = sortIndices(
    [...new Set(sorted.flatMap((segmentIndex) => groups[segmentIndex] ?? []))],
  )

  let nextWords = words
  if (wordIndices.length >= 2) {
    nextWords = mergeWordRange(words, wordIndices)
  } else if (wordIndices.length === 1) {
    const mergedText = sorted
      .map((segmentIndex) => segments[segmentIndex]?.text?.trim() || words[wordIndices[0]]?.word || '')
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()

    nextWords = [...words]
    nextWords[wordIndices[0]] = { ...nextWords[wordIndices[0]], word: mergedText }
    nextWords = reindexMemoWords(nextWords)
  }

  const mergedSegment: MemoSegmentResponse = {
    start: segments[first]?.start,
    end: segments[last]?.end,
    speaker: segments[first]?.speaker ?? segments[last]?.speaker ?? null,
    text: sorted
      .map((segmentIndex) => segments[segmentIndex]?.text ?? '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim(),
  }

  const nextSegments = [...segments]
  nextSegments.splice(first, sorted.length, mergedSegment)

  return {
    words: nextWords,
    segments: syncSegmentTextsFromWords(nextSegments, nextWords),
  }
}

export function splitWordAtIndex(words: MemoWordResponse[], index: number): MemoWordResponse[] {
  const word = words[index]
  if (!word) return words

  const parts = word.word.split(/\s+/).filter(Boolean)
  if (parts.length <= 1) return words

  const start = word.start ?? 0
  const end = word.end ?? start
  const duration = Math.max(end - start, 0)
  const partDuration = parts.length > 1 ? duration / parts.length : 0

  const splitWords = parts.map((part, partIndex) => ({
    ...word,
    id: index + partIndex,
    word: part,
    start: word.start != null ? start + partDuration * partIndex : undefined,
    end: word.start != null ? start + partDuration * (partIndex + 1) : undefined,
  }))

  const next = [...words]
  next.splice(index, 1, ...splitWords)
  return reindexMemoWords(next)
}

export function splitWordsAtIndices(words: MemoWordResponse[], indices: number[]): MemoWordResponse[] {
  let next = [...words]
  const sorted = sortIndices(indices).reverse()

  for (const index of sorted) {
    next = splitWordAtIndex(next, index)
  }

  return next
}

export function applyWordSplitWithSegments(
  words: MemoWordResponse[],
  segments: MemoSegmentResponse[],
  indices: number[],
): { words: MemoWordResponse[]; segments: MemoSegmentResponse[] } {
  const splitWords = splitWordsAtIndices(words, indices)
  return {
    words: splitWords,
    segments: syncSegmentTextsFromWords(segments, splitWords),
  }
}
