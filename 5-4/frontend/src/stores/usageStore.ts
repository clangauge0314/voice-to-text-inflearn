import { create } from 'zustand'

interface UsageState {
  usedMinutes: number
  totalMinutes: number
  usagePercent: number
  usedAiNotes: number
  totalAiNotes: number
  aiUsagePercent: number
  remainingMinutes: number
  remainingAiNotes: number
  getTotalMinutes: () => number
  getRemainingMinutes: () => number
  getUsagePercent: () => number
  getRemainingAiNotes: () => number
  getAiUsagePercent: () => number
}

export const useUsageStore = create<UsageState>((_, get) => ({
  usedMinutes: 0,
  totalMinutes: 60,
  usagePercent: 0,
  usedAiNotes: 0,
  totalAiNotes: 10,
  aiUsagePercent: 0,
  remainingMinutes: 60,
  remainingAiNotes: 10,
  getTotalMinutes: () => get().totalMinutes,
  getRemainingMinutes: () => get().remainingMinutes,
  getUsagePercent: () => get().usagePercent,
  getRemainingAiNotes: () => get().remainingAiNotes,
  getAiUsagePercent: () => get().aiUsagePercent,
}))

export const formatMinutes = (minutes: number) => `${minutes}분`

export const formatAiNotes = (notes: number) => `${notes}회`
