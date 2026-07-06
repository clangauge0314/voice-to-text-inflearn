export const PACK_LABELS: Record<string, string> = {
  nano: 'Nano',
  starter: 'Starter',
  plus: 'Plus',
  standard: 'Standard',
  pro: 'Pro',
  power: 'Power',
}

export function formatChartDate(date: string) {
  const [, month, day] = date.split('-')
  return `${month}/${day}`
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatCurrency(amount: number) {
  return `${amount.toLocaleString('ko-KR')}원`
}

export function formatRevenueAxis(value: number) {
  if (value >= 10000) {
    return `${Math.round(value / 10000)}만`
  }
  if (value >= 1000) {
    return `${Math.round(value / 1000)}k`
  }
  return String(value)
}

export function getPackLabel(packId: string, fallback?: string) {
  return PACK_LABELS[packId] ?? fallback ?? packId
}
