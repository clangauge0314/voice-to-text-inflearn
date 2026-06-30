import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { FileAudio, Upload } from 'lucide-react'
import ProcessProgressBar from './ProcessProgressBar'
import StageSteps from './StageSteps'
import type { ProcessStep } from './types'

const FileUploadZone = () => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [step] = useState<ProcessStep>('idle')
  const [overallProgress] = useState(0)

  const showProgress = step !== 'idle'

  const handleFile = (file: File | undefined) => {
    if (!file) return
    setFileName(file.name)
  }

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0])
    event.target.value = ''
  }

  const handleDragOver = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsDragging(true)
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
    inputRef.current?.click()
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      animate={{ scale: isDragging ? 1.01 : 1 }}
      transition={{ duration: 0.15 }}
      className={`mb-8 flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-8 py-14 text-center transition-colors ${
        isDragging
          ? 'border-black bg-black/5'
          : 'border-black/20 hover:bg-black/2'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,video/*"
        onChange={handleInputChange}
        className="hidden"
      />

      <motion.div
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg border border-black/20 text-black"
        animate={{ y: isDragging ? -4 : 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      >
        {isDragging ? (
          <Upload size={28} strokeWidth={1.5} />
        ) : (
          <FileAudio size={28} strokeWidth={1.5} />
        )}
      </motion.div>

      <p className="text-base font-semibold text-black md:text-lg">
        {isDragging ? '놓으면 바로 시작합니다' : '녹음 파일을 여기에 놓으세요'}
      </p>
      <p className="mt-1.5 text-sm text-black/50">또는 클릭해서 파일 선택</p>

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
