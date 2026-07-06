import multer from 'multer'

const storage = multer.memoryStorage()

const allowedExtensions = /\.(mp3|wav|ogg|m4a|aac|flac|webm|mp4|mov|mkv)$/i

export const uploadAudio = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isAllowedMime =
      file.mimetype.startsWith('audio/') || file.mimetype.startsWith('video/')
    const isAllowedExt = allowedExtensions.test(file.originalname)

    if (isAllowedMime || isAllowedExt) {
      cb(null, true)
      return
    }

    cb(new Error('오디오 또는 비디오 파일만 업로드할 수 있습니다.'))
  },
})
