function maxEndTime(items) {
  if (!Array.isArray(items) || items.length === 0) return null

  let max = 0
  for (const item of items) {
    const end = item?.end
    if (typeof end === 'number' && Number.isFinite(end) && end > max) {
      max = end
    }
  }

  return max > 0 ? max : null
}

export function durationFromTranscriptContent(content) {
  if (!content || typeof content !== 'object') return null

  if (typeof content.duration === 'number' && content.duration > 0) {
    return content.duration
  }

  const fromWords = maxEndTime(content.words)
  if (fromWords != null) return fromWords

  const fromSegments = maxEndTime(content.segments)
  if (fromSegments != null) return fromSegments

  return null
}

export function resolveBillableSeconds({ upload, transcriptContent }) {
  const fromContent = durationFromTranscriptContent(transcriptContent)
  const fromUpload =
    typeof upload?.duration === 'number' && upload.duration > 0 ? upload.duration : null

  const seconds = fromContent ?? fromUpload
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0) {
    return 0
  }

  return seconds
}
