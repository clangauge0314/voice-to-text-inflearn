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
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}
