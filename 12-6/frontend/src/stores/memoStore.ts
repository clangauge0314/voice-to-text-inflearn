import { create } from 'zustand'
import {
  deleteMemo as deleteMemoApi,
  fetchMemo,
  fetchMemos,
  generateWordAiNote as generateWordAiNoteApi,
  renameMemo as renameMemoApi,
  saveMemoContent as saveMemoContentApi,
  type MemoResponse,
  type MemoSegmentResponse,
  type MemoWordResponse,
} from '../lib/api'
import { useUsageStore } from './usageStore'
import { syncSegmentTextsFromWords } from '../utils/transcriptToMemo'

export type MemoWord = MemoWordResponse
export type MemoSegment = MemoSegmentResponse

export interface Memo {
  id: string
  title: string
  preview: string
  uploadId: string
  transcriptId: string
  updatedAt: string
  content: string
  audioUrl?: string
  duration?: number
  language?: string
  speakers?: string[]
  segmentCount?: number
  wordCount?: number
  words?: MemoWord[]
  segments?: MemoSegment[]
}

const memoSaveQueue = new Map<string, Promise<void>>()

async function enqueueMemoSave(id: string, task: () => Promise<void>) {
  const pending = memoSaveQueue.get(id) ?? Promise.resolve()
  const next = pending.then(task, task).finally(() => {
    if (memoSaveQueue.get(id) === next) {
      memoSaveQueue.delete(id)
    }
  })
  memoSaveQueue.set(id, next)
  return next
}

function formatUpdatedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toISOString()
}

