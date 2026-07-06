import { create } from 'zustand'

export type AuthModalMode = 'login' | 'signup' | null

interface AuthModalState {
  mode: AuthModalMode
  openLogin: () => void
  openSignup: () => void
  close: () => void
  setMode: (mode: 'login' | 'signup') => void
}

export const useAuthModalStore = create<AuthModalState>((set) => ({
  mode: null,
  openLogin: () => set({ mode: 'login' }),
  openSignup: () => set({ mode: 'signup' }),
  close: () => set({ mode: null }),
  setMode: (mode) => set({ mode }),
}))
