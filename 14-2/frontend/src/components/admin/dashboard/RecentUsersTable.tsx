import type { AdminRecentUser } from '../../../lib/adminApi'
import { useIsMobile } from '../../../hooks/useMediaQuery'
import DashboardPanel from './DashboardPanel'
import { formatDateTime } from './formatters'

interface RecentUsersTableProps {
  users: AdminRecentUser[]
}

const RecentUsersTable = ({ users }: RecentUsersTableProps) => {
  const isMobile = useIsMobile()

  return (
    <DashboardPanel title="최근 가입 유저" description="최근 5명">
      {users.length === 0 ? (
        <p className="py-8 text-center text-sm text-black/45 dark:text-white/45">가입한 유저가 없습니다.</p>
      ) : isMobile ? (
        <ul className="space-y-3">
          {users.map((user) => (
            <li
              key={user.id}
              className="rounded-md border border-black/10 bg-white p-3 text-sm text-black dark:border-white/10 dark:bg-black dark:text-white"
            >
              <p className="font-medium">{user.name}</p>
              <p className="mt-1 text-black/60 dark:text-white/60">{user.email}</p>
              <p className="mt-2 text-xs text-black/45 dark:text-white/45">{formatDateTime(user.createdAt)}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 text-black/45 dark:border-white/10 dark:text-white/45">
                <th className="pb-3 pr-4 font-medium">이름</th>
                <th className="pb-3 pr-4 font-medium">이메일</th>
                <th className="pb-3 font-medium">가입일</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-black/10 last:border-0 dark:border-white/10">
                  <td className="py-3 pr-4 font-medium text-black dark:text-white">{user.name}</td>
                  <td className="py-3 pr-4 text-black/60 dark:text-white/60">{user.email}</td>
                  <td className="py-3 text-black/45 dark:text-white/45">{formatDateTime(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardPanel>
  )
}

export default RecentUsersTable
