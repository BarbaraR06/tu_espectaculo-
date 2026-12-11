import { clearSessionCookie, isSameOrigin, sendJson } from '../_auth.js'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Método no permitido.' })
  }
  if (!isSameOrigin(req)) {
    return sendJson(res, 403, { error: 'Origen no permitido.' })
  }

  res.setHeader('Set-Cookie', clearSessionCookie())
  return sendJson(res, 200, { authenticated: false })
}