import { create } from 'zustand'
import type { Memo } from './dummyMemos'

interface MemoState {
  memos: Memo[]
  selectedMemoId: string | null
  selectMemo: (id: string) => void
}

export const useMemoStore = create<MemoState>((set) => ({
  memos: [],
  selectedMemoId: null,
  selectMemo: (id) => set({ selectedMemoId: id }),
}))

export type { Memo }
