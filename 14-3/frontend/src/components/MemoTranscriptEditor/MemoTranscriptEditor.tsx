import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { toast } from 'sonner'
import type { MemoSegment, MemoWord } from '../../stores/memoStore'
import { useWordSelectionStore } from '../../stores/wordSelectionStore'
import {
  applyWordMergeWithSegments,
  applyWordSplitWithSegments,
  canMergeSelectedIndices,
  canMergeSelectedSegmentIndices,
  canSplitSelectedIndices,
  findActiveSegmentIndex,
  findActiveWordIndex,
  formatSpeakerLabel,
  formatTimestamp,
  getMergePreview,
  getSpeakerColor,
  getSplitPreview,
  groupWordsBySegments,
  mergeSelectedSegments,
  reindexMemoWords,
  splitWordAtIndex,
  syncSegmentTextsFromWords,
} from '../../utils/transcriptToMemo'
import { shouldSelectOnClick, shouldSelectOnPointerDown } from './selection'
import type { ContextMenuState, TranscriptSnapshot } from './types'
import WordActionBar from './WordActionBar'
import WordChip from './WordChip'
import WordContextMenu from './WordContextMenu'

interface MemoTranscriptEditorProps {
  memoId?: string
  segments?: MemoSegment[]
  words?: MemoWord[]
  speakers: string[]
  currentTime: number
  canSeek: boolean
  onSeek: (time?: number) => void
  onSaveContent?: (content: TranscriptSnapshot) => Promise<void>
}

const MAX_UNDO_STACK = 50

function sortIndices(indices: number[]): number[] {
  return [...indices].sort((a, b) => a - b)
}

function buildRangeIndices(start: number, end: number): number[] {
  const from = Math.min(start, end)
  const to = Math.max(start, end)
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}

