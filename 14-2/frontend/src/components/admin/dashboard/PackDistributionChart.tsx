import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { AdminPackDistribution } from '../../../lib/adminApi'
import DashboardPanel from './DashboardPanel'
import { formatCurrency, getPackLabel } from './formatters'
import { useChartLayout } from './useChartLayout'
import { useChartTheme } from './useChartTheme'

interface PackDistributionChartProps {
  data: AdminPackDistribution[]
}

const PackDistributionChart = ({ data }: PackDistributionChartProps) => {
  const theme = useChartTheme()
  const layout = useChartLayout()

  const chartData = data.map((item) => ({
    ...item,
    name: getPackLabel(item.packId),
  }))

  if (chartData.length === 0) {
    return (
      <DashboardPanel title="패키지 분포" description="결제 완료 건 기준">
        <div
          className="flex items-center justify-center rounded-md border border-dashed border-black/10 bg-white text-sm text-black/45 dark:border-white/10 dark:bg-black dark:text-white/45"
          style={{ height: layout.height }}
        >
          아직 결제 데이터가 없습니다.
        </div>
      </DashboardPanel>
    )
  }

  return (
    <DashboardPanel title="패키지 분포" description="결제 완료 건 기준" className="h-full">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div style={{ height: layout.height }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="58%"
                outerRadius="82%"
                paddingAngle={2}
                stroke={theme.pieStroke}
                strokeWidth={2}
              >
                {chartData.map((entry, index) => (
                  <Cell key={entry.packId} fill={theme.pie[index % theme.pie.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, _name, item) => {
                  const payload = item?.payload as AdminPackDistribution & { name: string }
                  return [`${value}건 · ${formatCurrency(payload.revenue)}`, payload.name]
                }}
                contentStyle={{
                  backgroundColor: theme.tooltipBg,
                  border: `1px solid ${theme.tooltipBorder}`,
                  borderRadius: 8,
                  fontSize: 12,
                  color: theme.tooltipText,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="space-y-2 text-sm">
          {chartData.map((item, index) => (
            <li key={item.packId} className="flex items-center gap-2 text-black/60 dark:text-white/60">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: theme.pie[index % theme.pie.length] }}
                aria-hidden
              />
              <span className="min-w-0 flex-1 truncate text-black dark:text-white">{item.name}</span>
              <span className="shrink-0 text-black/45 dark:text-white/45">{item.count}건</span>
            </li>
          ))}
        </ul>
      </div>
    </DashboardPanel>
  )
}

export default PackDistributionChart
