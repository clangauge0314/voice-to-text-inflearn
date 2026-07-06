import type { AdminRecentPayment } from '../../../lib/adminApi'
import { useIsMobile } from '../../../hooks/useMediaQuery'
import DashboardPanel from './DashboardPanel'
import { formatCurrency, formatDateTime } from './formatters'

interface RecentPaymentsTableProps {
  payments: AdminRecentPayment[]
}

const RecentPaymentsTable = ({ payments }: RecentPaymentsTableProps) => {
  const isMobile = useIsMobile()

  return (
    <DashboardPanel title="최근 결제" description="최근 5건">
      {payments.length === 0 ? (
        <p className="py-8 text-center text-sm text-black/45 dark:text-white/45">결제 내역이 없습니다.</p>
      ) : isMobile ? (
        <ul className="space-y-3">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className="rounded-md border border-black/10 bg-white p-3 text-sm text-black dark:border-white/10 dark:bg-black dark:text-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{payment.packLabel}</p>
                  <p className="mt-1 text-black/60 dark:text-white/60">{payment.orderName}</p>
                </div>
                <p className="shrink-0 font-medium">{formatCurrency(payment.amount)}</p>
              </div>
              <p className="mt-2 text-black/60 dark:text-white/60">
                {payment.userName ?? '알 수 없음'}
                {payment.userEmail ? ` · ${payment.userEmail}` : ''}
              </p>
              <p className="mt-2 text-xs text-black/45 dark:text-white/45">
                {payment.paidAt ? formatDateTime(payment.paidAt) : '-'}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 text-black/45 dark:border-white/10 dark:text-white/45">
                <th className="pb-3 pr-4 font-medium">패키지</th>
                <th className="pb-3 pr-4 font-medium">주문명</th>
                <th className="pb-3 pr-4 font-medium">유저</th>
                <th className="pb-3 pr-4 font-medium">금액</th>
                <th className="pb-3 font-medium">결제일</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b border-black/10 last:border-0 dark:border-white/10">
                  <td className="py-3 pr-4 font-medium text-black dark:text-white">{payment.packLabel}</td>
                  <td className="py-3 pr-4 text-black/60 dark:text-white/60">{payment.orderName}</td>
                  <td className="py-3 pr-4 text-black/60 dark:text-white/60">
                    <div>{payment.userName ?? '알 수 없음'}</div>
                    {payment.userEmail ? (
                      <div className="text-xs text-black/45 dark:text-white/45">{payment.userEmail}</div>
                    ) : null}
                  </td>
                  <td className="py-3 pr-4 text-black dark:text-white">{formatCurrency(payment.amount)}</td>
                  <td className="py-3 text-black/45 dark:text-white/45">
                    {payment.paidAt ? formatDateTime(payment.paidAt) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardPanel>
  )
}

export default RecentPaymentsTable
