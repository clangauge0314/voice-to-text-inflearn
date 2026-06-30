import { LogIn, LogOut } from 'lucide-react'
import { useAuthModalStore } from '../../stores/authModalStore'
import { useAuthStore } from '../../stores/authStore'

const SidebarLoginButton = () => {
  const openLogin = useAuthModalStore((state) => state.openLogin)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  if (user) {
    return (
      <div className="mt-auto shrink-0 border-t border-black/10 px-4 py-4">
        <div className="rounded-md border border-black/10 px-3 py-2.5">
          <p className="truncate text-sm font-medium text-black">{user.name || user.email}</p>
          {user.name && user.email ? (
            <p className="mt-0.5 truncate text-xs text-black/50">{user.email}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="로그아웃"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-md border border-black/20 px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white"
        >
          <LogOut size={16} />
          로그아웃
        </button>
      </div>
    )
  }

  return (
    <div className="mt-auto shrink-0 border-t border-black/10 px-4 py-4">
      <button
        type="button"
        onClick={openLogin}
        aria-label="로그인"
        className="flex w-full items-center justify-center gap-2 rounded-md border border-black/20 px-4 py-2.5 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white"
      >
        <LogIn size={16} />
        로그인
      </button>
    </div>
  )
}

export default SidebarLoginButton
