import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AdminDailyTrend } from '../../../lib/adminApi'
import DashboardPanel from './DashboardPanel'
import { formatChartDate } from './formatters'
import { useChartLayout } from './useChartLayout'
import { useChartTheme } from './useChartTheme'

interface ActivityTrendChartProps {
  data: AdminDailyTrend[]
}

const SERIES = [
  { key: 'users' as const, label: '유저' },
  { key: 'memos' as const, label: '메모' },
  { key: 'uploads' as const, label: '업로드' },
]

const ActivityTrendChart = ({ data }: ActivityTrendChartProps) => {
  const theme = useChartTheme()
  const layout = useChartLayout()

  const chartData = data.map((row) => ({
    ...row,
    label: formatChartDate(row.date),
  }))

  return (
    <DashboardPanel
      title="활동 추이"
      description="최근 7일 유저·메모·업로드"
      className="h-full"
    >
      <div style={{ height: layout.height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={layout.margin}>
            <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: theme.text, fontSize: layout.tickSize }}
              axisLine={{ stroke: theme.grid }}
              tickLine={false}
            />
            {layout.showYAxis ? (
              <YAxis
                allowDecimals={false}
                tick={{ fill: theme.text, fontSize: layout.tickSize }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
            ) : null}
            <Tooltip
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
            <Legend
              wrapperStyle={{ fontSize: 12, color: theme.text }}
              iconType="circle"
              iconSize={8}
            />
            {SERIES.map((series, index) => (
              <Line
                key={series.key}
                type="monotone"
                dataKey={series.key}
                name={series.label}
                stroke={theme.series[index]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </DashboardPanel>
  )
}

export default ActivityTrendChart
