import { create } from 'zustand'

export const EMPTY_SELECTED_INDICES: number[] = []

interface WordSelectionState {
  memoId: string | null
  selectedIndices: number[]
  setSelection: (memoId: string, selectedIndices: number[]) => void
  clearSelection: () => void
}

function sortIndices(indices: number[]): number[] {
  return [...indices].sort((a, b) => a - b)
}

function areIndicesEqual(left: number[], right: number[]): boolean {
  if (left.length !== right.length) return false
  return left.every((value, index) => value === right[index])
}

export const useWordSelectionStore = create<WordSelectionState>((set, get) => ({
  memoId: null,
  selectedIndices: EMPTY_SELECTED_INDICES,
  setSelection: (memoId, selectedIndices) => {
    const sorted = sortIndices(selectedIndices)
    const state = get()

    if (state.memoId === memoId && areIndicesEqual(state.selectedIndices, sorted)) {
      return
    }

    set({ memoId, selectedIndices: sorted })
  },
  clearSelection: () => {
    const state = get()

    if (state.memoId === null && state.selectedIndices.length === 0) {
      return
    }

    set({ memoId: null, selectedIndices: EMPTY_SELECTED_INDICES })
  },
}))
