import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import Memo from '../models/Memo.js'
import Transcript from '../models/Transcript.js'
import Upload from '../models/Upload.js'
import { generateWordNoteWithGemini } from '../utils/gemini.js'
import { backfillMemosForUser, deleteMemoResources } from '../utils/memo.js'
import { buildPreviewFromSegments, extractMemoSegments, normalizeMemoSegment } from '../utils/memoSegments.js'
import { buildPreviewFromWords, extractMemoWords, normalizeMemoWord, normalizeWordNote } from '../utils/memoWords.js'
import { toMemoResponse } from '../utils/serializers.js'
import {
  assertAiNoteAvailable,
  consumeAiNote,
  ensureCurrentPeriod,
  toUsageResponse,
} from '../utils/usage.js'

const router = Router()

async function loadMemoBundle(memoId, userId) {
  const memo = await Memo.findOne({ _id: memoId, user: userId })
  if (!memo) return null

  const [upload, transcript] = await Promise.all([
    Upload.findById(memo.upload),
    Transcript.findById(memo.transcript),
  ])

  if (!upload || !transcript) return null

  return { memo, upload, transcript }
}

async function ensureMemoWordsFromTranscript(bundle) {
  if (Array.isArray(bundle.memo.words) && bundle.memo.words.length > 0) return

  const words = extractMemoWords(bundle.transcript.content ?? {})
  if (words.length === 0) return

  bundle.memo.words = words
  bundle.memo.preview = buildPreviewFromWords(words)
  bundle.memo.markModified('words')
  await bundle.memo.save()
}

async function ensureMemoSegmentsFromTranscript(bundle) {
  if (Array.isArray(bundle.memo.segments) && bundle.memo.segments.length > 0) return

  const segments = extractMemoSegments(bundle.transcript.content ?? {})
  if (segments.length === 0) return

  bundle.memo.segments = segments
  if (!bundle.memo.preview) {
    bundle.memo.preview = buildPreviewFromSegments(segments)
  }
  bundle.memo.markModified('segments')
  await bundle.memo.save()
}

router.get('/', authMiddleware, async (req, res) => {
  try {
    await backfillMemosForUser(req.user._id)

    const memos = await Memo.find({ user: req.user._id }).sort({ updatedAt: -1 })
    const uploadIds = memos.map((memo) => memo.upload)
    const transcriptIds = memos.map((memo) => memo.transcript)

    const [uploads, transcripts] = await Promise.all([
      Upload.find({ _id: { $in: uploadIds } }),
      Transcript.find({ _id: { $in: transcriptIds } }),
    ])

    const uploadMap = new Map(uploads.map((upload) => [upload._id.toString(), upload]))
    const transcriptMap = new Map(transcripts.map((transcript) => [transcript._id.toString(), transcript]))

    const items = memos
      .map((memo) => {
        const upload = uploadMap.get(memo.upload.toString())
        const transcript = transcriptMap.get(memo.transcript.toString())
        if (!upload || !transcript) return null
        return toMemoResponse(memo, upload, transcript)
      })
      .filter(Boolean)

    res.json({ memos: items })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '메모 목록 조회에 실패했습니다.' })
  }
})

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const bundle = await loadMemoBundle(req.params.id, req.user._id)
    if (!bundle) {
      return res.status(404).json({ error: '메모를 찾을 수 없습니다.' })
    }

    await ensureMemoWordsFromTranscript(bundle)
    await ensureMemoSegmentsFromTranscript(bundle)

    res.json(toMemoResponse(bundle.memo, bundle.upload, bundle.transcript, { includeWords: true }))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '메모 조회에 실패했습니다.' })
  }
})

router.post('/:id/words/:wordIndex/ai-note', authMiddleware, async (req, res) => {
  try {
    const wordIndex = parseInt(req.params.wordIndex, 10)
    if (Number.isNaN(wordIndex) || wordIndex < 0) {
      return res.status(400).json({ error: '단어 위치가 올바르지 않습니다.' })
    }

    const bundle = await loadMemoBundle(req.params.id, req.user._id)
    if (!bundle) {
      return res.status(404).json({ error: '메모를 찾을 수 없습니다.' })
    }

    await ensureMemoWordsFromTranscript(bundle)
    await ensureMemoSegmentsFromTranscript(bundle)

    const words = Array.isArray(bundle.memo.words) ? bundle.memo.words : []
    if (words.length === 0) {
      return res.status(400).json({ error: '전사 단어가 없습니다.' })
    }

    if (wordIndex >= words.length) {
      return res.status(400).json({ error: '단어 위치가 올바르지 않습니다.' })
    }

    const user = await ensureCurrentPeriod(req.user)
    assertAiNoteAvailable(user)

    const { note } = await generateWordNoteWithGemini({
      words,
      segments: bundle.memo.segments ?? [],
      wordIndex,
      transcriptContent: bundle.transcript.content ?? {},
    })

    const normalizedNote = normalizeWordNote(note)
    if (!normalizedNote) {
      return res.status(502).json({ error: 'AI가 유효한 메모를 생성하지 못했습니다.' })
    }

    const nextWords = words.map((word, index) => {
      if (index !== wordIndex) return word
      return { ...word, note: normalizedNote }
    })
    bundle.memo.words = nextWords
    bundle.memo.markModified('words')
    await bundle.memo.save()

    const billedUser = await consumeAiNote(user)

    res.json({
      note: normalizedNote,
      memo: toMemoResponse(bundle.memo, bundle.upload, bundle.transcript, { includeWords: true }),
      usage: toUsageResponse(billedUser),
    })
  } catch (err) {
    console.error(err)

    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message })
    }

    if (typeof err.message === 'string' && err.message.includes('GOOGLE_AI_API_KEY')) {
      return res.status(503).json({ error: err.message })
    }

    res.status(500).json({
      error: err.message || 'AI 메모 생성에 실패했습니다.',
    })
  }
})

router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, words, segments } = req.body
    const hasTitle = typeof title === 'string' && title.trim()
    const hasWords = Array.isArray(words)
    const hasSegments = Array.isArray(segments)

    if (!hasTitle && !hasWords && !hasSegments) {
      return res.status(400).json({ error: '수정할 내용이 없습니다.' })
    }

    const bundle = await loadMemoBundle(req.params.id, req.user._id)
    if (!bundle) {
      return res.status(404).json({ error: '메모를 찾을 수 없습니다.' })
    }

    if (hasTitle) {
      bundle.memo.title = title.trim()
    }

    if (hasWords) {
      const normalizedWords = words
        .map((word, index) => normalizeMemoWord(word, index))
        .filter((word) => word.word)
      bundle.memo.words = normalizedWords
      bundle.memo.preview = buildPreviewFromWords(normalizedWords)
      bundle.memo.markModified('words')
    }

    if (hasSegments) {
      const normalizedSegments = segments
        .map((segment) => normalizeMemoSegment(segment))
        .filter(Boolean)
      bundle.memo.segments = normalizedSegments
      if (!hasWords && normalizedSegments.length > 0) {
        bundle.memo.preview = buildPreviewFromSegments(normalizedSegments)
      }
      bundle.memo.markModified('segments')
    }

    await bundle.memo.save()

    res.json(toMemoResponse(bundle.memo, bundle.upload, bundle.transcript, { includeWords: true }))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '메모 수정에 실패했습니다.' })
  }
})

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const bundle = await loadMemoBundle(req.params.id, req.user._id)
    if (!bundle) {
      return res.status(404).json({ error: '메모를 찾을 수 없습니다.' })
    }

    await deleteMemoResources(bundle.memo)
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '메모 삭제에 실패했습니다.' })
  }
})

export default router
