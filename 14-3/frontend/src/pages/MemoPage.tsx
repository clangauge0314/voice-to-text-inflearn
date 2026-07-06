import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Loader2, Pencil, Trash2 } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { resolveMemoAudioUrl } from '../lib/api'
import { useAuthModalStore } from '../stores/authModalStore'
import { useAuthStore } from '../stores/authStore'
import { useMemoPlaybackStore } from '../stores/memoPlaybackStore'
import { useMemoStore } from '../stores/memoStore'
import { useWordSelectionStore } from '../stores/wordSelectionStore'
import { useMemoTranscript } from '../hooks/useMemoTranscript'
import { formatCount, formatDuration } from '../utils/memoFormat'
import MemoPageShell from '../components/Memo/MemoPageShell'
import MemoTranscriptEditor from '../components/MemoTranscriptEditor/MemoTranscriptEditor'
import MemoWaveformPlayer from '../components/MemoWaveformPlayer/MemoWaveformPlayer'

const MemoPage = () => {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const openLogin = useAuthModalStore((state) => state.openLogin)
  const loading = useMemoStore((state) => state.loading)
  const ensureMemoLoaded = useMemoStore((state) => state.ensureMemoLoaded)
  const renameMemo = useMemoStore((state) => state.renameMemo)
  const deleteMemo = useMemoStore((state) => state.deleteMemo)
  const saveMemoContent = useMemoStore((state) => state.saveMemoContent)
  const selectMemo = useMemoStore((state) => state.selectMemo)
  const clearSelection = useMemoStore((state) => state.clearSelection)
  const resetPlayback = useMemoPlaybackStore((state) => state.resetPlayback)
  const setPlaybackTime = useMemoPlaybackStore((state) => state.setCurrentTime)
  const clearWordSelection = useWordSelectionStore((state) => state.clearSelection)
  const memo = useMemoStore((state) => state.memos.find((item) => item.id === id))
  const { loading: transcriptLoading, error: transcriptError } = useMemoTranscript(memo)
  const seekRef = useRef<((time: number) => void) | null>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [isLoadingMemo, setIsLoadingMemo] = useState(true)
  const [isNotFound, setIsNotFound] = useState(false)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [titleInput, setTitleInput] = useState('')
  const [isSavingTitle, setIsSavingTitle] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleTimeUpdate = useCallback(
    (time: number) => {
      setCurrentTime(time)
      setPlaybackTime(time)
    },
    [setPlaybackTime],
  )

  const seekTo = useCallback((seconds?: number) => {
    if (seconds == null || !seekRef.current) return
    seekRef.current(seconds)
  }, [])

  useEffect(() => {
    if (!user) {
      toast.error('로그인이 필요합니다.')
      openLogin()
    }
  }, [user, openLogin])

  useEffect(() => {
    if (!id || !user) return

    let cancelled = false
    setIsLoadingMemo(true)
    setIsNotFound(false)

    ensureMemoLoaded(id)
      .then((loaded) => {
        if (cancelled) return
        selectMemo(loaded.id)
        setTitleInput(loaded.title)
      })
      .catch(() => {
        if (cancelled) return
        setIsNotFound(true)
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingMemo(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [id, user, ensureMemoLoaded, selectMemo])

  useEffect(() => {
    return () => {
      clearSelection()
      resetPlayback()
    }
  }, [clearSelection, resetPlayback])

  useEffect(() => {
    setCurrentTime(0)
    resetPlayback()

    return () => {
      clearWordSelection()
      resetPlayback()
    }
  }, [id, clearWordSelection, resetPlayback])

  if (!user) {
    return <Navigate to="/" replace />
  }

  const handleSaveTitle = async () => {
    const nextTitle = titleInput.trim()
    if (!nextTitle) {
      toast.error('제목을 입력해주세요.')
      return
    }

    setIsSavingTitle(true)
    try {
      await renameMemo(id, nextTitle)
      toast.success('제목이 저장되었습니다.')
      setIsEditingTitle(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : '제목 저장에 실패했습니다.'
      toast.error(message)
    } finally {
      setIsSavingTitle(false)
    }
  }

  const handleDeleteMemo = async () => {
    if (!confirm('메모를 삭제할까요?')) return

    setIsDeleting(true)
    try {
      await deleteMemo(id)
      toast.success('메모가 삭제되었습니다.')
      navigate('/')
    } catch (err) {
      const message = err instanceof Error ? err.message : '메모 삭제에 실패했습니다.'
      toast.error(message)
      setIsDeleting(false)
    }
  }

  if (loading || isLoadingMemo) {
    return (
      <MemoPageShell>
        <div className="flex h-full items-center justify-center text-sm text-black/60 dark:text-white/60">
          <Loader2 size={18} className="mr-2 animate-spin" />
          메모를 불러오는 중…
        </div>
      </MemoPageShell>
    )
  }

  if (isNotFound || !memo) {
    return (
      <MemoPageShell>
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
          <p className="text-base font-medium text-black dark:text-white">메모를 찾을 수 없습니다.</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-md border border-black/20 px-3 py-1.5 text-sm text-black hover:bg-black/5 dark:border-white/20 dark:text-white dark:hover:bg-white/5"
          >
            홈으로 이동
          </button>
        </div>
      </MemoPageShell>
    )
  }

  const audioUrl = resolveMemoAudioUrl(memo)
  const hasTranscript = (memo.words?.length ?? 0) > 0 || (memo.segments?.length ?? 0) > 0

  return (
    <MemoPageShell>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex h-full min-h-0 flex-col overflow-hidden bg-white text-left text-black dark:bg-black dark:text-white"
      >
        <div className="shrink-0 px-4 pt-8 pb-4 sm:px-6 md:px-16 md:pt-14 lg:px-20 lg:pt-16">
          <header className="mb-3">
            <p className="mb-2 text-xs text-black/50 dark:text-white/50">{memo.updatedAt}</p>
            {isEditingTitle ? (
              <div className="flex items-center gap-2">
                <input
                  value={titleInput}
                  onChange={(event) => setTitleInput(event.target.value)}
                  className="min-w-0 flex-1 rounded-md border border-black/20 px-3 py-2 text-xl font-bold dark:border-white/20 dark:bg-black dark:text-white"
                  aria-label="메모 제목 입력"
                  disabled={isSavingTitle}
                />
                <button
                  type="button"
                  onClick={handleSaveTitle}
                  disabled={isSavingTitle}
                  aria-label="제목 저장"
                  className="rounded-md border border-black/20 px-3 py-2 text-sm hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:text-white dark:hover:bg-white/5"
                >
                  {isSavingTitle ? <Loader2 size={14} className="animate-spin" /> : '저장'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTitleInput(memo.title)
                    setIsEditingTitle(false)
                  }}
                  aria-label="제목 편집 취소"
                  className="rounded-md border border-black/20 px-3 py-2 text-sm hover:bg-black/5 dark:border-white/20 dark:text-white dark:hover:bg-white/5"
                >
                  취소
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="truncate text-2xl font-bold text-black dark:text-white">{memo.title}</h1>
                <button
                  type="button"
                  onClick={() => {
                    setTitleInput(memo.title)
                    setIsEditingTitle(true)
                  }}
                  aria-label="메모 제목 수정"
                  className="rounded-md border border-black/20 p-1.5 text-black/70 hover:bg-black/5 dark:border-white/20 dark:text-white/70 dark:hover:bg-white/5"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleDeleteMemo}
                  aria-label="메모 삭제"
                  disabled={isDeleting}
                  className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                  {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                </button>
              </div>
            )}
            <p className="mt-2 text-sm text-black/60 dark:text-white/60">{memo.preview || '미리보기가 없습니다.'}</p>
          </header>

          <div className="mb-6 flex flex-wrap gap-2">
            {memo.duration !== undefined && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60 dark:border-white/15 dark:text-white/60">
                {formatDuration(memo.duration)}
              </span>
            )}
            {memo.language && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60 dark:border-white/15 dark:text-white/60">
                {memo.language.toUpperCase()}
              </span>
            )}
            {memo.segmentCount !== undefined && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60 dark:border-white/15 dark:text-white/60">
                {formatCount(memo.segmentCount, '개 구간')}
              </span>
            )}
            {memo.wordCount !== undefined && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60 dark:border-white/15 dark:text-white/60">
                {formatCount(memo.wordCount, '개 단어')}
              </span>
            )}
            {memo.speakers && memo.speakers.length > 0 && (
              <span className="rounded-md border border-black/15 px-2 py-0.5 text-xs text-black/60 dark:border-white/15 dark:text-white/60">
                화자 {memo.speakers.length}명
              </span>
            )}
          </div>

          <div className="w-full min-w-0 rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-black">
            <MemoWaveformPlayer
              src={audioUrl}
              title={memo.title}
              seekRef={seekRef}
              onTimeUpdate={handleTimeUpdate}
            />
          </div>
        </div>

        <div className="scrollbar-modern min-h-0 flex-1 overflow-y-auto px-4 pb-8 sm:px-6 md:px-16 md:pb-14 lg:px-20 lg:pb-16">
          {transcriptLoading ? (
            <div className="flex items-center gap-2 text-sm text-black/60 dark:text-white/60">
              <Loader2 size={14} className="animate-spin" />
              전사 데이터를 불러오는 중…
            </div>
          ) : transcriptError ? (
            <p className="text-sm text-red-600">{transcriptError}</p>
          ) : hasTranscript ? (
            <MemoTranscriptEditor
              memoId={memo.id}
              segments={memo.segments}
              words={memo.words}
              speakers={memo.speakers ?? []}
              currentTime={currentTime}
              canSeek={!!audioUrl}
              onSeek={seekTo}
              onSaveContent={async ({ words, segments }) => {
                try {
                  await saveMemoContent(memo.id, {
                    words,
                    segments: segments.length > 0 ? segments : memo.segments ?? [],
                  })
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : '전사 저장에 실패했습니다.')
                  throw err
                }
              }}
            />
          ) : memo.content ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-black/80 dark:text-white/80">{memo.content}</p>
          ) : (
            <p className="rounded-md border border-dashed border-black/15 px-4 py-8 text-center text-sm text-black/50 dark:border-white/15 dark:text-white/50">
              표시할 전사 단어가 없습니다.
            </p>
          )}
        </div>
      </motion.div>
    </MemoPageShell>
  )
}

export default MemoPage
