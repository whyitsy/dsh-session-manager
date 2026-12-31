/**
 * Host half of the Session Manager bundle.
 *
 * Lists hidden (subagent / side-conversation) and archived Sessions, and
 * permanently deletes requested Sessions through the workspace registry.
 * The route is same-origin JSON and admits only the owner peer.
 */
export const inject = ['webServer', 'workspaceRegistry', 'sessionQuery', 'agents']

const ROUTE = '/api/session-manager'
const SESSIONS_PATH = `${ROUTE}/sessions`
const DELETE_PATH = `${ROUTE}/delete`
const MAX_BODY_BYTES = 64 * 1024
const MAX_DELETE_IDS = 1000
const HIDDEN_ORIGINS = new Set(['subagent', 'side'])

class RequestError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

function sendJson(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value)
  res.end(body)
}

function sendError(res, status, code, message, headers) {
  sendJson(res, status, { error: message, code }, headers)
}

function sendMethodNotAllowed(res, allowed) {
  sendError(res, 405, 'method-not-allowed', `method not allowed; allowed: ${allowed.join(', ')}`, { allow: allowed.join(', ') })
}

function readJsonBody(req) {
  return new Promise((resolvePromise, reject) => {
    let settled = false
    let size = 0
    const chunks = []
    const fail = (error) => {
      if (settled) return
      settled = true
      reject(error)
    }
    req.on('data', (chunk) => {
      if (settled) return
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      size += buffer.length
      if (size > MAX_BODY_BYTES) {
        fail(new RequestError(413, 'body-too-large', 'request body is too large'))
        req.resume()
        return
      }
      chunks.push(buffer)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      const raw = Buffer.concat(chunks).toString('utf8')
      if (raw.trim() === '') {
        resolvePromise({})
        return
      }
      try {
        const value = JSON.parse(raw)
        if (value === null || typeof value !== 'object' || Array.isArray(value)) {
          reject(new RequestError(400, 'bad-request', 'request body must be a JSON object'))
          return
        }
        resolvePromise(value)
      } catch {
        reject(new RequestError(400, 'bad-request', 'request body must be valid JSON'))
      }
    })
    req.on('error', fail)
  })
}

function normalizeIds(value) {
  if (!Array.isArray(value)) throw new RequestError(400, 'bad-request', 'sessionIds must be an array')
  const seen = new Set()
  const ids = []
  for (const item of value) {
    if (typeof item !== 'string' || item.trim() === '') {
      throw new RequestError(400, 'bad-request', 'each session id must be a non-empty string')
    }
    if (!seen.has(item)) {
      seen.add(item)
      ids.push(item)
    }
  }
  if (ids.length === 0) throw new RequestError(400, 'bad-request', 'sessionIds must not be empty')
  if (ids.length > MAX_DELETE_IDS) {
    throw new RequestError(400, 'bad-request', `at most ${MAX_DELETE_IDS} sessions may be deleted in one request`)
  }
  return ids
}

function requireOwner(res, peer) {
  if (peer && peer.principal && peer.principal.kind === 'owner') return true
  sendError(res, 403, 'forbidden', 'owner access required')
  return false
}

function hiddenOrigin(header) {
  return HIDDEN_ORIGINS.has(header.origin)
}

function buildChildren(headers) {
  const children = new Map()
  for (const header of headers) {
    if (header.parentSession === undefined) continue
    if (header.origin !== 'subagent' && header.origin !== 'side') continue
    const list = children.get(header.parentSession)
    if (list === undefined) children.set(header.parentSession, [header.id])
    else if (!list.includes(header.id)) list.push(header.id)
  }
  return children
}

function descendantIds(rootId, children) {
  const collected = []
  const seen = new Set()
  const queue = [rootId]
  for (let index = 0; index < queue.length; index += 1) {
    for (const child of children.get(queue[index]) ?? []) {
      if (seen.has(child)) continue
      seen.add(child)
      collected.push(child)
      queue.push(child)
    }
  }
  return collected
}

function persistenceSupportsDeletion(ctx) {
  try {
    const persistence = ctx.get('sessionPersistence')
    if (persistence === undefined) return true
    return persistence.capabilities().delete !== false
  } catch {
    return true
  }
}

