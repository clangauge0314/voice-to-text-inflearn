import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { useMemoStore } from '../stores/memoStore'

interface UseWordNoteAiOptions {
  currentNote?: string
  isDirty?: boolean
  onGenerateStart?: () => void
  onAiGenerated?: (note: string) => void
}

export function useWordNoteAi(memoId: string, wordIndex: number, options?: UseWordNoteAiOptions) {
  const [isGenerating, setIsGenerating] = useState(false)
  const generateWordAiNote = useMemoStore((state) => state.generateWordAiNote)
  const currentNote = options?.currentNote
  const isDirty = options?.isDirty ?? false
  const onGenerateStart = options?.onGenerateStart
  const onAiGenerated = options?.onAiGenerated

  const handleGenerate = useCallback(async () => {
    if (isGenerating) return

    const trimmed = currentNote?.trim() ?? ''
    if (!isDirty && trimmed) {
      const confirmed = window.confirm(
        '이미 메모가 있습니다. AI 메모를 다시 생성하면 기존 내용을 덮어씁니다. 계속할까요?',
      )
      if (!confirmed) return
    }

    onGenerateStart?.()
    setIsGenerating(true)
    try {
      const note = await generateWordAiNote(memoId, wordIndex)
      onAiGenerated?.(note)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI 메모 작성에 실패했습니다.')
    } finally {
      setIsGenerating(false)
    }
  }, [currentNote, generateWordAiNote, isDirty, isGenerating, memoId, onAiGenerated, onGenerateStart, wordIndex])

  return { isGenerating, handleGenerate }
}
