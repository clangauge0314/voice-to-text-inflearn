import { Link } from 'react-router-dom'
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle'

interface AdminBlockedPageProps {
  message: string
  clientIp?: string
}

const AdminBlockedPage = ({ message, clientIp }: AdminBlockedPageProps) => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-black dark:bg-black dark:text-white">
      <div className="w-full max-w-md rounded-lg border border-black/10 bg-white p-8 text-center dark:border-white/10 dark:bg-black">
        <p className="text-lg font-semibold">접근이 차단되었습니다</p>
        <p className="mt-3 text-sm text-black/60 dark:text-white/60">{message}</p>
        {clientIp ? (
          <p className="mt-2 text-sm text-black/45 dark:text-white/45">
            IP: <span className="font-mono">{clientIp}</span>
          </p>
        ) : null}
        <Link
          to="/"
          className="mt-8 inline-block rounded-md border border-black/20 px-4 py-2 text-sm text-black transition-colors hover:bg-black/5 dark:border-white/20 dark:text-white dark:hover:bg-white/5"
        >
          홈으로
        </Link>
      </div>
      <ThemeToggle />
    </div>
  )
}

export default AdminBlockedPage