async function inspectSessionLog(ctx, sessionId) {
  try {
    const snapshot = await ctx.sessionQuery.readSession(sessionId);
    const events = Array.isArray(snapshot.events) ? snapshot.events : [];
    const blank = !events.some((event) => event.type === 'turn/start');
    let title = null;
    for (const event of events) {
      if (event.type !== 'subagent/descriptor') continue;
      const label = event.data && event.data.label;
      if (typeof label === 'string' && label.trim() !== '') {
        title = label.trim();
        break;
      }
    }
    if (title === null) {
      let start = 0;
      for (let index = events.length - 1; index >= 0; index -= 1) {
        if (events[index].type === 'session/end-seed') {
          start = index + 1;
          break;
        }
      }
      for (let index = start; index < events.length; index += 1) {
        const event = events[index];
        if (event.type !== 'user/message') continue;
        const content = event.data && Array.isArray(event.data.content) ? event.data.content : [];
        const text = content
          .filter((part) => part && part.type === 'text' && typeof part.text === 'string')
          .map((part) => part.text)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (text === '' || text.startsWith('<system-reminder>')) continue;
        const cleaned = text.replace(/^Agent\s+.+?\s+sent a message:\s*/i, '').trim();
        if (cleaned === '') continue;
        title = cleaned.length > 80 ? cleaned.slice(0, 80).trimEnd() + '…' : cleaned;
        break;
      }
    }
    return { title, blank };
  } catch {
    // A missing or unreadable log leaves the row untitled.
  }
  return { title: null, blank: false };
}

async function listRows(ctx, options = {}) {
  const records = await ctx.sessionQuery.listSessions()
  const headers = records.map((record) => record.header)
  const byId = new Map(headers.map((header) => [header.id, header]))
  const archived = new Set(ctx.workspaceRegistry.archivedSessionIds ?? [])
  const workspaces = ctx.workspaceRegistry.list()
  const workspaceBySession = new Map()
  for (const [workspaceOrder, workspace] of workspaces.entries()) {
    for (const sessionId of workspace.sessionIds) {
      workspaceBySession.set(sessionId, { id: workspace.id, title: workspace.title, order: workspaceOrder })
    }
  }
  const children = buildChildren(headers)
  const candidates = options.sessionId !== undefined
    ? records.filter((record) => record.header.id === options.sessionId)
    : options.all === true
      ? records
      : records.filter((record) => hiddenOrigin(record.header) || archived.has(record.header.id))
  const deleteSupported = persistenceSupportsDeletion(ctx)
  const titleIds = new Set()
  for (const record of candidates) {
    titleIds.add(record.header.id)
    if (record.header.parentSession !== undefined) titleIds.add(record.header.parentSession)
  }
  const titles = new Map()
  if (titleIds.size > 0) {
    const results = await ctx.sessionQuery.readTitleSnapshots([...titleIds])
    for (const result of results) {
      if (result.status !== 'fulfilled') continue
      const title = result.value && result.value.title && result.value.title.title
      if (typeof title === 'string' && title !== '') titles.set(result.sessionId, title)
    }
  }
  const blankIds = new Set()
  const untitled = candidates.filter((record) => !titles.has(record.header.id))
  if (untitled.length > 0) {
    const inspected = await Promise.all(untitled.map(async (record) => (
      [record.header.id, await inspectSessionLog(ctx, record.header.id)]
    )))
    for (const [sessionId, info] of inspected) {
      if (typeof info.title === 'string' && info.title !== '') titles.set(sessionId, info.title)
      if (info.blank) blankIds.add(sessionId)
    }
  }
  const rows = candidates.map((record) => {
    const header = record.header
    const parent = header.parentSession === undefined ? undefined : byId.get(header.parentSession)
    const workspace = workspaceBySession.get(header.id)
    let blockedReason = null
    if (header.origin === 'subagent' && header.parentSession !== undefined && parent !== undefined) {
      blockedReason = 'creator'
    } else if (!deleteSupported) {
      blockedReason = 'unsupported'
    }
    const running = ctx.agents.get(header.id)?.status === 'running'
    return {
      sessionId: header.id,
      title: titles.get(header.id) ?? null,
      blank: blankIds.has(header.id),
      origin: header.origin ?? null,
      hidden: hiddenOrigin(header),
      archived: archived.has(header.id),
      parentSessionId: header.parentSession ?? null,
      parentTitle: header.parentSession === undefined ? null : (titles.get(header.parentSession) ?? null),
      parentExists: parent !== undefined,
      workspaceId: workspace?.id ?? null,
      workspaceTitle: workspace?.title ?? null,
      workspaceOrder: workspace?.order ?? null,
      running,
      createdAt: typeof header.createdAt === 'number' ? header.createdAt : null,
      descendantCount: descendantIds(header.id, children).length,
      deletable: blockedReason === null,
      blockedReason,
    }
  })
  rows.sort((left, right) => (right.createdAt ?? 0) - (left.createdAt ?? 0))
  return { sessions: rows, deleteSupported }
}

