import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AdminUser } from '../lib/adminApi'

interface AdminAuthState {
  admin: AdminUser | null
  token: string | null
  login: (admin: AdminUser, token: string) => void
  logout: () => void
}

export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set) => ({
      admin: null,
      token: null,
      login: (admin, token) => set({ admin, token }),
      logout: () => set({ admin: null, token: null }),
    }),
    { name: 'admin-auth-storage' },
  ),
)
