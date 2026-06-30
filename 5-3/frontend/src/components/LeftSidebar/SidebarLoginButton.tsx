import { LogIn } from 'lucide-react'

const SidebarLoginButton = () => {
  const handleLogin = () => {
    // AuthModal 연동은 다음 단계에서 구현
  }

  return (
    <div className="mt-auto shrink-0 border-t border-black/10 px-4 py-4">
      <button
        type="button"
        onClick={handleLogin}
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