function mapDeleteError(error) {
  const name = error && error.name
  if (name === 'WorkspaceSessionDeleteOriginError') {
    return { code: 'creator', message: 'a subagent session is deleted only with the session that created it' }
  }
  if (name === 'WorkspaceSessionDeleteUnsupportedError') {
    return { code: 'unsupported', message: 'session persistence does not support deletion' }
  }
  if (name === 'WorkspaceSessionReleaseTimeoutError') {
    return { code: 'release-timeout', message: 'the session was still held and could not be released in time' }
  }
  if (name === 'WorkspaceSessionDeleteFailedError') {
    return { code: 'failed', message: 'some session history could not be removed', remainingSessionIds: error.remainingSessionIds ?? [] }
  }
  if (name === 'WorkspaceUnknownSessionError') {
    return { code: 'not-found', message: 'session not found or already deleted' }
  }
  if (name === 'SessionAlreadyOwnedError') {
    return { code: 'owned', message: 'another process holds the session' }
  }
  return { code: 'failed', message: error && error.message ? String(error.message) : 'delete failed' }
}

async function deleteRows(ctx, ids) {
  const results = []
  const removed = new Set()
  for (const id of ids) {
    if (removed.has(id)) {
      results.push({ sessionId: id, skipped: true })
      continue
    }
    try {
      const deleted = await ctx.workspaceRegistry.deleteSession(id)
      for (const member of deleted) removed.add(member)
      results.push({ sessionId: id, deleted: [...deleted] })
    } catch (error) {
      results.push({ sessionId: id, error: mapDeleteError(error) })
    }
  }
  return results
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: ROUTE,
    auth: 'required',
    handler: async (req, res, peer) => {
      if (!requireOwner(res, peer)) return
      const method = String(req.method ?? 'GET').toUpperCase()
      let url
      try {
        url = new URL(String(req.url ?? '/'), 'http://localhost')
      } catch {
        sendError(res, 400, 'bad-request', 'invalid request URL')
        return
      }
      const pathname = url.pathname

      if (pathname === SESSIONS_PATH) {
        if (method !== 'GET') {
          sendMethodNotAllowed(res, ['GET'])
          return
        }
        try {
          const sessionId = url.searchParams.get('sessionId') ?? undefined
          const all = url.searchParams.get('all') === '1'
          sendJson(res, 200, await listRows(ctx, {
            ...(sessionId === undefined || sessionId === '' ? {} : { sessionId }),
            ...(all ? { all: true } : {}),
          }))
        } catch (error) {
          ctx.logger?.warn?.(`session-manager: listing sessions failed: ${String(error)}`)
          sendError(res, 500, 'internal', 'could not list sessions')
        }
        return
      }

      if (pathname === DELETE_PATH) {
        if (method !== 'POST') {
          sendMethodNotAllowed(res, ['POST'])
          return
        }
        const essence = String(req.headers['content-type'] ?? '').split(';', 1)[0].trim().toLowerCase()
        if (essence !== 'application/json') {
          sendError(res, 415, 'bad-request', 'content-type must be application/json')
          return
        }
        try {
          const body = await readJsonBody(req)
          const ids = normalizeIds(body.sessionIds)
          sendJson(res, 200, { results: await deleteRows(ctx, ids) })
        } catch (error) {
          if (error instanceof RequestError) {
            sendError(res, error.status, error.code, error.message)
          } else {
            ctx.logger?.warn?.(`session-manager: deleting sessions failed: ${String(error)}`)
            sendError(res, 500, 'internal', 'could not delete sessions')
          }
        }
        return
      }

      sendError(res, 404, 'not-found', 'not found')
    },
  }), 'session-manager: API')
  ctx.on('workspace/session-deleted', ({ sessionIds }) => {
    if (!Array.isArray(sessionIds)) return
    for (const sessionId of sessionIds) ctx.emit('api-session/removed', sessionId)
  })
}
