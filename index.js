import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

export const name = '@local/dsh-global-rules'
export const inject = ['webServer']

export const ROUTE_PREFIX = '/global-rules/api'
export const SECTION_NAME = 'user:global-rules'
export const SECTION_ORDER = 1
export const STATE_VERSION = 2
export const MAX_TEXT = 20000
export const MAX_RULES = 200
export const MAX_BODY = 1_100_000

const API_STATE_PATH = `${ROUTE_PREFIX}/state`
const PROMPT_HEADER = [
  'The user maintains standing rules for every session in DeepSeek Harness (panel: 全局规则).',
  'They are binding for every reply, in every session and every sub-agent.',
  'Apply them unless they conflict with safety requirements or clearly do not fit the current request.',
].join('\n')

let cache = null

function envPath(key) {
  const value = process.env[key]
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

export function dshHome() {
  const explicit = envPath('DSH_HOME')
  if (explicit) return path.resolve(explicit)

  const profileDir = envPath('DSH_PROFILE_DIR')
  if (profileDir) {
    const parent = path.dirname(path.resolve(profileDir))
    return path.basename(parent).toLowerCase() === 'profiles'
      ? path.dirname(parent)
      : parent
  }

  return path.join(os.homedir(), '.dsh')
}

export function statePath() {
  return path.join(dshHome(), 'rules', 'global.json')
}

function defaultState() {
  return { version: STATE_VERSION, enabled: true, rules: [], savedAt: null }
}

function newRuleId() {
  return `r-${randomUUID()}`
}

function normalizeRule(value, seen) {
  const source = value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value
    : {}

  const text = typeof source.text === 'string' ? source.text : ''
  const enabled = typeof source.enabled === 'boolean' ? source.enabled : true
  const savedAt = typeof source.savedAt === 'string' && source.savedAt.length > 0
    ? source.savedAt
    : null

  let id = typeof source.id === 'string' && source.id.trim() !== ''
    ? source.id
    : newRuleId()
  while (seen.has(id)) id = newRuleId()
  seen.add(id)

  return { id, text, enabled, savedAt }
}

// Keeps array order, enforces the rule count and the total character budget:
// the last rule that still fits is truncated, rules after the exhausted budget are dropped.
function clampRules(rules) {
  const kept = []
  let budget = MAX_TEXT

  for (const rule of rules) {
    if (kept.length >= MAX_RULES) break
    if (budget <= 0) break

    const text = rule.text.length > budget ? rule.text.slice(0, budget) : rule.text
    budget -= text.length
    kept.push({ id: rule.id, text, enabled: rule.enabled, savedAt: rule.savedAt })
  }

  return kept
}

export function normalize(value) {
  const source = value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value
    : {}

  const seen = new Set()
  let rawRules

  if (Array.isArray(source.rules)) {
    rawRules = source.rules.map((rule) => normalizeRule(rule, seen))
  } else if (typeof source.text === 'string') {
    // Legacy v1 shape ({ enabled, text }): one rule, without losing the content.
    rawRules = source.text.trim() === ''
      ? []
      : [normalizeRule({ text: source.text }, seen)]
  } else {
    rawRules = []
  }

  return {
    version: STATE_VERSION,
    enabled: typeof source.enabled === 'boolean' ? source.enabled : true,
    rules: clampRules(rawRules),
    savedAt: typeof source.savedAt === 'string' && source.savedAt.length > 0
      ? source.savedAt
      : null,
  }
}

function copyState(state) {
  return {
    version: STATE_VERSION,
    enabled: state.enabled,
    rules: state.rules.map((rule) => ({ ...rule })),
    savedAt: state.savedAt,
  }
}

export function readState() {
  const file = statePath()
  let stats

  try {
    stats = fs.statSync(file)
  } catch {
    cache = null
    return defaultState()
  }

  if (
    cache !== null
    && cache.file === file
    && cache.mtimeMs === stats.mtimeMs
    && cache.size === stats.size
  ) {
    return copyState(cache.state)
  }

  let state
  try {
    state = normalize(JSON.parse(fs.readFileSync(file, 'utf8')))
  } catch {
    cache = null
    return defaultState()
  }

  cache = {
    file,
    mtimeMs: stats.mtimeMs,
    size: stats.size,
    state,
  }
  return copyState(state)
}

export function writeState(value) {
  const state = normalize(value)
  const file = statePath()
  const dir = path.dirname(file)

  fs.mkdirSync(dir, { recursive: true })

  if (fs.existsSync(file)) {
    fs.copyFileSync(file, `${file}.bak`)
  }

  const tmp = `${file}.${process.pid}.tmp`
  try {
    fs.writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
    fs.renameSync(tmp, file)
  } catch (error) {
    try {
      fs.unlinkSync(tmp)
    } catch {
      // Ignore cleanup failures and surface the original write error.
    }
    throw error
  }

  try {
    const stats = fs.statSync(file)
    cache = {
      file,
      mtimeMs: stats.mtimeMs,
      size: stats.size,
      state,
    }
  } catch {
    cache = null
  }

  return copyState(state)
}

function escapeClosingTag(text) {
  return text.replace(/<\/global_rules>/gi, '<\\/global_rules>')
}

export function promptText() {
  const state = readState()
  if (!state.enabled) return ''

  const active = state.rules.filter((rule) => rule.enabled === true && rule.text.trim() !== '')
  if (active.length === 0) return ''

  const blocks = active.length === 1
    ? [escapeClosingTag(active[0].text)]
    : active.map((rule, index) => `【规则 ${index + 1}】\n${escapeClosingTag(rule.text)}`)

  return `${PROMPT_HEADER}\n\n<global_rules>\n${blocks.join('\n\n')}\n</global_rules>`
}

function mergeState(current, patch) {
  const now = new Date().toISOString()
  const enabled = typeof patch.enabled === 'boolean' ? patch.enabled : current.enabled

  let rawRules
  if (Array.isArray(patch.rules)) {
    rawRules = patch.rules
  } else if (typeof patch.text === 'string') {
    // Legacy v1 client ({ text }): replace the whole list with this single rule.
    rawRules = patch.text.trim() === ''
      ? []
      : [{ text: patch.text, enabled: true, savedAt: now }]
  } else {
    rawRules = current.rules
  }

  return normalize({ version: STATE_VERSION, enabled, rules: rawRules, savedAt: now })
}

function pathnameOf(rawUrl) {
  try {
    return new URL(
      typeof rawUrl === 'string' && rawUrl !== '' ? rawUrl : '/',
      'http://localhost',
    ).pathname
  } catch {
    return null
  }
}

function isStatePath(pathname) {
  return pathname === API_STATE_PATH
    || pathname === `${API_STATE_PATH}/`
    || pathname === '/state'
    || pathname === '/state/'
}

function bodyTooLarge() {
  const error = new Error('request body too large')
  error.code = 'BODY_TOO_LARGE'
  return error
}

async function readRequestBody(req) {
  const headers = req?.headers
  const declared = headers?.['content-length'] ?? headers?.['Content-Length']
  if (declared !== undefined) {
    const length = Number(declared)
    if (Number.isFinite(length) && length > MAX_BODY) throw bodyTooLarge()
  }

  if (!req || typeof req[Symbol.asyncIterator] !== 'function') {
    throw new Error('request body is not readable')
  }

  const chunks = []
  let total = 0

  for await (const chunk of req) {
    const buffer = typeof chunk === 'string'
      ? Buffer.from(chunk, 'utf8')
      : Buffer.from(chunk)
    total += buffer.length
    if (total > MAX_BODY) {
      if (typeof req.resume === 'function') req.resume()
      throw bodyTooLarge()
    }
    chunks.push(buffer)
  }

  return Buffer.concat(chunks, total).toString('utf8')
}

function sendJson(res, statusCode, payload, allow) {
  const body = JSON.stringify(payload)
  res.statusCode = statusCode
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  if (allow !== undefined) res.setHeader('allow', allow)
  res.setHeader('content-length', Buffer.byteLength(body))
  res.end(body)
}

function sendInternalError(res) {
  if (!res || res.writableEnded) return
  if (res.headersSent) {
    try {
      res.end()
    } catch {
      // The socket is already gone.
    }
    return
  }
  try {
    sendJson(res, 500, { error: 'internal error' })
  } catch {
    // The socket is already gone.
  }
}

export async function handleRoute(req, res) {
  try {
    const method = String(req?.method ?? '').toUpperCase()
    const pathname = pathnameOf(req?.url)

    if (!isStatePath(pathname)) {
      sendJson(res, 404, { error: 'unknown action' })
      return
    }

    if (method !== 'GET' && method !== 'POST') {
      sendJson(res, 405, { error: 'method not allowed' }, 'GET, POST')
      return
    }

    if (method === 'GET') {
      sendJson(res, 200, readState())
      return
    }

    let raw
    try {
      raw = await readRequestBody(req)
    } catch (error) {
      if (error?.code === 'BODY_TOO_LARGE') {
        sendJson(res, 400, { error: 'request body too large' })
      } else {
        sendJson(res, 400, { error: 'failed to read request body' })
      }
      return
    }

    let patch
    try {
      patch = JSON.parse(raw.replace(/^\uFEFF/, ''))
    } catch {
      sendJson(res, 400, { error: 'invalid JSON body' })
      return
    }

    if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) {
      sendJson(res, 400, { error: 'request body must be a JSON object' })
      return
    }

    const merged = mergeState(readState(), patch)

    let saved
    try {
      saved = writeState(merged)
    } catch {
      sendJson(res, 500, { error: 'failed to save rules' })
      return
    }

    sendJson(res, 200, saved)
  } catch {
    sendInternalError(res)
  }
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({ kind: 'prefix', path: ROUTE_PREFIX, handler: handleRoute }), 'global-rules: api')
  ctx.inject(['systemPrompt'], (services) => {
    const mount = () => services.systemPrompt.section({
      name: SECTION_NAME,
      order: SECTION_ORDER,
      interpolate: false,
      text: () => promptText(),
    })
    if (typeof services.effect === 'function') services.effect(mount)
    else mount()
  })
}
