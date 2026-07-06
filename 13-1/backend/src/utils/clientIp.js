export function normalizeIp(ip) {
  if (!ip) return ''
  const trimmed = String(ip).trim()
  if (trimmed.startsWith('::ffff:')) {
    return trimmed.slice(7)
  }
  return trimmed
}

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (forwarded) {
    const first = typeof forwarded === 'string' ? forwarded.split(',')[0] : forwarded[0]
    return normalizeIp(first)
  }
  return normalizeIp(req.ip)
}
