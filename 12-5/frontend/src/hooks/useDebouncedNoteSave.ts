import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

export type NoteSaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error'

export const NOTE_SAVE_DELAY_MS = 600
export const SAVED_STATUS_VISIBLE_MS = 2000

interface UseDebouncedNoteSaveOptions {
  enabled?: boolean
  getLastSaved: () => string
  onSave: (value: string) => Promise<void>
}

export function useDebouncedNoteSave({
  enabled = true,
  getLastSaved,
  onSave,
}: UseDebouncedNoteSaveOptions) {
  const saveTimerRef = useRef<number | null>(null)
  const savedStatusTimerRef = useRef<number | null>(null)
  const lastSavedRef = useRef(getLastSaved())
  const draftRef = useRef('')
  const [saveStatus, setSaveStatus] = useState<NoteSaveStatus>('idle')

  const clearSaveTimer = useCallback(() => {
    if (saveTimerRef.current != null) {
      window.clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
  }, [])

  const clearSavedStatusTimer = useCallback(() => {
    if (savedStatusTimerRef.current != null) {
      window.clearTimeout(savedStatusTimerRef.current)
      savedStatusTimerRef.current = null
    }
  }, [])

  const syncLastSaved = useCallback((value: string) => {
    lastSavedRef.current = value
  }, [])

  const resetStatus = useCallback(() => {
    clearSaveTimer()
    clearSavedStatusTimer()
    setSaveStatus('idle')
  }, [clearSaveTimer, clearSavedStatusTimer])

  const flushSave = useCallback(
    async (value: string) => {
      if (!enabled) return

      clearSaveTimer()
      const trimmed = value.trim()
      if (trimmed === lastSavedRef.current.trim()) {
        setSaveStatus('idle')
        return
      }

      setSaveStatus('saving')
      try {
        await onSave(trimmed)
        lastSavedRef.current = trimmed
        setSaveStatus('saved')
        clearSavedStatusTimer()
        savedStatusTimerRef.current = window.setTimeout(() => {
          setSaveStatus('idle')
        }, SAVED_STATUS_VISIBLE_MS)
      } catch {
        setSaveStatus('error')
        toast.error('단어 메모 저장에 실패했습니다.')
      }
    },
    [clearSaveTimer, clearSavedStatusTimer, enabled, onSave],
  )

  const scheduleSave = useCallback(
    (value: string) => {
      if (!enabled) return

      draftRef.current = value
      const trimmed = value.trim()
      if (trimmed === lastSavedRef.current.trim()) {
        clearSaveTimer()
        setSaveStatus('idle')
        return
      }

      setSaveStatus('pending')
      clearSaveTimer()
      saveTimerRef.current = window.setTimeout(() => {
        void flushSave(value)
      }, NOTE_SAVE_DELAY_MS)
    },
    [clearSaveTimer, enabled, flushSave],
  )

  const handleBlurFlush = useCallback(
    (value: string) => {
      if (!enabled) return
      draftRef.current = value
      clearSaveTimer()
      void flushSave(value)
    },
    [clearSaveTimer, enabled, flushSave],
  )

  const retrySave = useCallback(() => {
    void flushSave(draftRef.current)
  }, [flushSave])

  useEffect(() => {
    lastSavedRef.current = getLastSaved()
  }, [getLastSaved])

  useEffect(
    () => () => {
      clearSaveTimer()
      clearSavedStatusTimer()
    },
    [clearSaveTimer, clearSavedStatusTimer],
  )

  return {
    saveStatus,
    isSaving: saveStatus === 'saving',
    scheduleSave,
    handleBlurFlush,
    flushSave,
    retrySave,
    syncLastSaved,
    resetStatus,
    setDraftRef: (value: string) => {
      draftRef.current = value
    },
  }
}
