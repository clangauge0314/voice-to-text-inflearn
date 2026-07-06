import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useMemoStore } from '../stores/memoStore'
import { useDebouncedNoteSave } from './useDebouncedNoteSave'

export function useWordNoteDraft(memoId: string, wordIndex: number, savedNote?: string) {
  const saveWordNote = useMemoStore((state) => state.saveWordNote)
  const normalizedSaved = savedNote?.trim() ?? ''
  const [draft, setDraft] = useState(normalizedSaved)
  const [isDirty, setIsDirty] = useState(false)
  const [pendingAiNote, setPendingAiNote] = useState<string | null>(null)
  const pendingAiNoteRef = useRef<string | null>(null)

  const getLastSaved = useCallback(() => normalizedSaved, [normalizedSaved])

  useEffect(() => {
    pendingAiNoteRef.current = pendingAiNote
  }, [pendingAiNote])

  const handleSave = useCallback(
    async (trimmed: string) => {
      if (pendingAiNoteRef.current) {
        return
      }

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
    flushSave,
    retrySave,
    syncLastSaved,
    resetStatus,
    setDraftRef,
  } = useDebouncedNoteSave({
    getLastSaved,
    onSave: handleSave,
  })

  const pauseAutosave = useCallback(() => {
    resetStatus()
  }, [resetStatus])

  const handleChange = (value: string) => {
    setDraft(value)
    setDraftRef(value)
    setIsDirty(true)
    setPendingAiNote(null)
    scheduleSave(value)
  }

  const handleBlur = () => {
    if (pendingAiNoteRef.current) return
    handleBlurFlush(draft)
  }

  const handleAiGenerated = useCallback(
    (note: string) => {
      const trimmed = note.trim()
      const currentDraft = draft.trim()

      if (currentDraft !== trimmed) {
        setPendingAiNote(trimmed)
        resetStatus()
        toast.info('AI 메모를 제안했습니다. 적용하거나 되돌릴 수 있습니다.')
        return
      }

      setDraft(trimmed)
      setDraftRef(trimmed)
      syncLastSaved(trimmed)
      resetStatus()
      setPendingAiNote(null)
      setIsDirty(false)
      toast.success('AI 메모가 작성되었습니다.')
    },
    [draft, resetStatus, setDraftRef, syncLastSaved],
  )

  const applyPendingAiNote = useCallback(() => {
    if (!pendingAiNote) return

    const note = pendingAiNote
    setPendingAiNote(null)
    setDraft(note)
    setDraftRef(note)
    setIsDirty(true)
    void flushSave(note)
  }, [flushSave, pendingAiNote, setDraftRef])

  const dismissPendingAiNote = useCallback(() => {
    if (!pendingAiNote) return
    setPendingAiNote(null)
    toast.message('AI 제안을 되돌렸습니다.')
  }, [pendingAiNote])

  useEffect(() => {
    setPendingAiNote(null)
  }, [memoId, wordIndex])

  useEffect(() => {
    if (pendingAiNote) return

    if (isDirty) {
      if (normalizedSaved === draft.trim()) {
        setIsDirty(false)
      }
      return
    }

    setDraft(normalizedSaved)
    syncLastSaved(normalizedSaved)
    resetStatus()
  }, [draft, isDirty, normalizedSaved, pendingAiNote, resetStatus, syncLastSaved])

  return {
    draft,
    saveStatus,
    isSaving,
    isDirty,
    pendingAiNote,
    pauseAutosave,
    handleChange,
    handleBlur,
    retrySave,
    handleAiGenerated,
    applyPendingAiNote,
    dismissPendingAiNote,
  }
}
