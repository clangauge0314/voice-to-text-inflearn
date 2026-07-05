import type { MemoSegmentResponse, MemoWordResponse } from '../lib/api'

function getSegmentEnd(segment: MemoSegmentResponse, nextSegment?: MemoSegmentResponse) {
  if (typeof segment.end === 'number') return segment.end
  if (typeof nextSegment?.start === 'number') return nextSegment.start
  return Number.POSITIVE_INFINITY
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
