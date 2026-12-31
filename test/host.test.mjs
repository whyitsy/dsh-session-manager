import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { apply } from '../index.js'

function mockResponse() {
  const response = {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(name, value) { this.headers[name] = value },
    end(chunk) { this.body += chunk ?? '' },
  }
  return response
}

function request(method, url, body, headers = {}) {
  const req = body === undefined ? Readable.from([]) : Readable.from([Buffer.from(JSON.stringify(body))])
  req.method = method
  req.url = url
  req.headers = headers
  return req
}

function createHarness() {
  const headers = [
    { id: 'root', cwd: '/project', createdAt: 1 },
    { id: 'sub1', cwd: '/project', createdAt: 30, origin: 'subagent', parentSession: 'root' },
    { id: 'side1', cwd: '/project', createdAt: 20, origin: 'side', parentSession: 'root' },
    { id: 'sub2', cwd: '/project', createdAt: 10, origin: 'subagent', parentSession: 'missing', delegationDepth: 1 },
    { id: 'sub3', cwd: '/project', createdAt: 15, origin: 'subagent', parentSession: 'root', delegationDepth: 1 },
    { id: 'arch', cwd: '/project', createdAt: 0 },
    { id: 'empty', cwd: '/project', createdAt: 5 },
  ]
  const titles = new Map([
    ['root', 'Root session'],
    ['sub1', 'Subagent task'],
    ['side1', 'Side chat'],
    ['sub2', 'Orphan task'],
    ['arch', 'Old work'],
  ])
  const agents = new Map([['side1', { status: 'running' }]])
  const deleteBlocked = new Set(['sub1'])
  const deleted = []
  const emitted = []
  const listeners = new Map()
  let route
  const ctx = {
    webServer: { register(value) { route = value; return () => {} } },
    effect(fn) { fn() },
    on(name, listener) {
      const list = listeners.get(name) ?? []
      list.push(listener)
      listeners.set(name, list)
      return () => {}
    },
    emit(name, ...args) {
      emitted.push({ name, args })
      for (const listener of listeners.get(name) ?? []) listener(...args)
    },
    get() { return undefined },
    logger: { warn() {} },
    workspaceRegistry: {
      archivedSessionIds: ['arch'],
      list() {
        return [{ id: 'w1', title: 'Project', sessionIds: ['root', 'sub1', 'side1', 'arch'] }]
      },
      async deleteSession(id) {
        if (deleteBlocked.has(id)) {
          const error = new Error('cannot delete a subagent with a living creator')
          error.name = 'WorkspaceSessionDeleteOriginError'
          throw error
        }
        if (!headers.some((header) => header.id === id)) {
          const error = new Error('unknown session')
          error.name = 'WorkspaceUnknownSessionError'
          throw error
        }
        deleted.push(id)
        return [id]
      },
    },
    sessionQuery: {
      async listSessions() { return headers.map((header) => ({ header, live: false, persisted: true })) },
      async readTitleSnapshots(ids) {
        return ids.map((sessionId) => ({
          sessionId,
          status: 'fulfilled',
          value: { session: headers.find((header) => header.id === sessionId), ...(titles.has(sessionId) ? { title: { title: titles.get(sessionId) } } : {}) },
        }))
      },
      async readSession(sessionId) {
        return {
          events: sessionId === 'sub3'
            ? [{ type: 'subagent/descriptor', data: { label: 'Review UI' } }, { type: 'turn/start' }]
            : [],
        }
      },
    },
    agents: { get(id) { return agents.get(id) } },
  }
  apply(ctx)
  return { route, deleted, emitted, emit: (name, payload) => ctx.emit(name, payload) }
}

async function call(route, method, path, body, peer = { principal: { kind: 'owner' } }) {
  const req = request(method, path, body, body === undefined ? {} : { 'content-type': 'application/json' })
  const res = mockResponse()
  await route.handler(req, res, peer)
  return { status: res.statusCode, json: JSON.parse(res.body || '{}') }
}

const harness = createHarness()
const listed = await call(harness.route, 'GET', '/api/session-manager/sessions')
assert.equal(listed.status, 200)
const rows = new Map(listed.json.sessions.map((row) => [row.sessionId, row]))
assert.deepEqual([...rows.keys()].sort(), ['arch', 'side1', 'sub1', 'sub2', 'sub3'])
assert.equal(rows.get('root'), undefined)
assert.equal(rows.get('sub1').blockedReason, 'creator')
assert.equal(rows.get('sub1').deletable, false)
assert.equal(rows.get('sub1').parentTitle, 'Root session')
assert.equal(rows.get('side1').deletable, true)
assert.equal(rows.get('side1').running, true)
assert.equal(rows.get('side1').workspaceTitle, 'Project')
assert.equal(rows.get('sub2').deletable, true)
assert.equal(rows.get('sub2').parentExists, false)
assert.equal(rows.get('arch').archived, true)
assert.equal(rows.get('sub3').title, 'Review UI')
assert.equal(rows.get('sub3').blank, false)
assert.equal(listed.json.deleteSupported, true)

const lookedUp = await call(harness.route, 'GET', '/api/session-manager/sessions?sessionId=root')
assert.equal(lookedUp.status, 200)
assert.equal(lookedUp.json.sessions.length, 1)
assert.equal(lookedUp.json.sessions[0].sessionId, 'root')
assert.equal(lookedUp.json.sessions[0].username, undefined)

const all = await call(harness.route, 'GET', '/api/session-manager/sessions?all=1')
assert.equal(all.status, 200)
assert.equal(all.json.sessions.length, 7)
assert.equal(all.json.sessions.find((row) => row.sessionId === 'empty').blank, true)
assert.equal(all.json.sessions.find((row) => row.sessionId === 'empty').title, null)

const forbidden = await call(harness.route, 'GET', '/api/session-manager/sessions', undefined, { principal: { kind: 'viewer' } })
assert.equal(forbidden.status, 403)

const removed = await call(harness.route, 'POST', '/api/session-manager/delete', { sessionIds: ['side1', 'sub1', 'unknown', 'side1'] })
assert.equal(removed.status, 200)
assert.deepEqual(removed.json.results[0], { sessionId: 'side1', deleted: ['side1'] })
assert.equal(removed.json.results[1].error.code, 'creator')
assert.equal(removed.json.results[2].error.code, 'not-found')
assert.equal(removed.json.results.length, 3)
assert.deepEqual(harness.deleted, ['side1'])

harness.emit('workspace/session-deleted', { sessionIds: ['side1', 'sub3'] })
assert.deepEqual(harness.emitted.filter((event) => event.name === 'api-session/removed').map((event) => event.args[0]), ['side1', 'sub3'])

const bad = await call(harness.route, 'POST', '/api/session-manager/delete', { sessionIds: [] })
assert.equal(bad.status, 400)
assert.equal(bad.json.code, 'bad-request')

console.log('host tests passed')
