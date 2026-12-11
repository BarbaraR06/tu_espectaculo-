import { hasAdminSession, sendJson } from '../_auth.js'

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Método no permitido.' })
  }
  return sendJson(res, 200, {
    authenticated: hasAdminSession(req),
  })
}