import 'dotenv/config'
import mongoose from 'mongoose'
import Upload from '../src/models/Upload.js'
import { downloadFile } from '../src/utils/downloadFile.js'
import { transcribeAudio } from '../src/utils/whisperx.js'

await mongoose.connect(process.env.MONGODB_URI)

const upload = await Upload.findOne().sort({ createdAt: -1 })
if (!upload) throw new Error('Upload 없음 — 먼저 파일 업로드')

console.log('Upload:', upload.originalName, upload.cloudinaryUrl)

const { buffer, contentType } = await downloadFile(upload.cloudinaryUrl, upload.originalName)
console.log('downloadFile OK:', buffer.length, 'bytes', contentType)

const json = await transcribeAudio(buffer, upload.originalName, contentType)
console.log('transcribeAudio OK')
console.log('keys:', Object.keys(json))
console.log('words:', json.words?.length ?? 0, 'segments:', json.segments?.length ?? 0)

await mongoose.disconnect()