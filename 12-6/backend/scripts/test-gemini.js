import 'dotenv/config'
import mongoose from 'mongoose'
import Memo from '../src/models/Memo.js'
import Transcript from '../src/models/Transcript.js'
import { generateWordNoteWithGemini } from '../src/utils/gemini.js'

const memoIdArg = process.argv[2]
const wordIndexArg = Number(process.argv[3] ?? 0)

const sampleWords = [
  { word: 'contract', start: 1.0, end: 1.5 },
  { word: 'terms', start: 1.5, end: 2.0 },
]

const sampleSegments = [
  {
    start: 0.5,
    end: 3.0,
    text: 'We need to review the contract terms.',
    speaker: 'SPEAKER_00',
  },
]

async function loadFromMemo(memoId, wordIndex) {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI가 설정되지 않았습니다.')
  }

  await mongoose.connect(process.env.MONGODB_URI)

  const memo = await Memo.findById(memoId)
  if (!memo) {
    throw new Error(`Memo 없음: ${memoId}`)
  }

  const transcript = await Transcript.findById(memo.transcript)
  if (!transcript) {
    throw new Error(`Transcript 없음: ${memo.transcript}`)
  }

  const words = Array.isArray(memo.words) ? memo.words : []
  if (words.length === 0) {
    throw new Error('메모에 words가 없습니다. 전사를 먼저 완료하세요.')
  }

  if (wordIndex < 0 || wordIndex >= words.length) {
    throw new Error(`wordIndex 범위 오류: 0 ~ ${words.length - 1}`)
  }

  return {
    words,
    segments: Array.isArray(memo.segments) ? memo.segments : [],
    wordIndex,
    transcriptContent: transcript.content ?? {},
    label: `memo ${memo._id.toString()} · "${memo.title}" · word #${wordIndex}`,
  }
}

function loadSample(wordIndex) {
  if (wordIndex < 0 || wordIndex >= sampleWords.length) {
    throw new Error(`wordIndex 범위 오류: 0 ~ ${sampleWords.length - 1}`)
  }

  return {
    words: sampleWords,
    segments: sampleSegments,
    wordIndex,
    transcriptContent: { language: 'en', segments: sampleSegments },
    label: `sample data · word #${wordIndex}`,
  }
}

let input

try {
  if (memoIdArg) {
    input = await loadFromMemo(memoIdArg, wordIndexArg)
  } else {
    input = loadSample(wordIndexArg)
  }

  console.log('=== generateWordNoteWithGemini ===')
  console.log('source:', input.label)
  console.log('model:', process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash')
  console.log('target word:', input.words[input.wordIndex]?.word)
  console.log('generating...\n')

  const { note, context } = await generateWordNoteWithGemini({
    words: input.words,
    segments: input.segments,
    wordIndex: input.wordIndex,
    transcriptContent: input.transcriptContent,
  })

  console.log('context.targetWord:', context.targetWord)
  console.log('context.segmentText:', context.segmentText)
  console.log('note.length:', note.length)
  console.log('note preview:\n')
  console.log(note.slice(0, 300))
  if (note.length > 300) {
    console.log('\n...(생략)')
  }

  console.log('\nGemini 테스트 통과')
} finally {
  if (mongoose.connection.readyState === 1) {
    await mongoose.disconnect()
  }
}
