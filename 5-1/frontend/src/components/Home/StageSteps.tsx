import { Check, Loader2 } from 'lucide-react'
import type { ProcessStep } from './types'

interface StageStepsProps {
  step: ProcessStep
}

const STAGES = [
  { key: 'upload', label: '파일 업로드' },
  { key: 'transcribe', label: '텍스트 변환' },
  { key: 'memo', label: '메모 저장' },
] as const

const getStageStatus = (stageKey: (typeof STAGES)[number]['key'], step: ProcessStep) => {
  if (stageKey === 'upload') {
    if (step === 'uploading') return 'active'
    if (step === 'transcribing' || step === 'creating-memo' || step === 'complete') return 'done'
    return 'pending'
  }

  if (stageKey === 'transcribe') {
    if (step === 'transcribing') return 'active'
    if (step === 'creating-memo' || step === 'complete') return 'done'
    return 'pending'
  }

  if (step === 'creating-memo') return 'active'
  if (step === 'complete') return 'done'
  return 'pending'
}

const StageSteps = ({ step }: StageStepsProps) => {
  return (
    <div className="max-w-sm text-left text-sm">
      <ul className="space-y-3">
        {STAGES.map((stage) => {
          const status = getStageStatus(stage.key, step)

          return (
            <li key={stage.key} className="flex items-center gap-3 text-black">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                {status === 'done' && <Check size={16} className="text-black" />}
                {status === 'active' && <Loader2 size={16} className="animate-spin text-black" />}
                {status === 'pending' && (
                  <span className="h-4 w-4 rounded-full border border-black/20" />
                )}
              </span>
              <span className={status === 'pending' ? 'text-black/45' : 'text-black'}>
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
