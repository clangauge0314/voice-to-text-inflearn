import { extractMemoSegments } from './memoSegments.js'

const LOCAL_SENTENCE_RADIUS = 16

function getSegmentEnd(segment, nextSegment) {
  if (typeof segment.end === 'number') return segment.end
  if (typeof nextSegment?.start === 'number') return nextSegment.start
  return Number.POSITIVE_INFINITY
}

function findSegmentIndexForWord(segments, word) {
  if (!segments.length || typeof word.start !== 'number') return -1

  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index]
    const start = typeof segment.start === 'number' ? segment.start : 0
    const end = getSegmentEnd(segment, segments[index + 1])

    if (word.start >= start && word.start < end) {
      return index
    }
  }

  return -1
}

function buildLocalSentence(words, wordIndex, radius = LOCAL_SENTENCE_RADIUS) {
  const start = Math.max(0, wordIndex - radius)
  const end = Math.min(words.length, wordIndex + radius + 1)

  return words
    .slice(start, end)
    .map((item) => item.word)
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function getWordsInSegment(segments, words, segmentIndex) {
  if (segmentIndex < 0 || segmentIndex >= segments.length) return []

  const segment = segments[segmentIndex]
  const start = typeof segment.start === 'number' ? segment.start : 0
  const end = getSegmentEnd(segment, segments[segmentIndex + 1])

  return words.filter((word) => {
    if (typeof word.start !== 'number') return false
    return word.start >= start && word.start < end
  })
}

function buildSegmentText(segments, words, segmentIndex) {
  if (segmentIndex < 0) return ''

  const segment = segments[segmentIndex]
  const segmentWords = getWordsInSegment(segments, words, segmentIndex)

  if (segmentWords.length > 0) {
    return segmentWords
      .map((word) => word.word)
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  if (segment.text?.trim()) {
    return segment.text.trim()
  }

  return ''
}

export function buildFullTranscriptText(segments, words) {
  if (Array.isArray(segments) && segments.length > 0) {
    return segments
      .map((segment) => segment.text?.trim())
      .filter(Boolean)
      .join('\n')
      .trim()
  }

  if (Array.isArray(words) && words.length > 0) {
    return words
      .map((word) => word.word)
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  return ''
}

export function buildWordNoteAiContext({ words, segments, wordIndex, transcriptContent }) {
  if (!Array.isArray(words) || wordIndex < 0 || wordIndex >= words.length) {
    throw new Error('유효하지 않은 단어 위치입니다.')
  }

  const word = words[wordIndex]
  const targetWord = typeof word.word === 'string' ? word.word.trim() : ''

  if (!targetWord) {
    throw new Error('대상 단어가 비어 있습니다.')
  }

  const resolvedSegments =
    Array.isArray(segments) && segments.length > 0
      ? segments
      : extractMemoSegments(transcriptContent)

  const segmentIndex = findSegmentIndexForWord(resolvedSegments, word)
  let segmentText = buildSegmentText(resolvedSegments, words, segmentIndex)

  if (!segmentText) {
    segmentText = buildLocalSentence(words, wordIndex)
  }

  const segment = segmentIndex >= 0 ? resolvedSegments[segmentIndex] : null
  const fullTranscript = buildFullTranscriptText(resolvedSegments, words)

  return {
    targetWord,
    segmentText,
    fullTranscript,
    speaker: word.speaker ?? segment?.speaker ?? null,
    start: word.start ?? segment?.start,
    end: word.end ?? segment?.end,
    language: transcriptContent?.language ?? null,
  }
}
