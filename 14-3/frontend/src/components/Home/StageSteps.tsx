import { Check, Loader2 } from 'lucide-react'
import type { ProcessStep } from './types'

interface StageStepsProps {
  step: ProcessStep
}

const STAGES = [
  { key: 'select', label: '파일 선택' },
  { key: 'send', label: '백엔드 전송' },
  { key: 'cloudinary', label: 'Cloudinary 업로드' },
  { key: 'transcribe', label: 'WhisperX 전사' },
  { key: 'memo', label: '메모 저장' },
  { key: 'done', label: '완료' },
] as const

const getStageIndex = (step: ProcessStep) => {
  if (step === 'sending') return 1
  if (step === 'cloudinary') return 2
  if (step === 'transcribing') return 3
  if (step === 'creating-memo') return 4
  if (step === 'complete') return 6
  return -1
}

const getStageStatus = (index: number, step: ProcessStep) => {
  if (step === 'complete') return 'done'

  const stageIndex = getStageIndex(step)
  if (stageIndex === -1) return 'pending'
  if (index < stageIndex) return 'done'
  if (index === stageIndex) return 'active'
  return 'pending'
}

const StageSteps = ({ step }: StageStepsProps) => {
  return (
    <div className="max-w-sm text-left text-sm">
      <ul className="space-y-3">
        {STAGES.map((stage, index) => {
          const status = getStageStatus(index, step)

          return (
            <li key={stage.key} className="flex items-center gap-3 text-black dark:text-white">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                {status === 'done' && <Check size={16} className="text-black dark:text-white" />}
                {status === 'active' && <Loader2 size={16} className="animate-spin text-black dark:text-white" />}
                {status === 'pending' && (
                  <span className="h-4 w-4 rounded-full border border-black/20 dark:border-white/20" />
                )}
              </span>
              <span className={status === 'pending' ? 'text-black/45 dark:text-white/45' : 'text-black dark:text-white'}>
                {stage.label}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default StageSteps
