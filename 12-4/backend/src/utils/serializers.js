function getAudioUrlWithExtension(upload) {
  if (!upload?.cloudinaryUrl) return ''
  let url = upload.cloudinaryUrl
  if (upload.format && !url.match(/\.[a-zA-Z0-9]+$/)) {
    url += `.${upload.format}`
  }
  return url
}

export function toUploadResponse(record) {
  return {
    id: record._id.toString(),
    url: getAudioUrlWithExtension(record),
    publicId: record.publicId,
    originalName: record.originalName,
    duration: record.duration,
    format: record.format,
    bytes: record.bytes,
    status: record.status,
    createdAt: record.createdAt,
  }
}

export function toTranscriptResponse(record) {
  return {
    id: record._id.toString(),
    uploadId: (record.upload?._id ?? record.upload).toString(),
    status: record.status,
    content: record.content,
    error: record.error,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export function toMemoResponse(memo, upload, transcript, options = {}) {
  const { includeWords = false } = options
  const content = transcript?.content ?? {}
  const hasStoredWords = Array.isArray(memo.words) && memo.words.length > 0
  const hasStoredSegments = Array.isArray(memo.segments) && memo.segments.length > 0

  const response = {
    id: memo._id.toString(),
    title: memo.title,
    preview: memo.preview,
    uploadId: upload._id.toString(),
    transcriptId: transcript._id.toString(),
    audioUrl: getAudioUrlWithExtension(upload),
    duration: content.duration ?? upload.duration ?? null,
    language: content.language ?? null,
    speakers: Array.isArray(content.speakers) ? content.speakers : [],
    segmentCount: hasStoredSegments ? memo.segments.length : (content.segment_count ?? null),
    wordCount: hasStoredWords ? memo.words.length : (content.word_count ?? null),
    createdAt: memo.createdAt,
    updatedAt: memo.updatedAt,
  }

  if (includeWords && hasStoredWords) {
    response.words = memo.words
  }

  if (includeWords && hasStoredSegments) {
    response.segments = memo.segments
  }

  return response
}
