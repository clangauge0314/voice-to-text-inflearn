export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  if (minutes === 0) {
    return `${remainingSeconds}초`
  }

  if (remainingSeconds === 0) {
    return `${minutes}분`
  }

  return `${minutes}분 ${remainingSeconds}초`
}

export function formatCount(n: number, suffix: string): string {
  return `${n}${suffix}`
}

export function formatTimestamp(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00.0'
  }

  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = (seconds % 60).toFixed(1).padStart(4, '0')
  return `${minutes}:${remainingSeconds}`
}
