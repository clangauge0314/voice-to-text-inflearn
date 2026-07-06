import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AdminDailyTrend } from '../../../lib/adminApi'
import DashboardPanel from './DashboardPanel'
import { formatChartDate, formatCurrency, formatRevenueAxis } from './formatters'
import { useChartLayout } from './useChartLayout'
import { useChartTheme } from './useChartTheme'

interface RevenueChartProps {
  data: AdminDailyTrend[]
}

const RevenueChart = ({ data }: RevenueChartProps) => {
  const theme = useChartTheme()
  const layout = useChartLayout()

  const chartData = data.map((row) => ({
    ...row,
    label: formatChartDate(row.date),
  }))

  return (
    <DashboardPanel title="일별 매출" description="최근 7일 결제 금액" className="h-full">
      <div style={{ height: layout.height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={layout.margin}>
            <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: theme.text, fontSize: layout.tickSize }}
              axisLine={{ stroke: theme.grid }}
              tickLine={false}
            />
            {layout.showYAxis ? (
              <YAxis
                tickFormatter={formatRevenueAxis}
                tick={{ fill: theme.text, fontSize: layout.tickSize }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
            ) : null}
            <Tooltip
              formatter={(value) => formatCurrency(Number(value))}
              contentStyle={{
                backgroundColor: theme.tooltipBg,
                border: `1px solid ${theme.tooltipBorder}`,
                borderRadius: 8,
                fontSize: 12,
                color: theme.tooltipText,
              }}
              labelFormatter={(_, payload) => {
                const item = payload?.[0]?.payload as { date?: string } | undefined
                return item?.date ?? ''
              }}
            />
            <Bar dataKey="revenue" name="매출" fill={theme.series[0]} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </DashboardPanel>
  )
}

export default RevenueChart