function buildContentFromWords(words: MemoWord[]) {
  return words
    .map((word) => word.word)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function mapMemoWords(words: MemoWordResponse[]): MemoWord[] {
  return words.map((word, index) => {
    const mapped: MemoWord = {
      id: typeof word.id === 'number' ? word.id : index,
      word: word.word.trim(),
      speaker: word.speaker ?? null,
    }

    if (typeof word.start === 'number') mapped.start = word.start
    if (typeof word.end === 'number') mapped.end = word.end

    const note = word.note?.trim()
    if (note) mapped.note = note

    return mapped
  })
}

export function mapMemoSegments(segments: MemoSegmentResponse[]): MemoSegment[] {
  return segments.map((segment) => {
    const mapped: MemoSegment = {
      text: segment.text?.trim() ?? '',
      speaker: segment.speaker ?? null,
    }

    if (typeof segment.start === 'number') mapped.start = segment.start
    if (typeof segment.end === 'number') mapped.end = segment.end

    return mapped
  })
}

export function mapMemoResponse(memo: MemoResponse): Memo {
  const words = memo.words ? mapMemoWords(memo.words) : undefined

  return {
    id: memo.id,
    title: memo.title,
    preview: memo.preview,
    uploadId: memo.uploadId,
    transcriptId: memo.transcriptId,
    updatedAt: formatUpdatedAt(memo.updatedAt),
    content: words ? buildContentFromWords(words) : '',
    audioUrl: memo.audioUrl,
    duration: memo.duration ?? undefined,
    language: memo.language ?? undefined,
    speakers: memo.speakers,
    segmentCount: memo.segmentCount ?? undefined,
    wordCount: memo.wordCount ?? undefined,
    words,
    segments: memo.segments ? mapMemoSegments(memo.segments) : undefined,
  }
}

function applySavedMemoResponse(id: string, response: MemoResponse) {
  const words = mapMemoWords(response.words ?? [])
  const segments = mapMemoSegments(response.segments ?? [])

  useMemoStore.getState().updateMemo(id, {
    words,
    segments,
    preview: response.preview,
    segmentCount: response.segmentCount ?? undefined,
    wordCount: response.wordCount ?? undefined,
    content: buildContentFromWords(words),
    updatedAt: formatUpdatedAt(response.updatedAt),
  })
}

interface MemoState {
  memos: Memo[]
  selectedMemoId: string | null
  loading: boolean
  setMemos: (memos: Memo[]) => void
  upsertMemo: (memo: Memo) => void
  updateMemo: (id: string, patch: Partial<Memo>) => void
  removeMemo: (id: string) => void
  selectMemo: (id: string) => void
  clearSelection: () => void
  loadMemos: () => Promise<void>
  ensureMemoLoaded: (id: string) => Promise<Memo>
  renameMemo: (id: string, title: string) => Promise<Memo>
  saveMemoWords: (id: string, words: MemoWord[]) => Promise<void>
  saveMemoContent: (
    id: string,
    content: { words: MemoWord[]; segments: MemoSegment[] },
  ) => Promise<void>
  saveWordNote: (id: string, wordIndex: number, note: string) => Promise<void>
  saveWordNotesBulk: (id: string, indices: number[], note: string) => Promise<void>
  generateWordAiNote: (id: string, wordIndex: number) => Promise<string>
  deleteMemo: (id: string) => Promise<void>
}

function sortByUpdatedAtDesc(memos: Memo[]) {
  return [...memos].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
}

export const useMemoStore = create<MemoState>((set, get) => ({
  memos: [],
  selectedMemoId: null,
  loading: false,
  setMemos: (memos) => set({ memos: sortByUpdatedAtDesc(memos) }),
  upsertMemo: (memo) =>
    set((state) => {
      const index = state.memos.findIndex((item) => item.id === memo.id)
      if (index === -1) {
        return { memos: sortByUpdatedAtDesc([...state.memos, memo]) }
      }
      const next = [...state.memos]
      next[index] = memo
      return { memos: sortByUpdatedAtDesc(next) }
    }),
  updateMemo: (id, patch) =>
    set((state) => ({
      memos: sortByUpdatedAtDesc(
        state.memos.map((memo) => (memo.id === id ? { ...memo, ...patch } : memo)),
      ),
    })),
  removeMemo: (id) =>
    set((state) => ({
      memos: state.memos.filter((memo) => memo.id !== id),
      selectedMemoId: state.selectedMemoId === id ? null : state.selectedMemoId,
    })),
  selectMemo: (id) => set({ selectedMemoId: id }),
  clearSelection: () => set({ selectedMemoId: null }),
  loadMemos: async () => {
    set({ loading: true })
    try {
      const response = await fetchMemos()
      const mapped = response.memos.map(mapMemoResponse)
      set({ memos: sortByUpdatedAtDesc(mapped) })
    } finally {
      set({ loading: false })
    }
  },
  ensureMemoLoaded: async (id) => {
    const existing = get().memos.find((memo) => memo.id === id)
    if (existing) return existing

    const response = await fetchMemo(id)
    const mapped = mapMemoResponse(response)
    get().upsertMemo(mapped)
    return mapped
  },
  renameMemo: async (id, title) => {
    const response = await renameMemoApi(id, title)
    const mapped = mapMemoResponse(response)
    get().upsertMemo(mapped)
    return mapped
  },
  saveMemoContent: async (id, content) => {
    await enqueueMemoSave(id, async () => {
      const response = await saveMemoContentApi(id, content)
      applySavedMemoResponse(id, response)
    })
  },
  saveMemoWords: async (id, words) => {
    const memo = get().memos.find((item) => item.id === id)
    const segments = syncSegmentTextsFromWords(memo?.segments ?? [], words)
    await get().saveMemoContent(id, { words, segments })
  },
  saveWordNote: async (id, wordIndex, note) => {
    const memo = get().memos.find((item) => item.id === id)
    if (!memo?.words) return

    const trimmed = note.trim()
    const nextWords = memo.words.map((word, index) => {
      if (index !== wordIndex) return word

      const next = { ...word }
      if (trimmed) {
        next.note = trimmed
      } else {
        delete next.note
      }
      return next
    })

    await get().saveMemoWords(id, nextWords)
  },
  saveWordNotesBulk: async (id, indices, note) => {
    const memo = get().memos.find((item) => item.id === id)
    if (!memo?.words) return

    const uniqueIndices = [...new Set(indices)].sort((a, b) => a - b)
    const trimmed = note.trim()
    const indexSet = new Set(uniqueIndices)

    const nextWords = memo.words.map((word, index) => {
      if (!indexSet.has(index)) return word

      const next = { ...word }
      if (trimmed) {
        next.note = trimmed
      } else {
        delete next.note
      }
      return next
    })

    await get().saveMemoWords(id, nextWords)
  },
  generateWordAiNote: async (id, wordIndex) => {
    const response = await generateWordAiNoteApi(id, wordIndex)

    if (response.usage) {
      useUsageStore.getState().setUsage(response.usage)
    }

    applySavedMemoResponse(id, response.memo)
    return response.note
  },
  deleteMemo: async (id) => {
    await deleteMemoApi(id)
    get().removeMemo(id)
  },
}))
