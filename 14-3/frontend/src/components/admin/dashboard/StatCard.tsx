import type { LucideIcon } from 'lucide-react'
import DashboardPanel from './DashboardPanel'

interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
  isLoading?: boolean
}

const StatCard = ({ label, value, hint, icon: Icon, isLoading = false }: StatCardProps) => {
  return (
    <DashboardPanel title={label}>
      <div className="flex items-start justify-between gap-3">
        <div>
          {isLoading ? (
            <div className="h-8 w-20 animate-pulse rounded bg-black/10 dark:bg-white/10" />
          ) : (
            <p className="text-2xl font-semibold text-black dark:text-white">{value}</p>
          )}
          {hint && !isLoading ? <p className="mt-1 text-xs text-black/45 dark:text-white/45">{hint}</p> : null}
        </div>
        <div className="rounded-md border border-black/10 bg-white p-2 text-black/55 dark:border-white/10 dark:bg-black dark:text-white/55">
          <Icon size={18} aria-hidden />
        </div>
      </div>
    </DashboardPanel>
  )
}

export default StatCard
