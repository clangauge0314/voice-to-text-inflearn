import { Moon, Sun } from 'lucide-react'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { useThemeStore } from '../../stores/themeStore'

const ThemeToggle = () => {
  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)
  const isMobile = useIsMobile()
  const iconSize = isMobile ? 18 : 20

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
      className="fixed bottom-4 right-4 z-[55] flex h-11 w-11 items-center justify-center rounded-full border border-black/20 bg-white text-black transition-colors hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25 dark:border-white/20 dark:bg-black dark:text-white dark:hover:bg-white dark:hover:text-black dark:focus-visible:ring-white/25 sm:bottom-6 sm:right-6 sm:h-12 sm:w-12"
    >
      {theme === 'light' ? (
        <Moon size={iconSize} aria-hidden />
      ) : (
        <Sun size={iconSize} aria-hidden />
      )}
    </button>
  )
}

export default ThemeToggle
