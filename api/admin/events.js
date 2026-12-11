import { hasAdminSession, isSameOrigin, sendJson } from '../_auth.js'
import { writeEventsFile } from '../_github.js'

const CATEGORIES = new Set([
  'Música',
  'Teatro',
  'Feria',
  'Gastronomía',
  'Cultura',
  'Deportes',
])

function validEvents(events) {
  if (!Array.isArray(events) || events.length > 1000) return false

  return events.every((event) =>
    event &&
    typeof event.id === 'string' &&
    event.id.length <= 120 &&
    typeof event.name === 'string' &&
    event.name.trim().length > 0 &&
    event.name.length <= 160 &&
    typeof event.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(event.date) &&
    typeof event.time === 'string' &&
    /^\d{2}:\d{2}$/.test(event.time) &&
    typeof event.place === 'string' &&
    event.place.trim().length > 0 &&
    event.place.length <= 200 &&
    CATEGORIES.has(event.category) &&
    typeof event.description === 'string' &&
    event.description.trim().length > 0 &&
    event.description.length <= 5000 &&
    (!event.address ||
      (typeof event.address === 'string' && event.address.length <= 300)) &&
    (!event.instagram ||
      (typeof event.instagram === 'string' && event.instagram.length <= 2000)) &&
    (!event.image ||
      (typeof event.image === 'string' && event.image.length <= 1_500_000))
  )
}

export default async function handler(req, res) {
  if (!['POST', 'PUT', 'DELETE'].includes(req.method)) {
    return sendJson(res, 405, { error: 'Método no permitido.' })
  }

  if (!isSameOrigin(req)) {
    return sendJson(res, 403, { error: 'Origen no permitido.' })
  }

  if (!hasAdminSession(req)) {
    return sendJson(res, 401, {
      error: 'La sesión venció. Iniciá sesión otra vez.',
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

  if (!validEvents(body?.events)) {
    return sendJson(res, 400, {
      error: 'Los datos de los eventos no son válidos.',
    })
  }

  try {
    const events = await writeEventsFile(body.events)
    return sendJson(res, 200, { saved: true, events })
  } catch (error) {
    console.error('No se pudieron guardar los eventos:', error)

    return sendJson(res, error.status === 409 ? 409 : 502, {
      error: error.status === 409
        ? error.message
        : 'No se pudo guardar en GitHub. Revisá el token, la rama y el archivo configurados.',
    })
  }
}