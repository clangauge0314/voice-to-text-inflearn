import { Toaster } from 'sonner'
import { useThemeStore } from '../../stores/themeStore'

const AppToaster = () => {
  const theme = useThemeStore((state) => state.theme)

  return (
    <Toaster
      position="bottom-center"
      theme={theme}
      richColors={false}
      toastOptions={{
        classNames: {
          toast:
            'bg-white dark:bg-black border border-black/10 dark:border-white/10 text-black dark:text-white',
          title: 'text-black dark:text-white',
          description: 'text-black/60 dark:text-white/60',
          closeButton:
            'bg-white dark:bg-black border border-black/10 dark:border-white/10 text-black dark:text-white',
        },
      }}
    />
  )
}

export default AppToaster