const MemoTranscriptEditor = ({
  memoId,
  segments = [],
  words = [],
  speakers,
  currentTime,
  canSeek,
  onSeek,
  onSaveContent,
}: MemoTranscriptEditorProps) => {
  const activeSegmentRef = useRef<HTMLElement | null>(null)
  const dragAnchorRef = useRef<number | null>(null)
  const dragSelectEnabledRef = useRef(false)
  const didDragRef = useRef(false)
  const segmentDragAnchorRef = useRef<number | null>(null)
  const segmentDragSelectEnabledRef = useRef(false)
  const undoStackRef = useRef<TranscriptSnapshot[]>([])

  const [selectedIndices, setSelectedIndices] = useState<number[]>([])
  const [selectedSegmentIndices, setSelectedSegmentIndices] = useState<number[]>([])
  const [optimisticWords, setOptimisticWords] = useState<MemoWord[] | null>(null)
  const [optimisticSegments, setOptimisticSegments] = useState<MemoSegment[] | null>(null)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const setWordSelection = useWordSelectionStore((state) => state.setSelection)
  const clearWordSelection = useWordSelectionStore((state) => state.clearSelection)

  const canEdit = Boolean(onSaveContent)
  const canSelect = Boolean(memoId && onSaveContent)

  const displayWords = optimisticWords ?? words
  const displaySegments = optimisticSegments ?? segments

  const isCoarsePointer = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
    [],
  )

  const activeWordIndex = useMemo(
    () => findActiveWordIndex(displayWords, currentTime),
    [displayWords, currentTime],
  )

  const activeSegmentIndex = useMemo(
    () => findActiveSegmentIndex(displaySegments, currentTime),
    [displaySegments, currentTime],
  )

  const createSnapshot = useCallback(
    (): TranscriptSnapshot => ({
      words: displayWords,
      segments: displaySegments,
    }),
    [displayWords, displaySegments],
  )

  const saveContent = useCallback(
    async (next: TranscriptSnapshot) => {
      if (!onSaveContent) return

      setOptimisticWords(next.words)
      setOptimisticSegments(next.segments)
      setIsSaving(true)

      try {
        await onSaveContent(next)
      } catch {
        setOptimisticWords(null)
        setOptimisticSegments(null)
        throw new Error('save failed')
      } finally {
        setIsSaving(false)
      }
    },
    [onSaveContent],
  )

  const applyChange = useCallback(
    async (next: TranscriptSnapshot) => {
      undoStackRef.current.push(createSnapshot())
      if (undoStackRef.current.length > MAX_UNDO_STACK) {
        undoStackRef.current.shift()
      }

      await saveContent(next)
      setSelectedIndices([])
      setSelectedSegmentIndices([])
    },
    [createSnapshot, saveContent],
  )

  const clearLocalSelection = useCallback(() => {
    setSelectedIndices([])
    setSelectedSegmentIndices([])
  }, [])

  useEffect(() => {
    if (activeSegmentIndex < 0) return
    activeSegmentRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [activeSegmentIndex])

  useEffect(() => {
    if (!memoId) {
      clearWordSelection()
      return
    }

    setWordSelection(memoId, selectedIndices)
  }, [memoId, selectedIndices, setWordSelection, clearWordSelection])

  useEffect(() => {
    clearWordSelection()
    clearLocalSelection()
    setOptimisticWords(null)
    setOptimisticSegments(null)
    setEditingIndex(null)
    setDraft('')
    setContextMenu(null)
    undoStackRef.current = []
    dragAnchorRef.current = null
    dragSelectEnabledRef.current = false
    segmentDragAnchorRef.current = null
    segmentDragSelectEnabledRef.current = false
    didDragRef.current = false
  }, [memoId, clearWordSelection, clearLocalSelection])

  useEffect(() => {
    clearLocalSelection()
    setOptimisticWords(null)
    setOptimisticSegments(null)
    setEditingIndex(null)
    setDraft('')
  }, [words, segments, clearLocalSelection])

  useEffect(() => {
    const handlePointerUp = () => {
      dragAnchorRef.current = null
      dragSelectEnabledRef.current = false
      segmentDragAnchorRef.current = null
      segmentDragSelectEnabledRef.current = false
    }

    window.addEventListener('pointerup', handlePointerUp)
    return () => window.removeEventListener('pointerup', handlePointerUp)
  }, [])

  const toggleSelection = (index: number) => {
    setSelectedSegmentIndices([])
    setSelectedIndices((prev) => {
      if (prev.includes(index)) {
        return prev.filter((item) => item !== index)
      }
      return sortIndices([...prev, index])
    })
  }

  const toggleSegmentSelection = (index: number) => {
    setSelectedIndices([])
    setSelectedSegmentIndices((prev) => {
      if (prev.includes(index)) {
        return prev.filter((item) => item !== index)
      }
      return sortIndices([...prev, index])
    })
  }

  const handleWordClick = (index: number, event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail > 1) return

    if (didDragRef.current) {
      didDragRef.current = false
      return
    }

    if (canSelect && shouldSelectOnClick(event, isCoarsePointer)) {
      toggleSelection(index)
      return
    }

    if (!canSeek) return
    const start = displayWords[index]?.start
    if (start == null) return
    onSeek(start)
  }

  const handlePointerDown = (index: number, event: PointerEvent<HTMLButtonElement>) => {
    if (!canSelect) return

    dragAnchorRef.current = index
    didDragRef.current = false
    dragSelectEnabledRef.current = shouldSelectOnPointerDown(event, isCoarsePointer)
  }

  const handlePointerEnter = (index: number) => {
    if (!dragSelectEnabledRef.current || dragAnchorRef.current == null) return

    didDragRef.current = true
    setSelectedSegmentIndices([])
    setSelectedIndices(buildRangeIndices(dragAnchorRef.current, index))
  }

  const handleSegmentHeaderClick = (index: number, event: MouseEvent<HTMLButtonElement>) => {
    if (canEdit && shouldSelectOnClick(event, isCoarsePointer)) {
      toggleSegmentSelection(index)
      return
    }

    if (!canSeek) return
    const start = displaySegments[index]?.start
    if (start == null) return
    onSeek(start)
  }

  const handleSegmentPointerDown = (index: number, event: PointerEvent<HTMLButtonElement>) => {
    if (!canEdit) return

    segmentDragAnchorRef.current = index
    segmentDragSelectEnabledRef.current = shouldSelectOnPointerDown(event, isCoarsePointer)
  }

  const handleSegmentPointerEnter = (index: number) => {
    if (!segmentDragSelectEnabledRef.current || segmentDragAnchorRef.current == null) return

    setSelectedIndices([])
    setSelectedSegmentIndices(buildRangeIndices(segmentDragAnchorRef.current, index))
  }

  const startEdit = (index: number) => {
    if (!canEdit) return
    setEditingIndex(index)
    setDraft(displayWords[index]?.word ?? '')
    setContextMenu(null)
  }

  const cancelEdit = () => {
    setEditingIndex(null)
    setDraft('')
  }

  const commitEdit = async () => {
    if (editingIndex == null || !canEdit) return

    const trimmed = draft.trim()
    if (!trimmed) {
      cancelEdit()
      return
    }

    let nextWords = [...displayWords]
    const originalWord = displayWords[editingIndex]?.word ?? ''
    const wasSingleToken = !/\s/.test(originalWord.trim())

    if (wasSingleToken && /\s/.test(trimmed)) {
      nextWords[editingIndex] = { ...nextWords[editingIndex], word: trimmed }
      nextWords = splitWordAtIndex(nextWords, editingIndex)
    } else {
      nextWords[editingIndex] = { ...nextWords[editingIndex], word: trimmed }
      nextWords = reindexMemoWords(nextWords)
    }

    const nextSegments = syncSegmentTextsFromWords(displaySegments, nextWords)
    cancelEdit()

    try {
      await applyChange({ words: nextWords, segments: nextSegments })
      toast.success('단어를 수정했습니다.')
    } catch {
      toast.error('단어 수정 저장에 실패했습니다.')
    }
  }

  const handleContextMenu = (index: number, event: MouseEvent<HTMLButtonElement>) => {
    if (!canEdit) return

    if (!selectedIndices.includes(index)) {
      setSelectedIndices([index])
      setSelectedSegmentIndices([])
    }

    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      wordIndex: index,
    })
  }

  const handleMergeWords = async () => {
    if (!canEdit || !canMergeSelectedIndices(selectedIndices)) return

    const next = applyWordMergeWithSegments(displayWords, displaySegments, selectedIndices)

    try {
      await applyChange(next)
      toast.success('단어를 합쳤습니다.')
    } catch {
      toast.error('단어 합치기 저장에 실패했습니다.')
    }
  }

  const handleMergeSegments = async () => {
    if (!canEdit || !canMergeSelectedSegmentIndices(selectedSegmentIndices)) return

    const next = mergeSelectedSegments(displaySegments, displayWords, selectedSegmentIndices)

    try {
      await applyChange(next)
      toast.success('문장을 합쳤습니다.')
    } catch {
      toast.error('문장 합치기 저장에 실패했습니다.')
    }
  }

  const handleSplitWords = async () => {
    if (!canEdit || !canSplitSelectedIndices(displayWords, selectedIndices)) return

    const next = applyWordSplitWithSegments(displayWords, displaySegments, selectedIndices)

    try {
      await applyChange(next)
      toast.success('단어를 나눴습니다.')
    } catch {
      toast.error('단어 나누기 저장에 실패했습니다.')
    }
  }

  const handleUndo = async () => {
    if (!canEdit) return

    const previous = undoStackRef.current.pop()
    if (!previous) return

    try {
      await saveContent(previous)
      clearLocalSelection()
      toast.success('실행을 취소했습니다.')
    } catch {
      toast.error('실행 취소 저장에 실패했습니다.')
    }
  }

  useEffect(() => {
    if (!canEdit) return

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return

      const isMod = event.ctrlKey || event.metaKey
      if (isMod && event.key.toLowerCase() === 'z' && !event.shiftKey) {
        event.preventDefault()
        void handleUndo()
        return
      }

      if (isMod && event.key.toLowerCase() === 'm' && event.shiftKey) {
        event.preventDefault()
        void handleSplitWords()
        return
      }

      if (isMod && event.key.toLowerCase() === 'm' && !event.shiftKey) {
        event.preventDefault()
        if (selectedSegmentIndices.length >= 2) {
          void handleMergeSegments()
        } else {
          void handleMergeWords()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [canEdit, selectedSegmentIndices, handleUndo, handleSplitWords, handleMergeSegments, handleMergeWords])

  const hasSelection = selectedIndices.length > 0 || selectedSegmentIndices.length > 0
  const canMergeWords = canMergeSelectedIndices(selectedIndices)
  const canMergeSegments = canMergeSelectedSegmentIndices(selectedSegmentIndices)
  const canSplit = canSplitSelectedIndices(displayWords, selectedIndices)

  const renderWord = (word: MemoWord, wordIndex: number) => (
    <WordChip
      key={`${word.id}-${wordIndex}`}
      word={word}
      canEdit={canEdit}
      canSeek={canSeek}
      canSelect={canSelect}
      isActive={wordIndex === activeWordIndex}
      isSelected={selectedIndices.includes(wordIndex)}
      isEditing={editingIndex === wordIndex}
      draft={draft}
      onDraftChange={setDraft}
      onCommit={() => void commitEdit()}
      onCancel={cancelEdit}
      onClick={(event) => handleWordClick(wordIndex, event)}
      onDoubleClick={() => startEdit(wordIndex)}
      onContextMenu={(event) => handleContextMenu(wordIndex, event)}
      onPointerDown={(event) => handlePointerDown(wordIndex, event)}
      onPointerEnter={() => handlePointerEnter(wordIndex)}
    />
  )

  const selectionHint = (
    <p className="mb-2 text-xs text-black/50 dark:text-white/50">
      {canEdit
        ? isCoarsePointer
          ? '탭·드래그로 단어/문장 선택 → 합치기·나누기 · 더블클릭으로 단어 수정 · 일반 클릭은 재생 이동'
          : 'Ctrl+클릭·Ctrl+드래그로 단어/문장 선택 → 단어 합치기(Ctrl+M) / 문장 합치기 / 나누기(Ctrl+Shift+M) · 더블클릭 수정 · 일반 클릭은 재생 이동'
        : isCoarsePointer
          ? '탭으로 선택/해제 · 드래그로 범위 선택'
          : 'Ctrl+클릭(⌘+클릭)으로 다중 선택 · 일반 클릭은 재생 위치 이동 · 드래그로 범위 선택'}
      {isSaving ? ' · 저장 중...' : ''}
    </p>
  )

  const actionBar =
    hasSelection && canEdit ? (
      <WordActionBar
        canMergeWords={canMergeWords}
        canMergeSegments={canMergeSegments}
        canSplit={canSplit}
        onMergeWords={() => void handleMergeWords()}
        onMergeSegments={() => void handleMergeSegments()}
        onSplit={() => void handleSplitWords()}
        onClearSelection={clearLocalSelection}
      />
    ) : null

  const contextMenuNode = contextMenu ? (
    <WordContextMenu
      x={contextMenu.x}
      y={contextMenu.y}
      canMerge={canMergeSelectedIndices(selectedIndices)}
      canSplit={canSplitSelectedIndices(displayWords, selectedIndices)}
      canSeek={canSeek && displayWords[contextMenu.wordIndex]?.start != null}
      hasSelection={selectedIndices.length > 0 || selectedSegmentIndices.length > 0}
      mergePreview={getMergePreview(displayWords, selectedIndices)}
      splitPreview={getSplitPreview(displayWords, contextMenu.wordIndex)}
      onMerge={() => void handleMergeWords()}
      onSplit={() => void handleSplitWords()}
      onSeek={() => {
        const start = displayWords[contextMenu.wordIndex]?.start
        if (start != null) onSeek(start)
      }}
      onClearSelection={clearLocalSelection}
      onClose={() => setContextMenu(null)}
    />
  ) : null

  const hasWords = displayWords.length > 0
  const hasSegments = displaySegments.length > 0

  if (!hasWords && !hasSegments) {
    return (
      <p className="rounded-md border border-dashed border-black/15 px-4 py-8 text-center text-sm text-black/50 dark:border-white/15 dark:text-white/50">
        표시할 전사 단어가 없습니다.
      </p>
    )
  }

  if (hasSegments) {
    const groups = groupWordsBySegments(displaySegments, displayWords)

    return (
      <div className="space-y-3">
        {selectionHint}
        {actionBar}
        {displaySegments.map((segment, index) => {
          const wordIndices = groups[index] ?? []
          const segmentSpeaker = segment.speaker ?? displayWords[wordIndices[0]]?.speaker ?? null
          const isActiveSegment = index === activeSegmentIndex
          const isSelectedSegment = selectedSegmentIndices.includes(index)

          return (
            <section
              key={`${segment.start ?? index}-${segment.end ?? index}`}
              ref={isActiveSegment ? activeSegmentRef : undefined}
              className={`rounded-md border px-4 py-3 ${
                isSelectedSegment
                  ? 'border-black/60 bg-black/10 ring-2 ring-black/25 dark:border-white/60 dark:bg-white/10 dark:ring-white/25'
                  : isActiveSegment
                    ? 'border-black/30 bg-black/[0.03] dark:border-white/30 dark:bg-white/[0.03]'
                    : 'border-black/10 bg-white dark:border-white/10 dark:bg-black'
              }`}
            >
              <header className="mb-2 flex flex-wrap items-center gap-2 text-xs text-black/60 dark:text-white/60">
                <button
                  type="button"
                  className="inline-flex flex-wrap items-center gap-2 text-left hover:text-black dark:hover:text-white"
                  onClick={(event) => handleSegmentHeaderClick(index, event)}
                  onPointerDown={(event) => handleSegmentPointerDown(index, event)}
                  onPointerEnter={() => handleSegmentPointerEnter(index)}
                >
                  {segment.start != null ? (
                    <span className="font-mono">{formatTimestamp(segment.start)}</span>
                  ) : null}
                  {segmentSpeaker ? (
                    <span className={`font-medium ${getSpeakerColor(segmentSpeaker, speakers)}`}>
                      {formatSpeakerLabel(segmentSpeaker)}
                    </span>
                  ) : null}
                </button>
              </header>

              <div className="flex flex-wrap gap-1.5">
                {wordIndices.length > 0 ? (
                  wordIndices.map((wordIndex) => renderWord(displayWords[wordIndex]!, wordIndex))
                ) : (
                  <p className="text-sm leading-relaxed text-black/80 dark:text-white/80">{segment.text || '내용 없음'}</p>
                )}
              </div>
            </section>
          )
        })}
        {contextMenuNode}
      </div>
    )
  }

  return (
    <div>
      {selectionHint}
      {actionBar}
      <div className="flex flex-wrap gap-1.5 rounded-md border border-black/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-black">
        {displayWords.map((word, index) => renderWord(word, index))}
      </div>
      {contextMenuNode}
    </div>
  )
}

export default MemoTranscriptEditor
