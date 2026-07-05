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

  useEffect(() => {
    if (!isDirty) {
      setDraft(normalizedSaved)
      syncLastSaved(normalizedSaved)
      resetStatus()
    }
  }, [isDirty, normalizedSaved, resetStatus, syncLastSaved])

  const handleChange = (value: string) => {
    setDraft(value)
    setDraftRef(value)
    setIsDirty(true)
    scheduleSave(value)
  }

  const handleBlur = () => {
    handleBlurFlush(draft)
  }

  return {
    draft,
    saveStatus,
    isSaving,
    isDirty,
    handleChange,
    handleBlur,
    retrySave,
  }
}
