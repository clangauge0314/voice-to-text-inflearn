import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { MemoWord } from '../stores/memoStore'
import { useMemoStore } from '../stores/memoStore'
import {
  allSelectedHaveNote,
  getBulkDraftFromSelection,
  hasDifferentNotesAmongSelection,
} from '../components/RightSidebar/WordNotePanel/utils'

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
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    setDraft(initialDraft)
  }, [selectionKey, initialDraft])

  const handleChange = (value: string) => {
    if (!isActive) return
    setDraft(value)
  }

  const save = async () => {
    if (!isActive) return

    const trimmed = draft.trim()
    if (allSelectedHaveNote(words, selectedIndices, trimmed)) {
      return
    }

    setIsSaving(true)
    try {
      await saveWordNotesBulk(memoId, selectedIndices, trimmed)
    } catch {
      toast.error('단어 메모 저장에 실패했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleBlur = () => {
    void save()
  }

  const handleSave = () => {
    void save()
  }

  return {
    draft,
    isSaving,
    selectionCount,
    hasMergedNotes,
    handleChange,
    handleBlur,
    handleSave,
  }
}
