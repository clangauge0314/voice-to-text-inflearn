import { useCallback, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, FileAudio, Loader2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { uploadAudio } from '../../lib/api'
import { useAuthModalStore } from '../../stores/authModalStore'
import { useAuthStore } from '../../stores/authStore'
import ProcessProgressBar from './ProcessProgressBar'
import StageSteps from './StageSteps'
import type { ProcessStep } from './types'

const ACCEPTED_TYPES = ['audio/', 'video/']
const ACCEPTED_EXTENSIONS = /\.(mp3|wav|ogg|m4a|aac|flac|webm|mp4|mov|mkv)$/i

const isAcceptedFile = (file: File) =>
  ACCEPTED_TYPES.some((type) => file.type.startsWith(type)) ||
  ACCEPTED_EXTENSIONS.test(file.name)

const FileUploadZone = () => {
  const inputRef = useRef<HTMLInputElement>(null)
  const user = useAuthStore((state) => state.user)
  const openLogin = useAuthModalStore((state) => state.openLogin)
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [step, setStep] = useState<ProcessStep>('idle')
  const [overallProgress, setOverallProgress] = useState(0)

  const isProcessing = step === 'uploading'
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
      setStep('uploading')
      setOverallProgress(0)

      try {
        await uploadAudio(file, (fileProgress) => {
          setOverallProgress(fileProgress)
        })

        setStep('complete')
        setOverallProgress(100)
        toast.success('파일 업로드가 완료되었습니다.', {
          description: file.name,
        })
      } catch (err) {
        setFileName(null)
        setStep('idle')
        setOverallProgress(0)
        toast.error(err instanceof Error ? err.message : '업로드에 실패했습니다.')
      } finally {
        resetInput()
      }
    },
    [user, openLogin],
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
      animate={{ scale: isDragging ? 1.01 : 1 }}
      transition={{ duration: 0.15 }}
      className={`mb-8 flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-8 py-14 text-center transition-colors ${
        isProcessing
          ? 'cursor-wait border-black/20 opacity-80'
          : isDragging
            ? 'border-black bg-black/5'
            : 'border-black/20 hover:bg-black/2'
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
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg border border-black/20 text-black"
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

      <p className="text-base font-semibold text-black md:text-lg">
        {isProcessing
          ? '파일 업로드 중…'
          : isDragging
            ? '놓으면 바로 시작합니다'
            : step === 'complete'
              ? '업로드 완료!'
              : '녹음 파일을 여기에 놓으세요'}
      </p>
      <p className="mt-1.5 text-sm text-black/50">
        {showProgress ? '잠시만 기다려 주세요' : '또는 클릭해서 파일 선택'}
      </p>

      {fileName && (
        <span className="mt-4 max-w-full truncate rounded-md border border-black/20 px-3.5 py-1.5 text-sm text-black">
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
