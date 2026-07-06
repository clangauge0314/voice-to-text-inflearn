import { LogIn, LogOut, User } from 'lucide-react'
import { toast } from 'sonner'
import { useAuthModalStore } from '../../stores/authModalStore'
import { useAuthStore } from '../../stores/authStore'
import { formatAiNotes, formatMinutes, useUsageStore } from '../../stores/usageStore'

const SidebarLoginButton = () => {
  const openLogin = useAuthModalStore((state) => state.openLogin)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const resetToGuest = useUsageStore((state) => state.resetToGuest)
  const usedMinutes = useUsageStore((state) => state.usedMinutes)
  const remainingMinutes = useUsageStore((state) => state.remainingMinutes)
  const usedAiNotes = useUsageStore((state) => state.usedAiNotes)
  const remainingAiNotes = useUsageStore((state) => state.remainingAiNotes)

  if (user) {
    const handleLogout = () => {
      logout()
      resetToGuest()
      toast.success('로그아웃되었습니다.')
    }

    return (
      <div className="mt-auto shrink-0 border-t border-black/10 px-4 py-4 dark:border-white/10">
        <div className="flex items-start gap-2 rounded-md border border-black/10 px-3 py-2.5 dark:border-white/10">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-black/20 dark:border-white/20">
            <User size={12} strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-black dark:text-white">{user.name}</p>
            <p className="mt-0.5 truncate text-xs text-black/50 dark:text-white/50">{user.email}</p>
            <p className="mt-1 text-[10px] font-medium text-black/70 dark:text-white/70">
              음성 {formatMinutes(usedMinutes)} 사용 · {formatMinutes(remainingMinutes)} 보유
            </p>
            <p className="mt-0.5 text-[10px] text-black/55 dark:text-white/55">
              AI {formatAiNotes(usedAiNotes)} 사용 · {formatAiNotes(remainingAiNotes)} 보유
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="로그아웃"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-md border border-black/20 px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white dark:border-white/20 dark:text-white dark:hover:bg-white dark:hover:text-black"
        >
          <LogOut size={16} />
          로그아웃
        </button>
      </div>
    )
  }

  return (
    <div className="mt-auto shrink-0 border-t border-black/10 px-4 py-4 dark:border-white/10">
      <button
        type="button"
        onClick={openLogin}
        aria-label="로그인"
        className="flex w-full items-center justify-center gap-2 rounded-md border border-black/20 px-4 py-2.5 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white dark:border-white/20 dark:text-white dark:hover:bg-white dark:hover:text-black"
      >
        <LogIn size={16} />
        로그인
      </button>
    </div>
  )
}

export default SidebarLoginButton
