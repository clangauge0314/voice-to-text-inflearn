import { useEffect, useState } from 'react'
import {
  fetchMemo,
  fetchTranscript,
  fetchUpload,
  getUploadAudioUrl,
} from '../lib/api'
import {
  buildMemoFromTranscript,
  type BuiltMemoTranscript,
} from '../utils/transcriptToMemo'
import {
  mapMemoSegments,
  mapMemoWords,
  type Memo,
  useMemoStore,
} from '../stores/memoStore'
import type { MemoSegmentResponse, MemoWordResponse } from '../lib/api'

function buildContentFromWords(words: Memo['words']) {
  if (!words?.length) return ''
  return words
    .map((word) => word.word)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function mapSavedWords(words?: MemoWordResponse[]) {
  return words?.length ? mapMemoWords(words) : undefined
}

function mapSavedSegments(segments?: MemoSegmentResponse[]) {
  return segments?.length ? mapMemoSegments(segments) : undefined
}

function applyBuiltTranscript(built: BuiltMemoTranscript): Partial<Memo> {
  const words = built.words.length > 0 ? mapMemoWords(built.words) : undefined
  const segments = built.segments.length > 0 ? mapMemoSegments(built.segments) : undefined

  return {
    ...(words ? { words, wordCount: built.wordCount ?? words.length } : {}),
    ...(segments ? { segments, segmentCount: built.segmentCount ?? segments.length } : {}),
    ...(built.speakers.length > 0 ? { speakers: built.speakers } : {}),
    ...(built.duration != null ? { duration: built.duration } : {}),
    ...(built.language ? { language: built.language } : {}),
    ...(words ? { content: buildContentFromWords(words) } : {}),
  }
}

export function useMemoTranscript(memo: Memo | undefined) {
  const updateMemo = useMemoStore((state) => state.updateMemo)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!memo) {
      setLoading(false)
      setError(null)
      return
    }

    const needsDbWords = !memo.words?.length
    const needsSegments = !memo.segments?.length
    const needsAudio = !memo.audioUrl && !!memo.uploadId
    const needsMemoDetail = needsDbWords || needsSegments

    if (!needsMemoDetail && !needsAudio) {
      setLoading(false)
      setError(null)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    const audioUrl = memo.audioUrl || (memo.uploadId ? getUploadAudioUrl(memo.uploadId) : undefined)

    Promise.all([
      needsMemoDetail ? fetchMemo(memo.id) : Promise.resolve(null),
      needsSegments ? fetchTranscript(memo.transcriptId) : Promise.resolve(null),
      needsAudio ? fetchUpload(memo.uploadId) : Promise.resolve(null),
    ])
      .then(([memoDetail, transcript, upload]) => {
        if (cancelled) return

        const patch: Partial<Memo> = {}

        if (memoDetail) {
          const words = mapSavedWords(memoDetail.words)
          const segments = mapSavedSegments(memoDetail.segments)

          if (words?.length) {
            patch.words = words
            patch.wordCount = memoDetail.wordCount ?? words.length
          }

          if (segments?.length) {
            patch.segments = segments
            patch.segmentCount = memoDetail.segmentCount ?? segments.length
          }

          if (memoDetail.preview) {
            patch.preview = memoDetail.preview
          }

          if (memoDetail.speakers?.length) {
            patch.speakers = memoDetail.speakers
          }

          if (memoDetail.duration != null) {
            patch.duration = memoDetail.duration ?? undefined
          }

          if (memoDetail.language) {
            patch.language = memoDetail.language ?? undefined
          }

          if (memoDetail.audioUrl) {
            patch.audioUrl = memoDetail.audioUrl
          }
        }

        if (transcript) {
          const built = buildMemoFromTranscript(transcript, memo.title, { audioUrl })

          if (!patch.words?.length && built.words.length > 0) {
            Object.assign(patch, applyBuiltTranscript({ ...built, segments: [] }))
          }

          if (!patch.segments?.length && built.segments.length > 0) {
            patch.segments = mapMemoSegments(built.segments)
            patch.segmentCount = built.segmentCount ?? patch.segments.length
          }

          if (!patch.speakers?.length && built.speakers.length > 0) {
            patch.speakers = built.speakers
          }

          if (patch.duration == null && built.duration != null) {
            patch.duration = built.duration
          }

          if (!patch.language && built.language) {
            patch.language = built.language
          }
        }

        if (upload && needsAudio) {
          patch.audioUrl = upload.url || getUploadAudioUrl(memo.uploadId)
        }

        if (patch.words?.length) {
          patch.content = buildContentFromWords(patch.words)
        }

        if (Object.keys(patch).length > 0) {
          updateMemo(memo.id, patch)
        }
      })
      .catch((err) => {
        if (cancelled) return
        const message = err instanceof Error ? err.message : '전사를 불러오지 못했습니다.'
        setError(message)
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [
    memo?.id,
    memo?.transcriptId,
    memo?.uploadId,
    memo?.audioUrl,
    memo?.words?.length,
    memo?.segments?.length,
    memo?.title,
    memo?.preview,
    updateMemo,
  ])

  return { loading, error }
}
