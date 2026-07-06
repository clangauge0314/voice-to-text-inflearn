import { CreditCard, FileText, Loader2, Upload, UserPlus, Users, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ActivityTrendChart from '../../components/admin/dashboard/ActivityTrendChart'
import DashboardHeader from '../../components/admin/dashboard/DashboardHeader'
import PackDistributionChart from '../../components/admin/dashboard/PackDistributionChart'
import RecentPaymentsTable from '../../components/admin/dashboard/RecentPaymentsTable'
import RecentUsersTable from '../../components/admin/dashboard/RecentUsersTable'
import RevenueChart from '../../components/admin/dashboard/RevenueChart'
import StatCard from '../../components/admin/dashboard/StatCard'
import { formatCurrency } from '../../components/admin/dashboard/formatters'
import { AdminApiError, fetchAdminStats, type AdminStats } from '../../lib/adminApi'
import { useAdminAuthStore } from '../../stores/adminAuthStore'

const AdminDashboardPage = () => {
  const navigate = useNavigate()
  const logout = useAdminAuthStore((state) => state.logout)

  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    setLoading(true)
    fetchAdminStats()
      .then((data) => {
        if (cancelled) return
        setStats(data)
        setError(null)
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof AdminApiError && err.status === 401) {
          logout()
          navigate('/admin/login', { replace: true })
          return
        }
        setError(err instanceof Error ? err.message : '통계를 불러오지 못했습니다.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [logout, navigate])

  const summary = stats?.summary

  return (
    <div className="bg-white text-black dark:bg-black dark:text-white">
      <DashboardHeader />

      {loading ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-sm text-black/60 dark:text-white/60">
          <Loader2 className="h-8 w-8 animate-spin text-black/45 dark:text-white/45" aria-hidden />
          통계를 불러오는 중…
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center dark:border-red-800 dark:bg-red-950">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      ) : stats ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              label="전체 유저"
              value={summary!.users.toLocaleString('ko-KR')}
              hint={`이번 주 +${summary!.newUsersThisWeek.toLocaleString('ko-KR')}`}
              icon={Users}
            />
            <StatCard label="메모" value={summary!.memos.toLocaleString('ko-KR')} icon={FileText} />
            <StatCard
              label="업로드"
              value={summary!.uploads.toLocaleString('ko-KR')}
              icon={Upload}
            />
            <StatCard
              label="결제 완료"
              value={summary!.payments.toLocaleString('ko-KR')}
              icon={CreditCard}
            />
            <StatCard
              label="누적 매출"
              value={formatCurrency(summary!.revenue)}
              icon={Wallet}
            />
            <StatCard
              label="주간 신규"
              value={summary!.newUsersThisWeek.toLocaleString('ko-KR')}
              icon={UserPlus}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ActivityTrendChart data={stats.dailyTrend} />
            </div>
            <RevenueChart data={stats.dailyTrend} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <PackDistributionChart data={stats.packDistribution} />
            <RecentUsersTable users={stats.recentUsers} />
          </div>

          <RecentPaymentsTable payments={stats.recentPayments} />
        </div>
      ) : null}
    </div>
  )
}

export default AdminDashboardPage
