import { create } from 'zustand'
import {
  deleteMemo as deleteMemoApi,
  fetchMemo,
  fetchMemos,
  renameMemo as renameMemoApi,
  type MemoResponse,
} from '../lib/api'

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
  words?: MemoResponse['words']
  segments?: MemoResponse['segments']
}

export function mapMemoResponse(memo: MemoResponse): Memo {
  return {
    id: memo.id,
    title: memo.title,
    preview: memo.preview,
    uploadId: memo.uploadId,
    transcriptId: memo.transcriptId,
    updatedAt: memo.updatedAt,
    content: '',
    audioUrl: memo.audioUrl,
    duration: memo.duration ?? undefined,
    language: memo.language ?? undefined,
    speakers: memo.speakers,
    segmentCount: memo.segmentCount ?? undefined,
    wordCount: memo.wordCount ?? undefined,
    words: memo.words,
    segments: memo.segments,
  }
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
  deleteMemo: async (id) => {
    await deleteMemoApi(id)
    get().removeMemo(id)
  },
}))
