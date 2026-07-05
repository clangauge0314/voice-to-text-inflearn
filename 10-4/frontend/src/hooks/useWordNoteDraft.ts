import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useMemoStore } from '../stores/memoStore'

export function useWordNoteDraft(memoId: string, wordIndex: number, savedNote?: string) {
  const saveWordNote = useMemoStore((state) => state.saveWordNote)
  const [draft, setDraft] = useState(savedNote ?? '')
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!isDirty) {
      setDraft(savedNote ?? '')
    }
  }, [savedNote, isDirty])

  const handleChange = (value: string) => {
    setDraft(value)
    setIsDirty(true)
  }

  const handleBlur = async () => {
    const trimmed = draft.trim()
    const normalizedSaved = savedNote?.trim() ?? ''

    if (trimmed === normalizedSaved) {
      setIsDirty(false)
      return
    }

    setIsSaving(true)
    try {
      await saveWordNote(memoId, wordIndex, trimmed)
      setIsDirty(false)
    } catch {
      toast.error('단어 메모 저장에 실패했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  return { draft, isSaving, handleChange, handleBlur }
}
