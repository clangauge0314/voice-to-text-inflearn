import { useCallback, useEffect, useState } from 'react'
import { useMemoStore } from '../stores/memoStore'
import { useDebouncedNoteSave } from './useDebouncedNoteSave'

export function useWordNoteDraft(memoId: string, wordIndex: number, savedNote?: string) {
  const saveWordNote = useMemoStore((state) => state.saveWordNote)
  const normalizedSaved = savedNote?.trim() ?? ''
  const [draft, setDraft] = useState(normalizedSaved)
  const [isDirty, setIsDirty] = useState(false)

  const getLastSaved = useCallback(() => normalizedSaved, [normalizedSaved])

  const handleSave = useCallback(
    async (trimmed: string) => {
      await saveWordNote(memoId, wordIndex, trimmed)
      setIsDirty(false)
    },
    [memoId, saveWordNote, wordIndex],
  )

  const {
    saveStatus,
    isSaving,
    scheduleSave,
    handleBlurFlush,
    retrySave,
    syncLastSaved,
    resetStatus,
    setDraftRef,
  } = useDebouncedNoteSave({
    getLastSaved,
    onSave: handleSave,
  })

  const handleChange = (value: string) => {
    setDraft(value)
    setDraftRef(value)
    setIsDirty(true)
    scheduleSave(value)
  }

  const handleBlur = () => {
    handleBlurFlush(draft)
  }

  const applyAiGeneratedNote = useCallback(
    (note: string) => {
      const trimmed = note.trim()
      setDraft(trimmed)
      setDraftRef(trimmed)
      syncLastSaved(trimmed)
      resetStatus()
      // 서버 word.note가 갱신될 때까지 effect가 draft를 지우지 않도록 보호
      setIsDirty(true)
    },
    [resetStatus, setDraftRef, syncLastSaved],
  )

  useEffect(() => {
    if (isDirty) {
      if (normalizedSaved === draft.trim()) {
        setIsDirty(false)
      }
      return
    }

    setDraft(normalizedSaved)
    syncLastSaved(normalizedSaved)
    resetStatus()
  }, [draft, isDirty, normalizedSaved, resetStatus, syncLastSaved])

  return {
    draft,
    saveStatus,
    isSaving,
    isDirty,
    handleChange,
    handleBlur,
    retrySave,
    applyAiGeneratedNote,
  }
}
