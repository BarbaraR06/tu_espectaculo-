import crypto from 'node:crypto'

const COOKIE_NAME = 'qh_admin_session'
const SESSION_SECONDS = 60 * 60 * 8

export function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export function isSameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return false
  const host = req.headers['x-forwarded-host'] || req.headers.host
  const localHost = typeof host === 'string' && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
  const proto = req.headers['x-forwarded-proto'] || (localHost ? 'http' : 'https')
  return origin === `${proto}://${host}`
}

function cookieValue(req, name) {
  const header = req.headers.cookie || ''
  for (const item of header.split(';')) {
    const [key, ...value] = item.trim().split('=')
    if (key === name) return value.join('=')
  }
  return ''
}

function signature(payload) {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) throw new Error('Falta configurar ADMIN_SESSION_SECRET.')
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url')
}

function safeEqual(left, right) {
  const a = Buffer.from(String(left))
  const b = Buffer.from(String(right))
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function createSessionCookie() {
  const payload = Buffer.from(JSON.stringify({
    exp: Date.now() + SESSION_SECONDS * 1000,
  })).toString('base64url')
  const value = `${payload}.${signature(payload)}`
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_SECONDS}${secure}`
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
}

export function hasAdminSession(req) {
  try {
    const value = cookieValue(req, COOKIE_NAME)
    const [payload, receivedSignature] = value.split('.')
    if (!payload || !receivedSignature || !safeEqual(signature(payload), receivedSignature)) {
      return false
    }
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return Number.isFinite(session.exp) && session.exp > Date.now()
  } catch {
    return false
  }
}

export function safeCredentialMatch(received, expected) {
  if (typeof received !== 'string' || typeof expected !== 'string') return false
  return safeEqual(received, expected)
}