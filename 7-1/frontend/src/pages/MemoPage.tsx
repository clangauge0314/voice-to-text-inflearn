import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Navigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { getMemoById } from '../stores/dummyMemos'
import { useAuthModalStore } from '../stores/authModalStore'
import { useAuthStore } from '../stores/authStore'
import { useMemoStore } from '../stores/memoStore'
import { formatCount, formatDuration } from '../utils/memoFormat'
import MemoBasicAudio from '../components/Memo/MemoBasicAudio'
import MemoPageShell from '../components/Memo/MemoPageShell'
import MemoTranscriptPlaceholder from '../components/Memo/MemoTranscriptPlaceholder'

const MemoPage = () => {
  const { id = '' } = useParams()
  const user = useAuthStore((state) => state.user)
  const openLogin = useAuthModalStore((state) => state.openLogin)
  const memos = useMemoStore((state) => state.memos)
  const selectMemo = useMemoStore((state) => state.selectMemo)
  const memo = getMemoById(id, memos)

  useEffect(() => {
    if (!user) {
      toast.error('로그인이 필요합니다.')
      openLogin()
    }
  }, [user, openLogin])

  useEffect(() => {
    if (id && user) {
      selectMemo(id)
    }
  }, [id, selectMemo, user])

  if (!user) {
    return <Navigate to="/" replace />
  }

  if (!memo) {
    return <Navigate to="/" replace />
  }

  return (
    <MemoPageShell>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex h-full min-h-0 flex-col overflow-hidden bg-white text-left text-black"
      >
        <div className="shrink-0 px-10 pt-12 pb-4 md:px-16 md:pt-14 lg:px-20 lg:pt-16">
          <header className="mb-3">
            <p className="mb-2 text-xs text-black/50">{memo.updatedAt}</p>
            <h1 className="truncate text-2xl font-bold text-black">{memo.title}</h1>
          </header>

          <div className="mb-6 flex flex-wrap gap-2">
            {memo.duration !== undefined && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60">
                {formatDuration(memo.duration)}
              </span>
            )}
            {memo.language && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60">
                {memo.language.toUpperCase()}
              </span>
            )}
            {memo.segmentCount !== undefined && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60">
                {formatCount(memo.segmentCount, '개 구간')}
              </span>
            )}
            {memo.wordCount !== undefined && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60">
                {formatCount(memo.wordCount, '개 단어')}
              </span>
            )}
            {memo.speakers && memo.speakers.length > 0 && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60">
                화자 {memo.speakers.length}명
              </span>
            )}
          </div>

          <MemoBasicAudio src={memo.audioUrl} title={memo.title} />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-10 pb-12 md:px-16 md:pb-14 lg:px-20 lg:pb-16">
          <MemoTranscriptPlaceholder />
        </div>
      </motion.div>
    </MemoPageShell>
  )
}

export default MemoPage
