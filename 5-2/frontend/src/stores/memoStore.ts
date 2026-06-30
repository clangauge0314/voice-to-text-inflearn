import { create } from 'zustand'

export interface Memo {
  id: string
  title: string
  preview: string
  updatedAt: string
}

interface MemoState {
  memos: Memo[]
}

export const useMemoStore = create<MemoState>(() => ({
  memos: [],
}))
