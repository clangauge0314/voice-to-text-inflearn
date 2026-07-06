import { useCallback, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, FileAudio, Loader2, Upload } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { startTranscription, uploadAudio } from '../../lib/api'
import { useAuthModalStore } from '../../stores/authModalStore'
import { useAuthStore } from '../../stores/authStore'
import { useMemoStore } from '../../stores/memoStore'
import { useUsageStore } from '../../stores/usageStore'
import ProcessProgressBar from './ProcessProgressBar'
import StageSteps from './StageSteps'
import { PROGRESS, type ProcessStep } from './types'

const ACCEPTED_TYPES = ['audio/', 'video/']
const ACCEPTED_EXTENSIONS = /\.(mp3|wav|ogg|m4a|aac|flac|webm|mp4|mov|mkv)$/i

const isAcceptedFile = (file: File) =>
  ACCEPTED_TYPES.some((type) => file.type.startsWith(type)) ||
  ACCEPTED_EXTENSIONS.test(file.name)

const getStepLabel = (step: ProcessStep, isDragging: boolean) => {
  if (isDragging && step === 'idle') return '놓으면 바로 시작합니다'

  switch (step) {
    case 'sending':
      return '서버로 파일 전송 중…'
    case 'cloudinary':
      return 'Cloudinary에 업로드 중…'
    case 'transcribing':
      return '음성을 텍스트로 변환 중…'
    case 'creating-memo':
      return '메모 저장 중…'
    case 'complete':
      return '완료! 메모가 준비됐어요'
    default:
      return '녹음 파일을 여기에 놓으세요'
  }
}

const FileUploadZone = () => {
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const openLogin = useAuthModalStore((state) => state.openLogin)
  const setUsage = useUsageStore((state) => state.setUsage)
  const loadMemos = useMemoStore((state) => state.loadMemos)
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [step, setStep] = useState<ProcessStep>('idle')
  const [overallProgress, setOverallProgress] = useState(0)

  const isProcessing = step !== 'idle' && step !== 'complete'
  const showProgress = step !== 'idle'

  const resetInput = () => {
    if (inputRef.current) inputRef.current.value = ''
  }

  const startUpload = useCallback(
    async (file: File) => {
      if (!user) {
        toast.error('로그인이 필요합니다.')
        openLogin()
        resetInput()
        return
      }

      setFileName(file.name)
      setStep('sending')
      setOverallProgress(0)

      let succeeded = false

      try {
        const upload = await uploadAudio(file, {
          onSendProgress: (percent) => {
            setStep('sending')
            setOverallProgress(Math.round((percent / 100) * PROGRESS.SEND_MAX))
          },
          onWaitingResponse: () => {
            setStep('cloudinary')
            setOverallProgress(PROGRESS.SEND_MAX)
          },
        })

        setOverallProgress(PROGRESS.CLOUDINARY_MAX)

        setStep('transcribing')
        setOverallProgress(PROGRESS.TRANSCRIBE)

        const transcript = await startTranscription(upload.id)

        if (transcript.status !== 'completed') {
          toast.error(transcript.error ?? '전사에 실패했습니다.', {
            description: '파일은 Cloudinary에 업로드되었습니다.',
          })
          return
        }

        if (transcript.usage) {
          setUsage(transcript.usage)
        }

        setStep('creating-memo')
        setOverallProgress(PROGRESS.MEMO)

        await loadMemos()

        const memos = useMemoStore.getState().memos
        const targetMemoId =
          transcript.memoId ?? memos.find((memo) => memo.uploadId === upload.id)?.id

        if (!targetMemoId) {
          toast.error('메모를 찾을 수 없습니다. 잠시 후 다시 시도해주세요.')
          return
        }

        setStep('complete')
        setOverallProgress(PROGRESS.COMPLETE)
        toast.success('메모가 생성되었습니다. 메모 페이지로 이동합니다.')
        navigate(`/memo/${targetMemoId}`)
        succeeded = true
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '처리에 실패했습니다.')
      } finally {
        if (!succeeded) {
          setFileName(null)
          setStep('idle')
          setOverallProgress(0)
          resetInput()
        }
      }
    },
    [user, openLogin, setUsage, loadMemos, navigate],
  )

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (!file || isProcessing) return

      if (!isAcceptedFile(file)) {
        toast.error('오디오 또는 비디오 파일만 업로드할 수 있습니다.')
        resetInput()
        return
      }

      startUpload(file)
    },
    [isProcessing, startUpload],
  )

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0])
  }

  const handleDragOver = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    if (!isProcessing) setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsDragging(false)
    handleFile(event.dataTransfer.files?.[0])
  }

  const handleClick = () => {
    if (isProcessing) return
    inputRef.current?.click()
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      disabled={isProcessing}
      aria-label="오디오 또는 비디오 파일 업로드"
      animate={{ scale: isDragging ? 1.01 : 1 }}
      transition={{ duration: 0.15 }}
      className={`mb-8 flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-8 py-14 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25 dark:focus-visible:ring-white/25 ${
        isProcessing
          ? 'cursor-wait border-black/20 opacity-50 dark:border-white/20'
          : isDragging
            ? 'border-black bg-black/5 dark:border-white dark:bg-white/5'
            : 'border-black/20 hover:bg-black/2 dark:border-white/20 dark:hover:bg-white/5'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,video/*"
        onChange={handleInputChange}
        disabled={isProcessing}
        className="hidden"
      />

      <motion.div
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg border border-black/20 text-black dark:border-white/20 dark:text-white"
        animate={{ y: isDragging && !isProcessing ? -4 : 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      >
        {isProcessing ? (
          <Loader2 size={28} strokeWidth={1.5} className="animate-spin" />
        ) : isDragging ? (
          <Upload size={28} strokeWidth={1.5} />
        ) : step === 'complete' ? (
          <Check size={28} strokeWidth={1.5} />
        ) : (
          <FileAudio size={28} strokeWidth={1.5} />
        )}
      </motion.div>

      <p className="text-base font-semibold text-black dark:text-white md:text-lg">
        {getStepLabel(step, isDragging)}
      </p>
      <p className="mt-1.5 text-sm text-black/50 dark:text-white/50">
        {showProgress ? '잠시만 기다려 주세요' : '또는 클릭해서 파일 선택'}
      </p>

      {fileName && (
        <span className="mt-4 max-w-full truncate rounded-md border border-black/20 px-3.5 py-1.5 text-sm text-black dark:border-white/20 dark:text-white">
          {fileName}
        </span>
      )}

      {showProgress && (
        <div className="mt-6 w-full max-w-md space-y-4">
          <StageSteps step={step} />
          <ProcessProgressBar progress={overallProgress} />
        </div>
      )}
    </motion.button>
  )
}

export default FileUploadZone
