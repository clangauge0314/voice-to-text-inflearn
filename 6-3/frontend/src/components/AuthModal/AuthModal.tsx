import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useAuthModalStore } from '../../stores/authModalStore'
import { useAuthStore } from '../../stores/authStore'

const overlayTransition = { duration: 0.2 }
const modalSpring = { type: 'spring' as const, damping: 26, stiffness: 320 }
const formTransition = { duration: 0.22, ease: 'easeInOut' as const }

const formVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 28 : -28,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -28 : 28,
    opacity: 0,
  }),
}

const inputClassName =
  'w-full rounded-md border border-black/20 bg-white px-3 py-2 text-sm text-black outline-none transition-colors focus:border-black'

const AuthModal = () => {
  const mode = useAuthModalStore((state) => state.mode)
  const close = useAuthModalStore((state) => state.close)
  const setMode = useAuthModalStore((state) => state.setMode)
  const login = useAuthStore((state) => state.login)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [direction, setDirection] = useState(0)

  const resetForm = useCallback(() => {
    setEmail('')
    setPassword('')
    setName('')
    setConfirmPassword('')
    setError('')
    setSuccessMessage('')
    setIsLoading(false)
    setDirection(0)
  }, [])

  const handleClose = useCallback(() => {
    close()
    resetForm()
  }, [close, resetForm])

  const switchToSignup = () => {
    setError('')
    setSuccessMessage('')
    setDirection(1)
    setMode('signup')
  }

  const switchToLogin = () => {
    setError('')
    setDirection(-1)
    setMode('login')
  }

  useEffect(() => {
    if (mode === null) {
      resetForm()
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mode, handleClose, resetForm])

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')

    if (!email.trim() || !password.trim()) {
      setError('이메일과 비밀번호를 입력해주세요.')
      return
    }

    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 400))

    const displayName = email.split('@')[0] || '사용자'
    login({ id: 'local', name: displayName, email: email.trim() }, 'mock-token')
    setIsLoading(false)
    handleClose()
  }

  const handleSignupSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')

    if (!name.trim()) {
      setError('이름을 입력해주세요.')
      return
    }

    if (!email.trim() || !password.trim()) {
      setError('이메일과 비밀번호를 입력해주세요.')
      return
    }

    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.')
      return
    }

    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }

    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    setIsLoading(false)

    setEmail('')
    setPassword('')
    setName('')
    setConfirmPassword('')
    setDirection(-1)
    setMode('login')
    setSuccessMessage('회원가입이 완료되었습니다. 로그인해주세요.')
  }

  const titleId = 'auth-modal-title'
  const isLogin = mode === 'login'

  return (
    <AnimatePresence>
      {mode !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={overlayTransition}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 w-full max-w-sm rounded-md border border-black/20 bg-white p-6"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={modalSpring}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="닫기"
              className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-black hover:text-white"
            >
              <X size={16} />
            </button>

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={mode}
                custom={direction}
                variants={formVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={formTransition}
              >
                <h2 id={titleId} className="text-lg font-bold text-black">
                  {isLogin ? '로그인' : '회원가입'}
                </h2>
                <p className="mt-1 text-sm text-black/55">
                  {isLogin
                    ? 'Voice to Text 계정으로 로그인하세요.'
                    : '무료 계정을 만들고 음성 전사를 시작하세요.'}
                </p>

                {error ? (
                  <p className="mt-4 text-sm text-red-600" role="alert">
                    {error}
                  </p>
                ) : null}

                {successMessage && isLogin ? (
                  <p className="mt-4 text-sm text-green-600">{successMessage}</p>
                ) : null}

                {isLogin ? (
                  <form className="mt-5 space-y-4" onSubmit={handleLoginSubmit}>
                    <div>
                      <label htmlFor="auth-email" className="text-xs font-medium text-black">
                        이메일
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={`mt-1 ${inputClassName}`}
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-password" className="text-xs font-medium text-black">
                        비밀번호
                      </label>
                      <input
                        id="auth-password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className={`mt-1 ${inputClassName}`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full rounded-md border border-black bg-black py-2.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-black disabled:opacity-50"
                    >
                      {isLoading ? '처리 중...' : '로그인'}
                    </button>
                  </form>
                ) : (
                  <form className="mt-5 space-y-4" onSubmit={handleSignupSubmit}>
                    <div>
                      <label htmlFor="auth-name" className="text-xs font-medium text-black">
                        이름
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className={`mt-1 ${inputClassName}`}
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-signup-email" className="text-xs font-medium text-black">
                        이메일
                      </label>
                      <input
                        id="auth-signup-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={`mt-1 ${inputClassName}`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="auth-signup-password"
                        className="text-xs font-medium text-black"
                      >
                        비밀번호
                      </label>
                      <input
                        id="auth-signup-password"
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className={`mt-1 ${inputClassName}`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="auth-confirm-password"
                        className="text-xs font-medium text-black"
                      >
                        비밀번호 확인
                      </label>
                      <input
                        id="auth-confirm-password"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        className={`mt-1 ${inputClassName}`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full rounded-md border border-black bg-black py-2.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-black disabled:opacity-50"
                    >
                      {isLoading ? '처리 중...' : '회원가입'}
                    </button>
                  </form>
                )}

                <p className="mt-4 text-center text-sm text-black/60">
                  {isLogin ? '계정이 없으신가요?' : '이미 계정이 있으신가요?'}{' '}
                  <button
                    type="button"
                    onClick={isLogin ? switchToSignup : switchToLogin}
                    className="font-medium text-black underline underline-offset-2 transition-colors hover:text-black/70"
                  >
                    {isLogin ? '회원가입' : '로그인'}
                  </button>
                </p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default AuthModal
