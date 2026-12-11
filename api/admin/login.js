import {
  createSessionCookie,
  isSameOrigin,
  safeCredentialMatch,
  sendJson,
} from '../_auth.js'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Método no permitido.' })
  }
  if (!isSameOrigin(req)) {
    return sendJson(res, 403, { error: 'Origen no permitido.' })
  }

  const username = process.env.ADMIN_USERNAME
  const password = process.env.ADMIN_PASSWORD

  if (!username || !password || !process.env.ADMIN_SESSION_SECRET) {
    return sendJson(res, 503, {
      error: 'El acceso de administrador todavía no está configurado.',
    })
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      body = {}
    }
  }

  if (
    !safeCredentialMatch(body?.username, username) ||
    !safeCredentialMatch(body?.password, password)
  ) {
    return sendJson(res, 401, { error: 'Usuario o contraseña incorrectos.' })
  }

  try {
    res.setHeader('Set-Cookie', createSessionCookie())
    return sendJson(res, 200, { authenticated: true })
  } catch (error) {
    console.error('No se pudo crear la sesión:', error)
    return sendJson(res, 503, {
      error: 'No se pudo iniciar sesión. Revisá la configuración.',
    })
  }
}