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
