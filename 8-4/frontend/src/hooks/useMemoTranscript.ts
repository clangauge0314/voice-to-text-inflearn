import { useEffect } from 'react'
import { fetchMemo } from '../lib/api'
import { mapMemoResponse, useMemoStore } from '../stores/memoStore'

export function useMemoTranscript(memoId: string) {
  const memo = useMemoStore((state) => state.memos.find((item) => item.id === memoId))
  const upsertMemo = useMemoStore((state) => state.upsertMemo)

  useEffect(() => {
    if (!memoId || !memo) return

    const needsHydration =
      !memo.audioUrl ||
      !Array.isArray(memo.words) ||
      !Array.isArray(memo.segments) ||
      memo.words.length === 0 ||
      memo.segments.length === 0

    if (!needsHydration) return

    let cancelled = false

    fetchMemo(memoId)
      .then((response) => {
        if (cancelled) return
        upsertMemo(mapMemoResponse(response))
      })
      .catch(() => {
        // page-level UI handles errors
      })

    return () => {
      cancelled = true
    }
  }, [memoId, memo, upsertMemo])

  return memo
}
