import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-global-rules-selftest-'))
const previousHome = process.env.DSH_HOME
const previousProfile = process.env.DSH_PROFILE_DIR

process.env.DSH_HOME = tempRoot
delete process.env.DSH_PROFILE_DIR

let passed = 0
let total = 0

const PROMPT_HEADER = [
  'The user maintains standing rules for every session in DeepSeek Harness (panel: 全局规则).',
  'They are binding for every reply, in every session and every sub-agent.',
  'Apply them unless they conflict with safety requirements or clearly do not fit the current request.',
].join('\n')

try {
  const plugin = await import('../index.js')
  const {
    ROUTE_PREFIX,
    SECTION_NAME,
    SECTION_ORDER,
    STATE_VERSION,
    MAX_TEXT,
    MAX_RULES,
    MAX_BODY,
    readState,
  } = plugin

  const stateFile = path.join(tempRoot, 'rules', 'global.json')
  const backupFile = `${stateFile}.bak`

  let route
  let section
  const disposers = []

  const ctx = {
    effect(fn) {
      disposers.push(fn())
    },
    inject(dependencies, callback) {
      assert.deepEqual(dependencies, ['systemPrompt'])
      callback({
        systemPrompt: {
          section(definition) {
            section = definition
            return () => {}
          },
        },
        effect(fn) {
          fn()
        },
      })
    },
    webServer: {
      register(definition) {
        route = definition
        return () => {}
      },
    },
  }

  plugin.apply(ctx)

  function makeRequest(method, pathname, body) {
    const headers = {}
    if (body !== undefined) {
      headers['content-length'] = String(Buffer.byteLength(body, 'utf8'))
    }

    return {
      method,
      url: `${ROUTE_PREFIX}${pathname}`,
      headers,
      async *[Symbol.asyncIterator]() {
        if (body !== undefined) yield Buffer.from(body, 'utf8')
      },
    }
  }

  function makeResponse() {
    return {
      statusCode: 200,
      headers: {},
      body: '',
      ended: false,
      setHeader(key, value) {
        this.headers[key.toLowerCase()] = String(value)
      },
      getHeader(key) {
        return this.headers[key.toLowerCase()]
      },
      end(chunk) {
        if (chunk !== undefined) this.body += chunk
        this.ended = true
      },
    }
  }

  async function request(method, pathname, body) {
    const req = makeRequest(method, pathname, body)
    const res = makeResponse()
    await route.handler(req, res)

    assert.equal(res.ended, true, 'response should end')
    assert.equal(res.headers['content-type'], 'application/json; charset=utf-8')
    assert.equal(res.headers['cache-control'], 'no-store')

    return {
      status: res.statusCode,
      headers: res.headers,
      json: res.body === '' ? null : JSON.parse(res.body),
    }
  }

  // Writes a fixture straight into the state file and bumps the mtime so that
  // the plugin's mtime+size cache cannot serve a stale value.
  let fixtureTick = 0
  function writeFixture(value) {
    fs.mkdirSync(path.dirname(stateFile), { recursive: true })
    const raw = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
    fs.writeFileSync(stateFile, raw, 'utf8')
    fixtureTick += 1
    const stamp = new Date(Date.UTC(2030, 0, 1, 0, 0, 0, fixtureTick))
    fs.utimesSync(stateFile, stamp, stamp)
    return raw
  }

  function isoNow(value) {
    return typeof value === 'string' && new Date(value).toISOString() === value
  }

  function assertStateShape(state) {
    assert.deepEqual(
      Object.keys(state).sort(),
      ['enabled', 'rules', 'savedAt', 'version'],
      'v2 state shape',
    )
    assert.equal(state.version, STATE_VERSION)
    assert.equal(state.version, 2)
    assert.equal(typeof state.enabled, 'boolean')
    assert.ok(Array.isArray(state.rules))
    for (const rule of state.rules) {
      assert.deepEqual(
        Object.keys(rule).sort(),
        ['enabled', 'id', 'savedAt', 'text'],
        'v2 rule shape',
      )
      assert.equal(typeof rule.text, 'string')
      assert.equal(typeof rule.enabled, 'boolean')
      assert.ok(typeof rule.id === 'string' && rule.id.trim() !== '')
      assert.ok(rule.savedAt === null || typeof rule.savedAt === 'string')
    }
  }

  const tests = []
  function test(label, fn) {
    tests.push({ label, fn })
  }

  test('entry registers the prefix route and prompt section metadata', () => {
    assert.equal(route.kind, 'prefix')
    assert.equal(route.path, ROUTE_PREFIX)
    assert.equal(typeof route.handler, 'function')
    assert.equal(disposers.length, 1)
    assert.equal(section.name, SECTION_NAME)
    assert.equal(section.order, SECTION_ORDER)
    assert.equal(section.interpolate, false)
    assert.equal(typeof section.text, 'function')
  })

  test('GET returns the default v2 state before any save', async () => {
    const result = await request('GET', '/state')

    assert.equal(result.status, 200)
    assert.deepEqual(result.json, { version: 2, enabled: true, rules: [], savedAt: null })
    assertStateShape(result.json)
    assert.equal(fs.existsSync(stateFile), false)
  })

  test('first POST {rules} saves v2 on disk with order, ids and no .bak', async () => {
    const rules = [
      { id: 'r-alpha', text: 'RULE-A: prefer small, auditable changes.', enabled: true },
      { id: 'r-beta', text: 'RULE-B: answer in Chinese.', enabled: true },
    ]
    const result = await request('POST', '/state', JSON.stringify({ rules }))

    assert.equal(result.status, 200)
    assertStateShape(result.json)
    assert.equal(result.json.enabled, true)
    assert.equal(result.json.rules.length, 2)
    assert.deepEqual(result.json.rules.map((rule) => rule.id), ['r-alpha', 'r-beta'])
    assert.deepEqual(
      result.json.rules.map((rule) => rule.text),
      rules.map((rule) => rule.text),
    )
    assert.ok(isoNow(result.json.savedAt), 'state.savedAt is an ISO timestamp')
    assert.equal(fs.existsSync(stateFile), true)
    assert.equal(fs.existsSync(backupFile), false)

    const onDisk = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
    assert.equal(onDisk.version, 2)
    assert.deepEqual(onDisk.rules.map((rule) => rule.id), ['r-alpha', 'r-beta'])
  })

  test('second save edits, deletes and appends rules; keeps order and writes .bak', async () => {
    const previousRaw = fs.readFileSync(stateFile, 'utf8')
    const rules = [
      { id: 'r-beta', text: 'RULE-B (edited): answer in Chinese.', enabled: true },
      { id: 'r-gamma', text: 'RULE-C: no emojis.', enabled: false },
    ]
    const result = await request('POST', '/state', JSON.stringify({ rules }))

    assert.equal(result.status, 200)
    assert.deepEqual(result.json.rules.map((rule) => rule.id), ['r-beta', 'r-gamma'])
    assert.equal(result.json.rules[0].text, 'RULE-B (edited): answer in Chinese.')
    assert.equal(result.json.rules[1].enabled, false)
    assert.equal(fs.existsSync(backupFile), true)
    assert.equal(fs.readFileSync(backupFile, 'utf8'), previousRaw)
  })

  test('rule ids are generated when missing and deduplicated when repeated', async () => {
    const rules = [
      { text: 'no id at all' },
      { id: 'same-id', text: 'first with same id' },
      { id: 'same-id', text: 'second with same id' },
      { id: '   ', text: 'blank id' },
    ]
    const result = await request('POST', '/state', JSON.stringify({ rules }))

    assert.equal(result.status, 200)
    assert.equal(result.json.rules.length, 4)
    const ids = result.json.rules.map((rule) => rule.id)
    assert.equal(new Set(ids).size, 4, 'ids must be unique')
    assert.ok(ids[0].startsWith('r-'))
    assert.equal(ids[1], 'same-id')
    assert.notEqual(ids[2], 'same-id')
    assert.ok(ids[3].startsWith('r-'))
    assert.equal(result.json.rules[1].text, 'first with same id')
    assert.equal(result.json.rules[2].text, 'second with same id')
  })

  test('legacy {enabled, text} file migrates to exactly one rule without writing', async () => {
    const legacyText = '旧规则：始终用中文回答。\n第二行也不能丢。'
    const raw = writeFixture({ enabled: true, text: legacyText })

    const result = await request('GET', '/state')

    assert.equal(result.status, 200)
    assertStateShape(result.json)
    assert.equal(result.json.version, 2)
    assert.equal(result.json.enabled, true)
    assert.equal(result.json.rules.length, 1)
    assert.equal(result.json.rules[0].text, legacyText)
    assert.equal(result.json.rules[0].enabled, true)
    assert.equal(result.json.rules[0].savedAt, null)
    assert.ok(result.json.rules[0].id.startsWith('r-'))
    assert.equal(result.json.savedAt, null)
    assert.equal(fs.readFileSync(stateFile, 'utf8'), raw, 'GET must not rewrite the file')
  })

  test('legacy migration keeps disabled flag and maps blank text to an empty list', async () => {
    writeFixture({ enabled: false, text: 'still kept' })
    const kept = await request('GET', '/state')
    assert.equal(kept.json.enabled, false)
    assert.equal(kept.json.rules.length, 1)
    assert.equal(kept.json.rules[0].text, 'still kept')

    writeFixture({ enabled: true, text: '   \n  ' })
    const empty = await request('GET', '/state')
    assert.equal(empty.json.enabled, true)
    assert.deepEqual(empty.json.rules, [])
  })

  test('legacy file with both rules and text prefers rules', async () => {
    writeFixture({ enabled: true, text: 'legacy leftover', rules: [{ id: 'r-keep', text: 'v2 wins' }] })

    const result = await request('GET', '/state')

    assert.equal(result.json.rules.length, 1)
    assert.equal(result.json.rules[0].id, 'r-keep')
    assert.equal(result.json.rules[0].text, 'v2 wins')
  })

  test('malformed rule entries are tolerated', async () => {
    const rules = [
      { id: 123, text: 42, enabled: 'yes', savedAt: 7 },
      { id: 'r-ok', text: 'good rule', enabled: false, savedAt: '2026-01-01T00:00:00.000Z' },
      'not an object',
      null,
      { text: { nested: true }, enabled: 0 },
    ]
    const result = await request('POST', '/state', JSON.stringify({ rules }))

    assert.equal(result.status, 200)
    assert.equal(result.json.rules.length, 5)
    assert.deepEqual(
      result.json.rules.map((rule) => rule.text),
      ['', 'good rule', '', '', ''],
    )
    assert.deepEqual(
      result.json.rules.map((rule) => rule.enabled),
      [true, false, true, true, true],
    )
    assert.deepEqual(
      result.json.rules.map((rule) => rule.savedAt),
      [null, '2026-01-01T00:00:00.000Z', null, null, null],
    )
    assert.ok(result.json.rules[0].id.startsWith('r-'), 'bad id is regenerated')
    assert.equal(result.json.rules[1].id, 'r-ok')
  })

  test('master switch only changes enabled and keeps rules intact', async () => {
    const rules = [{ id: 'r-one', text: 'keep me', enabled: true }]
    await request('POST', '/state', JSON.stringify({ enabled: true, rules }))

    const result = await request('POST', '/state', JSON.stringify({ enabled: false }))

    assert.equal(result.status, 200)
    assert.equal(result.json.enabled, false)
    assert.deepEqual(result.json.rules.map((rule) => rule.id), ['r-one'])
    assert.equal(result.json.rules[0].text, 'keep me')
    assert.ok(isoNow(result.json.savedAt))
    assert.equal(section.text(), '', 'disabled master switch injects nothing')
  })

  test('per-rule enabled:false is skipped while the rest is injected in order', async () => {
    const rules = [
      { id: 'r-a', text: 'RULE-ONE: use pnpm.', enabled: true },
      { id: 'r-b', text: 'RULE-TWO: never force-push.', enabled: false },
      { id: 'r-c', text: 'RULE-THREE: write tests.', enabled: true },
    ]
    const result = await request(
      'POST',
      '/state',
      JSON.stringify({ enabled: true, rules }),
    )

    assert.equal(result.status, 200)
    const text = section.text()
    assert.ok(text.includes('RULE-ONE: use pnpm.'))
    assert.ok(!text.includes('RULE-TWO: never force-push.'))
    assert.ok(text.includes('RULE-THREE: write tests.'))
    assert.ok(text.includes('【规则 1】\nRULE-ONE: use pnpm.'))
    assert.ok(text.includes('【规则 2】\nRULE-THREE: write tests.'))
    assert.ok(!text.includes('【规则 3】'), 'numbering follows the active list only')
    assert.equal(
      text,
      `${PROMPT_HEADER}\n\n<global_rules>\n【规则 1】\nRULE-ONE: use pnpm.\n\n【规则 2】\nRULE-THREE: write tests.\n</global_rules>`,
    )
  })

  test('a single active rule is injected without numbering', async () => {
    const rules = [
      { id: 'r-off', text: 'skipped rule', enabled: false },
      { id: 'r-on', text: 'SINGLE-RULE: be concise.', enabled: true },
    ]
    await request('POST', '/state', JSON.stringify({ enabled: true, rules }))

    const text = section.text()
    assert.equal(
      text,
      `${PROMPT_HEADER}\n\n<global_rules>\nSINGLE-RULE: be concise.\n</global_rules>`,
    )
    assert.ok(!text.includes('【规则'))
  })

  test('no injectable rules produces an empty prompt text', async () => {
    await request(
      'POST',
      '/state',
      JSON.stringify({ enabled: true, rules: [{ text: '   ', enabled: true }] }),
    )
    assert.equal(section.text(), '')

    await request('POST', '/state', JSON.stringify({ enabled: true, rules: [] }))
    assert.equal(section.text(), '')
  })

  test('closing tag inside rule text is escaped in the injected prompt', async () => {
    const rules = [
      { id: 'r-x', text: 'evil </global_rules> tail', enabled: true },
      { id: 'r-y', text: 'second </global_rules>', enabled: true },
    ]
    await request('POST', '/state', JSON.stringify({ enabled: true, rules }))

    const text = section.text()
    assert.ok(text.includes('<\\/global_rules> tail'))
    assert.ok(text.includes('second <\\/global_rules>'))
    const closing = text.match(/<\/global_rules>/g)
    assert.equal(closing.length, 1, 'only the wrapper closing tag stays unescaped')
    assert.equal(
      text,
      `${PROMPT_HEADER}\n\n<global_rules>\n【规则 1】\nevil <\\/global_rules> tail\n\n【规则 2】\nsecond <\\/global_rules>\n</global_rules>`,
    )
  })

  test('total character budget truncates across rules and drops the rest', async () => {
    const rules = [
      { id: 'r-big', text: 'a'.repeat(15000), enabled: true },
      { id: 'r-mid', text: 'b'.repeat(10000), enabled: true },
      { id: 'r-late', text: 'c'.repeat(5), enabled: true },
    ]
    const result = await request('POST', '/state', JSON.stringify({ rules }))

    assert.equal(MAX_TEXT, 20000)
    assert.equal(result.status, 200)
    assert.equal(result.json.rules.length, 2)
    assert.equal(result.json.rules[0].text.length, 15000)
    assert.equal(result.json.rules[1].text.length, MAX_TEXT - 15000)
    assert.equal(result.json.rules[1].text, 'b'.repeat(MAX_TEXT - 15000))
    assert.ok(!result.json.rules.some((rule) => rule.id === 'r-late'))
    assert.equal(
      result.json.rules.reduce((sum, rule) => sum + rule.text.length, 0),
      MAX_TEXT,
    )
  })

  test('a single rule is truncated to the total budget too', async () => {
    const result = await request(
      'POST',
      '/state',
      JSON.stringify({ rules: [{ id: 'r-huge', text: 'x'.repeat(21000), enabled: true }] }),
    )

    assert.equal(result.status, 200)
    assert.equal(result.json.rules.length, 1)
    assert.equal(result.json.rules[0].text.length, MAX_TEXT)
    assert.equal(result.json.rules[0].text, 'x'.repeat(MAX_TEXT))
  })

  test('more than MAX_RULES rules are dropped beyond the limit', async () => {
    const rules = Array.from({ length: MAX_RULES + 25 }, (_, index) => ({
      id: `r-${index}`,
      text: `rule-${index}`,
      enabled: true,
    }))
    const result = await request('POST', '/state', JSON.stringify({ rules }))

    assert.equal(MAX_RULES, 200)
    assert.equal(result.status, 200)
    assert.equal(result.json.rules.length, MAX_RULES)
    assert.equal(result.json.rules[0].id, 'r-0')
    assert.equal(result.json.rules[MAX_RULES - 1].id, `r-${MAX_RULES - 1}`)
  })

  test('legacy client {text} replaces the whole list', async () => {
    await request(
      'POST',
      '/state',
      JSON.stringify({ enabled: true, rules: [{ id: 'r-old', text: 'old list', enabled: true }] }),
    )

    const result = await request('POST', '/state', JSON.stringify({ text: '旧客户端写入的一条' }))

    assert.equal(result.status, 200)
    assert.equal(result.json.rules.length, 1)
    assert.equal(result.json.rules[0].text, '旧客户端写入的一条')
    assert.equal(result.json.rules[0].enabled, true)
    assert.ok(result.json.rules[0].id.startsWith('r-'))
    assert.ok(isoNow(result.json.rules[0].savedAt))
    assert.ok(isoNow(result.json.savedAt))
    assert.equal(section.text(), `${PROMPT_HEADER}\n\n<global_rules>\n旧客户端写入的一条\n</global_rules>`)

    const cleared = await request('POST', '/state', JSON.stringify({ text: '   ' }))
    assert.equal(cleared.status, 200)
    assert.deepEqual(cleared.json.rules, [])
  })

  test('rules take precedence over text when both are present', async () => {
    const result = await request(
      'POST',
      '/state',
      JSON.stringify({ text: 'SHOULD-BE-IGNORED', rules: [{ id: 'r-win', text: 'RULES-WIN' }] }),
    )

    assert.equal(result.status, 200)
    assert.equal(result.json.rules.length, 1)
    assert.equal(result.json.rules[0].text, 'RULES-WIN')
    assert.ok(!JSON.stringify(result.json).includes('SHOULD-BE-IGNORED'))
  })

  test('wrongly typed patch fields leave rules and enabled untouched', async () => {
    const before = readState()
    const result = await request(
      'POST',
      '/state',
      JSON.stringify({ rules: 'nope', text: 42, enabled: 'nope' }),
    )

    assert.equal(result.status, 200)
    assert.equal(result.json.enabled, before.enabled)
    assert.deepEqual(result.json.rules, before.rules)
    assert.ok(isoNow(result.json.savedAt))
  })

  test('malformed JSON returns 400 and leaves state unchanged', async () => {
    const before = readState()
    const result = await request('POST', '/state', '{"rules": [{"text": "broken"')

    assert.equal(result.status, 400)
    assert.equal(typeof result.json.error, 'string')
    assert.deepEqual(readState(), before)
  })

  test('unknown action returns 404', async () => {
    const result = await request('GET', '/not-a-real-action')

    assert.equal(result.status, 404)
    assert.equal(typeof result.json.error, 'string')
  })

  test('PUT returns 405 with an Allow header', async () => {
    const result = await request('PUT', '/state')

    assert.equal(result.status, 405)
    assert.equal(result.headers.allow, 'GET, POST')
    assert.equal(typeof result.json.error, 'string')
  })

  test('an oversized request body returns 400', async () => {
    const body = 'x'.repeat(MAX_BODY + 1)
    const result = await request('POST', '/state', body)

    assert.equal(result.status, 400)
    assert.equal(typeof result.json.error, 'string')
  })

  test('the save stays atomic and leaves no temp file behind', async () => {
    await request(
      'POST',
      '/state',
      JSON.stringify({ rules: [{ id: 'r-atomic', text: 'atomic write', enabled: true }] }),
    )

    const names = fs.readdirSync(path.dirname(stateFile))
    assert.deepEqual(
      names.filter((name) => name.endsWith('.tmp')),
      [],
      'no leftover temp files',
    )
    assert.ok(names.includes('global.json'))
    assert.ok(names.includes('global.json.bak'))

    const raw = fs.readFileSync(stateFile, 'utf8')
    assert.ok(raw.endsWith('\n'))
    const onDisk = JSON.parse(raw)
    assert.equal(onDisk.version, 2)
    assert.equal(onDisk.rules.length, 1)
    assert.equal(onDisk.rules[0].id, 'r-atomic')
  })

  test('a corrupt state file falls back to defaults without throwing', async () => {
    writeFixture('{ this is not JSON')

    let direct
    assert.doesNotThrow(() => {
      direct = readState()
    })
    assert.deepEqual(direct, { version: 2, enabled: true, rules: [], savedAt: null })

    const result = await request('GET', '/state')
    assert.equal(result.status, 200)
    assert.deepEqual(result.json, { version: 2, enabled: true, rules: [], savedAt: null })
    assert.equal(section.text(), '')
  })

  total = tests.length
  for (const [index, testCase] of tests.entries()) {
    try {
      await testCase.fn()
    } catch (error) {
      console.error(`not ok ${index + 1} - ${testCase.label}`)
      throw error
    }
    passed += 1
    console.log(`ok ${index + 1} - ${testCase.label}`)
  }
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true })
  if (previousHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previousHome
  if (previousProfile === undefined) delete process.env.DSH_PROFILE_DIR
  else process.env.DSH_PROFILE_DIR = previousProfile
}

console.log(`SELFTEST PASS ${passed}/${total}`)
