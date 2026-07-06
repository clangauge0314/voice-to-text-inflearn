/** @returns {'connected' | 'disconnected' | 'not_configured'} */
export async function getWhisperxHealthStatus() {
  const baseUrl = process.env.WHISPERX_API_URL?.replace(/\/$/, '')
  if (!baseUrl) return 'not_configured'

  for (const url of [`${baseUrl}/health`, `${baseUrl}/`]) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 5000)
      const res = await fetch(url, { method: 'GET', signal: controller.signal })
      clearTimeout(timer)
      if (res.ok) return 'connected'
    } catch {
      /* try next */
    }
  }

  return 'disconnected'
}
