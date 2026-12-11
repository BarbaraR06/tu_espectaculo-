const API_ROOT = 'https://api.github.com'

function config() {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env

  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
    throw new Error('Falta configurar GITHUB_TOKEN, GITHUB_OWNER o GITHUB_REPO en Vercel.')
  }

  return {
    token: GITHUB_TOKEN,
    owner: GITHUB_OWNER,
    repo: GITHUB_REPO,
    branch: process.env.GITHUB_BRANCH || 'main',
    eventsPath: process.env.GITHUB_EVENTS_PATH || 'src/data/eventos.json',
  }
}

function contentsUrl(path, branch, owner, repo) {
  const encodedPath = path.split('/').map(encodeURIComponent).join('/')
  return `${API_ROOT}/repos/${owner}/${repo}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`
}

async function githubRequest(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  const body = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(body.message || `GitHub respondió ${response.status}.`)
    error.status = response.status
    throw error
  }

  return body
}

export async function readEventsFile() {
  const settings = config()
  const url = contentsUrl(
    settings.eventsPath,
    settings.branch,
    settings.owner,
    settings.repo,
  )
  const file = await githubRequest(url, settings.token)
  const json = Buffer.from(file.content.replace(/\s/g, ''), 'base64').toString('utf8')
  const events = JSON.parse(json)

  if (!Array.isArray(events)) {
    throw new Error('El archivo de eventos no contiene una lista JSON.')
  }

  return { ...settings, sha: file.sha, events }
}

async function readFileSha(settings, path) {
  const url = contentsUrl(path, settings.branch, settings.owner, settings.repo)

  try {
    const file = await githubRequest(url, settings.token)
    return file.sha
  } catch (error) {
    if (error.status === 404) return undefined
    throw error
  }
}

async function saveImage(settings, event) {
  if (!event.image || !event.image.startsWith('data:image/')) return event

  const match = event.image.match(/^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/)
  if (!match) throw new Error(`El flyer de “${event.name}” debe ser PNG o JPG.`)

  const [, mime, base64] = match
  const bytes = Buffer.from(base64, 'base64')

  if (bytes.length > 1_000_000) {
    throw new Error(`El flyer de “${event.name}” supera 1 MB.`)
  }

  const safeId = event.id.replace(/[^a-zA-Z0-9_-]/g, '-')
  const extension = mime === 'png' ? 'png' : 'jpg'
  const path = `public/event-images/${safeId}.${extension}`
  const url = `https://api.github.com/repos/${settings.owner}/${settings.repo}/contents/${path
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`
  const sha = await readFileSha(settings, path)

  await githubRequest(url, settings.token, {
    method: 'PUT',
    body: JSON.stringify({
      message: `Guardar flyer para ${event.name}`,
      content: base64,
      branch: settings.branch,
      ...(sha ? { sha } : {}),
    }),
  })

  return { ...event, image: `/event-images/${safeId}.${extension}` }
}

export async function writeEventsFile(events) {
  const settings = config()
  const withUploadedImages = []

  for (const event of events) {
    withUploadedImages.push(await saveImage(settings, event))
  }

  const oldFile = await readEventsFile()
  const json = `${JSON.stringify(withUploadedImages, null, 2)}\n`

  if (Buffer.byteLength(json, 'utf8') > 900_000) {
    throw new Error('El JSON de eventos supera 900 KB. Reducí la cantidad o el tamaño de los flyers.')
  }

  const url = `https://api.github.com/repos/${settings.owner}/${settings.repo}/contents/${settings.eventsPath
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`

  try {
    await githubRequest(url, settings.token, {
      method: 'PUT',
      body: JSON.stringify({
        message: 'Actualizar agenda de eventos',
        content: Buffer.from(json, 'utf8').toString('base64'),
        branch: settings.branch,
        sha: oldFile.sha,
      }),
    })
  } catch (error) {
    if (error.status === 409 || error.status === 422) {
      error.status = 409
      error.message = 'El archivo cambió mientras se guardaba. Recargá la agenda e intentá de nuevo.'
    }
    throw error
  }

  return withUploadedImages
}