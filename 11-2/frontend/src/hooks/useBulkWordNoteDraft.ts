import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  getBulkDraftFromSelection,
  hasDifferentNotesAmongSelection,
} from '../components/RightSidebar/WordNotePanel/utils'
import type { MemoWord } from '../stores/memoStore'
import { useMemoStore } from '../stores/memoStore'
import { useDebouncedNoteSave } from './useDebouncedNoteSave'

export function useBulkWordNoteDraft(
  memoId: string,
  selectedIndices: number[],
  words: MemoWord[],
) {
  const saveWordNotesBulk = useMemoStore((state) => state.saveWordNotesBulk)
  const selectionCount = selectedIndices.length
  const isActive = selectionCount >= 2

  const selectionKey = selectedIndices.join(',')
  const initialDraft = useMemo(
    () => (isActive ? getBulkDraftFromSelection(words, selectedIndices) : ''),
    [words, selectedIndices, isActive],
  )

  const hasMergedNotes = useMemo(
    () => (isActive ? hasDifferentNotesAmongSelection(words, selectedIndices) : false),
    [words, selectedIndices, isActive],
  )

  const [draft, setDraft] = useState(initialDraft)
  const [isDirty, setIsDirty] = useState(false)

  const getLastSaved = useCallback(() => initialDraft, [initialDraft])

  const handleSave = useCallback(
    async (trimmed: string) => {
      await saveWordNotesBulk(memoId, selectedIndices, trimmed)
      setIsDirty(false)
    },
    [memoId, saveWordNotesBulk, selectedIndices],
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
    enabled: isActive,
    getLastSaved,
    onSave: handleSave,
  })

  useEffect(() => {
    setDraft(initialDraft)
    setIsDirty(false)
    syncLastSaved(initialDraft)
    resetStatus()
  }, [initialDraft, resetStatus, selectionKey, syncLastSaved])

  const handleChange = (value: string) => {
    if (!isActive) return
    setDraft(value)
    setDraftRef(value)
    setIsDirty(true)
    scheduleSave(value)
  }

  const handleBlur = () => {
    handleBlurFlush(draft)
  }

  const handleSaveClick = () => {
    handleBlurFlush(draft)
  }

  return {
    draft,
    saveStatus,
    isSaving,
    isDirty,
    selectionCount,
    hasMergedNotes,
    handleChange,
    handleBlur,
    handleSave: handleSaveClick,
    retrySave,
  }
}
