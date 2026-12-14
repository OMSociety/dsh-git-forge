#!/usr/bin/env node
/**
 * Offline smoke tests (no network, no DSH process).
 * Run: node scripts/smoke-test.mjs
 */
import assert from 'node:assert/strict'
import childProcess, { execFileSync } from 'node:child_process'
import { syncBuiltinESMExports } from 'node:module'
import fs, { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import { test } from 'node:test'
import { normalizeProjectKey, isPathInsideRoots } from '../lib/shared/path.js'
import {
  publicAccount,
  modelAccountSummary,
  assertNoSecretFields,
  normalizeGitHost,
  normalizeApiBase,
} from '../lib/shared/account-summary.js'
import {
  hostFromGitUrl,
  extractGitTargets,
  classifyGitWriteCommand,
  evaluatePushPolicy,
} from '../lib/shared/git-policy.js'
import { selectTokenAccountForHost } from '../lib/shared/credential-select.js'
import { guessPushRemoteName } from '../lib/shared/remote-resolve.js'
import { packProblems } from './check-pack.mjs'
const temp = mkdtempSync(join(tmpdir(), 'forge-test-'))
process.env.DSH_HOME = temp
process.env.HOME = temp
process.env.XDG_CONFIG_HOME = join(temp, 'xdg')
delete process.env.GIT_CONFIG_GLOBAL
process.env.GIT_CONFIG_NOSYSTEM = '1'
const { createApiHandler, inject, apply } = await import('../lib/index.js')
process.on('exit', () => rmSync(temp, { recursive: true, force: true }))
import {
  parseCredentialInput,
  resolveHelperProjectKey,
} from './git-credential-dsh-git-forge.mjs'

test('normalizeProjectKey', () => {
  const key = normalizeProjectKey('/workspace/DSH-plugin/')
  assert.equal(key, normalizeProjectKey('/workspace/DSH-plugin'))
  assert.ok(!key.endsWith('/') && !key.endsWith('\\'), 'no trailing separator')
  assert.equal(normalizeProjectKey(''), '')
})

test('normalizeProjectKey resolves real paths idempotently', () => {
  const key = normalizeProjectKey(temp)
  assert.equal(normalizeProjectKey(key), key, 'idempotent on its own output')
  assert.equal(key, realpathSync(temp), 'existing paths collapse to the real path')
})

test('isPathInsideRoots handles platform separators', () => {
  const root = normalizeProjectKey('/workspace/DSH-plugin')
  const child = normalizeProjectKey('/workspace/DSH-plugin/sub/file.txt')
  const outside = normalizeProjectKey('/workspace/other')
  assert.equal(isPathInsideRoots(child, [root]), true)
  assert.equal(isPathInsideRoots(root, [root]), true)
  assert.equal(isPathInsideRoots(outside, [root]), false)
})

test('isPathInsideRoots accepts children of filesystem roots', () => {
  const root = normalizeProjectKey('/')
  assert.equal(isPathInsideRoots(normalizeProjectKey('/etc/passwd'), [root]), true)
  assert.equal(isPathInsideRoots(root, [root]), true)
})

test('hostFromGitUrl scp and https', () => {
  assert.equal(hostFromGitUrl('git@github.com:org/repo.git'), 'github.com')
  assert.equal(hostFromGitUrl('https://gitea.example.com/org/repo.git'), 'gitea.example.com')
  assert.equal(hostFromGitUrl('ssh://git@github.com/org/repo.git'), 'github.com')
})

test('extractGitTargets finds hosts', () => {
  const t = extractGitTargets('git push git@github.com:a/b.git')
  assert.ok(t.some((x) => x.host === 'github.com'))
  const t2 = extractGitTargets('git remote set-url origin https://gitea.company/x/y.git')
  assert.ok(t2.some((x) => x.host === 'gitea.company'))
})

test('classifyGitWriteCommand distinguishes shell commands from prose', () => {
  for (const [command, kind] of [
    ['git status', 'none'],
    ['git push origin main', 'push'],
    ['git remote set-url origin https://github.com/a/b.git', 'remote_write'],
    ['git commit -m "fix: bare git push guard"', 'none'],
    ['node -e "fetch(\'https://example.invalid/dsh-git-forge/api/health\')"', 'none'],
    ["bash -lc 'git push origin main'", 'push'],
    ['sh -c "git push origin main"', 'push'],
    ['echo please git push now', 'none'],
    ["git commit -m 'please push'", 'none'],
    ['git -C sub push', 'push'],
  ]) assert.equal(classifyGitWriteCommand(command).kind, kind, command)
})

test('unbound allow vs deny', () => {
  const unbound = {
    projectPathKey: '/workspace/x',
    accountIds: [],
    accounts: [],
    classification: { kind: 'push', targets: [{ raw: 'https://github.com/a/b', host: 'github.com' }] },
  }
  assert.equal(evaluatePushPolicy({ ...unbound, enforce: 'allow' }).ok, true)
  assert.equal(evaluatePushPolicy({ ...unbound, enforce: 'deny_unbound' }).ok, false)
})

test('publicAccount never leaks token', () => {
  const account = {
    id: 'a1',
    name: 'gh',
    provider: 'github',
    gitHost: 'github.com',
    apiBase: 'https://api.github.com',
    authMethod: 'token',
  }
  const secrets = { byAccountId: { a1: { token: 'ghp_secret' } } }
  const pub = publicAccount(account, secrets)
  assert.equal(pub.credentialStatus, 'saved')
  assert.equal('token' in pub, false)
  assertNoSecretFields(pub)
  assertNoSecretFields(modelAccountSummary(account, secrets))
})

test('normalizeGitHost', () => {
  assert.equal(normalizeGitHost('https://GitHub.com/foo'), 'github.com')
})

test('Gitea defaults apply to new accounts without overriding self-hosted addresses', async () => {
  const f = fixture()
  try {
    const { defaults } = await f.call('listAccounts')
    assert.deepEqual(defaults.gitea, { gitHost: 'gitea.com', apiBase: 'https://gitea.com/api/v1' })
    const save = async fields => (await f.call('saveAccount', { provider: 'gitea', ...fields })).account
    const hosted = await save({})
    assert.equal(hosted.gitHost, defaults.gitea.gitHost)
    assert.equal(hosted.apiBase, defaults.gitea.apiBase)
    const custom = await save({ apiBase: 'https://git.example.invalid/team' })
    assert.equal(custom.gitHost, 'git.example.invalid')
    assert.equal(custom.apiBase, 'https://git.example.invalid/team/api/v1')
    const gitOnly = await save({ gitHost: 'git.example.invalid' })
    assert.equal(gitOnly.apiBase, '')
    assert.equal((await save({ id: gitOnly.id, name: 'renamed' })).apiBase, '')
  } finally { f.close() }
  assert.equal(
    normalizeApiBase('gitea', 'https://gitea.example.invalid'),
    'https://gitea.example.invalid/api/v1',
  )
  assert.equal(
    normalizeApiBase('gitea', 'https://gitea.example.invalid/api/v1'),
    'https://gitea.example.invalid/api/v1',
  )
})

test('listAccounts exposes provider capabilities and keeps public defaults separate from self-hosted addresses', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({}))
  const f = fixture()
  try {
    const { providers, defaults, providerOptions } = await f.call('listAccounts')
    const ids = [...providers].sort()
    assert.deepEqual(ids, [
      'bitbucket', 'codeberg', 'custom', 'forgejo', 'gitcode', 'gitea', 'gitee', 'github', 'gitlab',
    ])
    assert.deepEqual(providerOptions.map(p => p.id).sort(), ids)
    for (const { id, label, canProbe, siteRoot } of providerOptions) {
      assert.equal(typeof label, 'string', id)
      if (id !== 'custom') assert.match(label, /\S/, id)
      assert.equal(canProbe, id !== 'custom', id)
      assert.equal(siteRoot, ['gitea', 'gitlab', 'codeberg', 'forgejo'].includes(id), id)
    }
    assert.deepEqual(defaults.codeberg, { gitHost: 'codeberg.org', apiBase: 'https://codeberg.org/api/v1' })
    assert.deepEqual(defaults.gitcode, { gitHost: 'gitcode.com', apiBase: 'https://api.gitcode.com/api/v5' })
    for (const id of ['forgejo', 'custom']) assert.deepEqual(defaults[id], { gitHost: '', apiBase: '' })
    assert.equal((await f.call('saveAccount', { provider: 'forgejo' })).ok, false)
    for (const provider of ['codeberg', 'forgejo', 'gitcode']) {
      const gitHost = `${provider}.example.invalid`
      const { account } = await f.call('saveAccount', { provider, gitHost })
      assert.equal(account.apiBase, '', provider)
      assert.equal((await f.call('saveAccount', { id: account.id, name: 'renamed' })).account.apiBase, '', provider)
      const apiOnly = await f.call('saveAccount', { provider, apiBase: `https://${gitHost}/team` })
      assert.equal(apiOnly.account.gitHost, gitHost, provider)
    }
    assert.equal(request.mock.callCount(), 0)
  } finally { f.close() }
})

test('token probes use provider-specific /user endpoints, auth headers and profile fields', async t => {
  let profile
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json(profile))
  const f = fixture()
  try {
    const { defaults } = await f.call('listAccounts')
    for (const [provider, api, auth, field = 'login'] of [
      ['github', 'api.github.com', 'Bearer'],
      ['gitea', 'gitea.com/api/v1', 'token'],
      ['gitlab', 'gitlab.com/api/v4', 'PRIVATE-TOKEN', 'username'],
      ['gitee', 'gitee.com/api/v5', 'Bearer'],
      ['bitbucket', 'api.bitbucket.org/2.0', 'Bearer', 'uuid'],
      ['codeberg', 'codeberg.org/api/v1', 'token'],
      ['forgejo', 'forgejo.example.invalid/team/api/v1', 'token'],
      ['gitcode', 'api.gitcode.com/api/v5', 'Bearer'],
    ]) {
      const apiBase = provider === 'forgejo' ? 'https://forgejo.example.invalid/team/' : undefined
      const { account } = await f.call('saveAccount', { provider, apiBase, token: 'fixture' })
      assert.equal(account.provider, provider)
      assert.equal(account.gitHost, apiBase ? new URL(apiBase).hostname : defaults[provider].gitHost, provider)
      assert.equal(account.apiBase, `https://${api}`, provider)
      profile = { [field]: 'sample' }
      const probe = await f.call('probeAccount', { id: account.id })
      assert.equal(probe.ok, true, provider)
      assert.equal(probe.login, 'sample', provider)
      const [url, init] = request.mock.calls.at(-1).arguments
      assert.equal(url, `https://${api}/user`, provider)
      const headers = new Headers(init.headers)
      if (auth === 'PRIVATE-TOKEN') assert.equal(headers.get(auth), 'fixture', provider)
      else assert.equal(headers.get('authorization'), `${auth} fixture`, provider)
      profile = { [field === 'login' ? 'username' : 'login']: 'wrong-field' }
      assert.equal((await f.call('probeAccount', { id: account.id })).ok, false, provider)
    }
  } finally { f.close() }
})

test('custom accounts require a Git host, allow workspace grants and never probe an API', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ login: 'unexpected' }))
  const f = fixture()
  try {
    const input = { provider: 'custom', apiBase: 'https://ignored.example.invalid', token: 'fixture' }
    assert.equal((await f.call('saveAccount', input)).ok, false)
    const gitHost = 'custom.example.invalid'
    const { account } = await f.call('saveAccount', { ...input, gitHost })
    assert.equal(account.apiBase, '')
    assert.equal(account.credentialStatus, 'saved')
    const probe = await f.call('probeAccount', { id: account.id })
    assert.equal(probe.ok, false)
    assert.equal(probe.mode, 'unsupported')
    assert.equal(request.mock.callCount(), 0)
    await f.call('setGrants', { sessionId: 's', accountIds: [account.id] })
    const check = host => f.call('checkRemote', { sessionId: 's', url: `https://${host}/demo.git` })
    assert.equal((await check(gitHost)).ok, true)
    assert.equal((await check('ignored.example.invalid')).ok, false)
    const exec = { agent: { session: { header: { cwd: temp } } } }
    const policy = JSON.parse((await f.tool.execute({ action: 'get_policy' }, exec)).text)
    assert.equal(policy.accounts[0].provider, 'custom')
    assert.equal(policy.accounts[0].account_id, account.id)
    assertNoSecretFields({ account, probe, policy })
    assert.deepEqual(policy.allowedHosts, [gitHost])
  } finally { f.close() }
})

test('R1 selects exactly one granted token account for the host', () => {
  const accounts = [
    { id: 'a1', gitHost: 'github.com', authMethod: 'token' },
    { id: 'a2', gitHost: 'github.com', authMethod: 'token' },
    { id: 's1', gitHost: 'github.com', authMethod: 'ssh' },
  ]
  const select = accountIds => selectTokenAccountForHost({
    projectPathKey: '/workspace/app', host: 'GitHub.COM', accounts, grants: { accountIds },
  })
  const single = select(['a2'])
  assert.equal(single.ok, true)
  assert.equal(single.account.id, 'a2')
  for (const [ids, code] of [[['a1', 'a2'], 'ambiguous'], [['s1'], 'ssh_only']]) {
    const result = select(ids)
    assert.equal(result.ok, false, code)
    assert.equal(result.code, code)
  }
})

test('parseCredentialInput', () => {
  const o = parseCredentialInput('protocol=https\nhost=github.com\npath=org/repo.git\n\n')
  assert.equal(o.protocol, 'https')
  assert.equal(o.host, 'github.com')
  assert.equal(o.path, 'org/repo.git')
})

test('helper requires explicit session workspace', () => {
  assert.equal(resolveHelperProjectKey({ cwd: temp }).key, '')
  const wsKey = normalizeProjectKey('/workspace/DSH-plugin')
  const other = normalizeProjectKey('/workspace/other/pkg')
  const projects = { [wsKey]: { accountIds: ['a1'] } }
  const r = resolveHelperProjectKey({
    envProject: wsKey,
    cwd: other,
    projects,
  })
  assert.equal(r.source, 'env')
  assert.equal(r.key, wsKey)
})

test('guessPushRemoteName', () => {
  assert.equal(guessPushRemoteName('git push'), '')
  assert.equal(guessPushRemoteName('git push origin main'), 'origin')
  assert.equal(guessPushRemoteName('git push --force-with-lease upstream HEAD'), 'upstream')
})

function createOfflineRequest(events) {
  return {
    method: 'POST',
    get url() {
      events.push('url')
      return '/dsh-git-forge/api/listAccounts'
    },
    async *[Symbol.asyncIterator]() {
      events.push('body')
      yield Buffer.from('{"offline":true}')
    },
  }
}

function createOfflineResponse(events) {
  return {
    statusCode: 200,
    setHeader() {},
    end(body = '') {
      events.push('end')
      this.body = body
    },
  }
}

function fakePeer(kind) {
  return { principal: { kind } }
}

test('API dispatches an owner request with the parsed body and context', async () => {
  const events = []
  const req = createOfflineRequest(events)
  const res = createOfflineResponse(events)
  const ctx = {}
  const handler = createApiHandler(ctx, async (method, body, dispatchCtx) => {
    events.push('dispatch')
    assert.equal(method, 'listAccounts')
    assert.deepEqual(body, { offline: true })
    assert.equal(dispatchCtx, ctx)
    return { ok: true, offline: true }
  })
  await handler(req, res, fakePeer('owner'))
  assert.equal(res.statusCode, 200)
  assert.deepEqual(JSON.parse(res.body), { ok: true, offline: true })
  assert.deepEqual(events, ['url', 'body', 'dispatch', 'end'])
})

test('API rejects missing or non-owner principals before URL, body and dispatch', async () => {
  for (const peer of [undefined, {}, { principal: {} }, fakePeer('anonymous'), fakePeer('user')]) {
    const events = [], response = createOfflineResponse(events)
    const handler = createApiHandler({}, async () => { events.push('dispatch') })
    await handler(createOfflineRequest(events), response, peer)
    assert.equal(response.statusCode, 403)
    assert.deepEqual(JSON.parse(response.body), { ok: false, error: 'forbidden' })
    assert.deepEqual(events, ['end'])
  }
})

function fixture({ optional = true } = {}) {
  const contexts = [], host = { sessions: { get: id => id === 's' ? { header: { cwd: temp } } : undefined },
    effect(fn) { contexts.unshift(fn()) }, webServer: { register(route) { host.route = route } },
    tools: { register(tool) { host.tool = tool; return () => {} }, guard(fn) { host.guard = fn } },
    get(name) {
      if (!optional) return undefined
      if (name === 'workingDirectory') return { get: session => session.current ?? session.header.cwd }
      if (name === 'shellEnv') return { register(c) { host.hints = c } }
      if (name === 'systemPrompt') return { section() {} }
    },
  }
  apply(host)
  host.close = () => contexts.forEach(fn => fn?.())
  host.call = async (method, body = {}) => {
    const res = createOfflineResponse([])
    await host.route.handler({ method: 'POST', url: '/dsh-git-forge/api/' + method,
      async *[Symbol.asyncIterator]() { yield Buffer.from(JSON.stringify(body)) },
    }, res, fakePeer('owner'))
    return JSON.parse(res.body)
  }
  return host
}

test('WebServer requires authentication and rejects owner GET requests before body access', async () => {
  assert.deepEqual(inject, ['webServer', 'sessions', 'tools'])
  const f = fixture()
  try {
    const { kind, path, auth, handler } = f.route
    assert.deepEqual({ kind, path, auth }, { kind: 'prefix', path: '/dsh-git-forge/api', auth: 'required' })
    const events = [], req = createOfflineRequest(events), res = createOfflineResponse(events)
    req.method = 'GET'
    await handler(req, res, fakePeer('owner'))
    assert.equal(res.statusCode, 405)
    assert.deepEqual(events, ['end'])
  } finally { f.close() }
})

test('optional services may be absent without disabling GitForge or preflight', async () => {
  const f = fixture({ optional: false })
  try {
    const exec = { agent: { session: { header: { cwd: temp } } } }
    const policy = await f.tool.execute({ action: 'get_policy' }, exec)
    assert.equal(JSON.parse(policy.text).projectPathKey, normalizeProjectKey(temp))
    assert.match(f.guard({ name: 'bash', arguments: { command: 'git push' } }), /workspace unavailable/)
    assert.equal(f.hints, undefined)
  } finally { f.close() }
})

test('Git reads XDG then HOME or explicit global; disposal restores original scope', () => {
  const xdg = join(process.env.XDG_CONFIG_HOME, 'git'); mkdirSync(xdg, { recursive: true })
  writeFileSync(join(xdg, 'config'), '[fixture]\nfromxdg=true\norder=xdg\n')
  writeFileSync(join(temp, '.gitconfig'), '[fixture]\norder=home\n')
  const custom = join(temp, 'explicit'); writeFileSync(custom, '[fixture]\norder=explicit\n')
  const git = key => execFileSync('git', ['config', '--global', '--includes', '--get', 'fixture.' + key], { encoding: 'utf8', cwd: temp }).trim()
  for (const original of [undefined, custom]) {
    if (original) process.env.GIT_CONFIG_GLOBAL = original
    const f = fixture()
    try { assert.equal(git('order'), original ? 'explicit' : 'home'); if (!original) assert.equal(git('fromxdg'), 'true') }
    finally { f.close() }
    assert.equal(process.env.GIT_CONFIG_GLOBAL, original)
  }
  delete process.env.GIT_CONFIG_GLOBAL
})

test('session grants, saved policy projection, Bash and Pwsh preflight and SSH cleanup', async () => {
  const f = fixture(), exec = { agent: { session: { header: { cwd: temp } } } }
  const fetchBefore = globalThis.fetch
  try {
    const empty = await f.call('getProjectContext', { cwd: temp }); assert.equal(empty.hasProject, false)
    assert.equal((await f.call('getProjectContext', { sessionId: 'not-live' })).pending, true)
    assert.equal((await f.call('setGrants', { cwd: temp })).ok, false)
    assert.equal((await f.call('getProjectContext', { sessionId: 's' })).projectPathKey, normalizeProjectKey(temp))
    assert.equal(f.hints.resolve({}).DSH_GIT_FORGE_PROJECT, '')
    assert.equal(f.hints.resolve(exec).DSH_GIT_FORGE_PROJECT, normalizeProjectKey(temp))
    const { account } = await f.call('saveAccount', { gitHost: 'git.example.invalid', apiBase: 'https://api.example.invalid', token: 'fixture' })
    await f.call('setGrants', { sessionId: 's', accountIds: [account.id] })
    assert.deepEqual((await f.call('getGrants', { sessionId: 's' })).allowedHosts, ['git.example.invalid'])
    for (const [name, op] of [['bash', 'push'], ['pwsh', 'remote add origin'], ['bash', 'remote set-url origin'], ['ops_bash', 'push'], ['ops_pwsh', 'remote set-url origin']]) {
      const check = host => f.guard({ ...exec, name, arguments: { command: `git ${op} https://${host}/demo.git` } })
      assert.equal(check('git.example.invalid'), undefined, `${name}: ${op}`)
      assert.match(check('api.example.invalid'), /blocked.*api\.example\.invalid/, `${name}: ${op}`)
    }
    // 宿主前缀副本（build_bash）与第三方 shell（ops_bash / ops_pwsh）都要进预检；
    // 名字里只是含 bash / pwsh 片段的其他工具不拦。
    const namedGuard = (name, origin) =>
      f.guard({
        ...exec,
        name,
        ...(origin ? { definition: { origin: { name: origin } } } : {}),
        arguments: { command: 'git push https://other.example.invalid/demo.git' },
      })
    for (const [name, origin] of [['ops_bash'], ['ops_pwsh'], ['dsh_ops_bash'], ['build_bash', 'bash'], ['ci-pwsh', 'pwsh']]) {
      assert.match(namedGuard(name, origin), /blocked.*other\.example\.invalid/, `${name}`)
    }
    for (const name of ['shell', 'bashful', 'pwsh_ops', 'node_bashx', 'git']) {
      assert.equal(namedGuard(name), undefined, `${name}`)
    }
    for (const [payload, ok] of [[{}, false], [{ login: 'sample' }, true]]) {
      globalThis.fetch = async () => new Response(JSON.stringify(payload))
      assert.equal((await f.call('probeAccount', { id: account.id })).ok, ok)
    }
    globalThis.fetch = async () => new Response('private upstream detail', { status: 403 })
    assert.doesNotMatch(JSON.stringify(await f.call('probeAccount', { id: account.id })), /private upstream detail/)
    await f.call('saveAccount', { id: account.id, authMethod: 'ssh' })
    const secrets = JSON.parse(readFileSync(join(temp, 'git-forge', 'secrets.json')))
    assert.equal(Object.hasOwn(secrets.byAccountId[account.id] || {}, 'token'), false)
  } finally { globalThis.fetch = fetchBefore; f.close() }
})

test('Git lookup follows relative workdir semantics for native and prefixed shells', async t => {
  const f = fixture()
  try {
    const { account } = await f.call('saveAccount', { gitHost: 'git.example.invalid', authMethod: 'ssh' })
    await f.call('setGrants', { sessionId: 's', accountIds: [account.id], enforcePush: true })
    const lookup = t.mock.method(childProcess, 'spawnSync', () => ({ status: 0, stdout: 'https://git.example.invalid/demo' }))
    syncBuiltinESMExports()
    const agent = { session: { header: { cwd: temp } } }
    const workdir = 'dir/../repo'
    const bashDir = `${temp}${sep}${workdir}`
    const pwshDir = join(temp, 'repo')
    for (const [tool, expected] of [
      [{ name: 'bash' }, bashDir],
      [{ name: 'pwsh' }, pwshDir],
      [{ name: 'ops_bash' }, bashDir],
      [{ name: 'ci-pwsh' }, pwshDir],
      [{ name: 'alias', definition: { origin: { name: 'bash' } } }, bashDir],
      [{ name: 'alias_pwsh', definition: { origin: { name: 'bash' } } }, bashDir],
      [{ name: 'alias', toolName: 'ops_pwsh' }, pwshDir],
    ]) {
      lookup.mock.resetCalls()
      assert.equal(f.guard({ ...tool, agent, arguments: { command: 'git push origin', workdir } }), undefined)
      assert.equal(lookup.mock.calls[0]?.arguments[2].cwd, expected, tool.name)
    }
  } finally {
    t.mock.restoreAll()
    syncBuiltinESMExports()
    f.close()
  }
})

test('project grants stay fixed when the checkout or the execution host changes', async () => {
  const f = fixture()
  try {
    const repo = join(temp, 'checkout', 'repository')
    mkdirSync(repo, { recursive: true })
    const git = (...args) => execFileSync('git', args, { cwd: repo, stdio: 'ignore' })
    git('init'); git('remote', 'add', 'fixture', 'https://git.example.invalid/demo'); git('config', 'remote.pushDefault', 'fixture')
    const { account } = await f.call('saveAccount', { gitHost: 'git.example.invalid', authMethod: 'ssh' })
    const grant = (accountIds, enforcePush = true) => f.call('setGrants', { sessionId: 's', accountIds, enforcePush })
    await grant([account.id])
    const session = { header: { cwd: temp }, current: join(temp, 'checkout') }
    const local = { name: 'pwsh', agent: { session } }
    const remote = { ...local, name: 'bash', host: { id: 'build', cwd: '/workspace' } }
    const prefixed = { ...remote, name: 'build_bash', definition: { origin: { name: 'bash' } } }
    const check = (exec, command = 'git push', workdir) => f.guard({ ...exec, arguments: { command, workdir } })
    assert.equal(f.hints.resolve(local).DSH_GIT_FORGE_PROJECT, normalizeProjectKey(temp))
    assert.deepEqual(f.hints.resolve(remote), {})
    assert.equal(check(local, 'git push', 'repository'), undefined)
    assert.equal(check({ ...local, name: 'bash' }, 'git push', repo), undefined)
    session.current = repo
    assert.equal(check(local), undefined)
    for (const exec of [remote, prefixed]) {
      assert.match(check(exec, 'git push fixture', repo), /cannot verify.*remote execution host/)
      assert.equal(check(exec, 'git push https://git.example.invalid/demo'), undefined)
      assert.match(check(exec, 'git remote set-url origin https://other.example.invalid/demo'), /blocked/)
      assert.match(check(exec, 'git push https://git.example.invalid/demo; git push fixture'), /cannot verify/)
    }
    git('remote', 'set-url', '--add', '--push', 'fixture', 'https://git.example.invalid/one')
    git('remote', 'set-url', '--add', '--push', 'fixture', 'https://second.example.invalid/two')
    assert.match(check(local), /blocked.*second\.example\.invalid/)
    session.current = ''
    assert.match(check(local), /working directory unavailable/)
    await grant([account.id], false)
    assert.equal(check(remote), undefined)
    await grant([])
    assert.equal(check(remote), undefined)
    await f.call('setUnboundPolicy', { policy: 'deny_unbound' })
    assert.match(check(remote), /no authorized forge accounts/)
  } finally { await f.call('setUnboundPolicy', { policy: 'allow' }); f.close() }
})

test('GitForge queries local policy independently; denials are data, execution failures throw', async () => {
  const f = fixture()
  try {
    const { account } = await f.call('saveAccount', { gitHost: 'allowed.example.invalid', authMethod: 'ssh' })
    await f.call('setGrants', { sessionId: 's', accountIds: [account.id] })
    assert.equal(f.tool.host, 'independent')
    const exec = { agent: { session: { header: { cwd: temp } } } }
    for (const [url, host, allowed] of [
      ['https://sample-user:sample-pass@allowed.example.invalid/sample-path?sample-query#sample-fragment', 'allowed.example.invalid', true],
      ['https://sample-user:sample-pass@other.example.invalid/sample-path?sample-query#sample-fragment', 'other.example.invalid', false],
      ['sample-user@allowed.example.invalid:sample-path', 'allowed.example.invalid', true],
      ['https://sample-user:sample-pass@other.example.invalid:bad-port/sample-path', '', false],
    ]) {
      const args = { action: 'check_remote', url }
      const result = await f.tool.execute(args, exec)
      const decision = JSON.parse(result.text)
      const api = await f.call('checkRemote', { sessionId: 's', url })
      for (const response of [decision, api]) {
        assert.equal(Object.hasOwn(response, 'url'), false)
        assert.equal(response.ok, allowed)
        assert.equal(response.host, host)
        assert.doesNotMatch(JSON.stringify(response), /sample-/i)
      }
      assert.doesNotMatch(JSON.stringify(f.tool.output.render(args, result)), /sample-/i)
      assert.equal(api.reason || null, decision.reason)
      if (!allowed) assert.match(decision.reason, host ? /blocked/ : /could not verify/)
    }
    await assert.rejects(f.tool.execute({ action: 'check_remote' }, exec), /GitForge failed: url required/)
    await assert.rejects(f.tool.execute({ action: 'get_policy' }, {}), /workspace unavailable/)
    await assert.rejects(f.tool.execute({ action: 'invalid' }, exec), /invalid action/)
  } finally { f.close() }
})

test('moving an account requires confirmation and isolates credentials and grants across workspaces', async () => {
  const f = fixture()
  try {
    f.sessions.get = id => ({ header: { cwd: join(temp, id) } })
    const save = account => f.call('saveAccount', { account })
    const grants = async sessionId => (await f.call('getGrants', { sessionId })).accountIds
    const { account: other } = await save({ provider: 'custom', gitHost: 'other.example.invalid' })
    for (const change of [
      { provider: 'forgejo', gitHost: 'git.example.invalid', apiBase: 'https://api.example.invalid' },
      { gitHost: 'new.example.invalid' }, { apiBase: 'https://new.example.invalid' },
      { apiBase: 'http://api.example.invalid' }, { apiBase: 'https://api.example.invalid:8443' }, { apiBase: '' },
    ]) {
      const { account: original } = await save({ provider: 'gitea', gitHost: 'git.example.invalid', apiBase: 'https://api.example.invalid', token: 'fixture' })
      const id = original.id
      for (const sessionId of ['one', 'two']) await f.call('setGrants', { sessionId, accountIds: [id, other.id] })
      const denied = await save({ id, ...change })
      assert.equal(denied.ok, false)
      assert.deepEqual(await grants('one'), [id, other.id])
      const { account } = await save({ id, ...change, confirmTargetChange: true })
      assert.notEqual(account.id, id)
      assert.equal(account.tokenConfigured, false)
      for (const sessionId of ['one', 'two']) assert.deepEqual(await grants(sessionId), [other.id])
      assert.equal((await save({ id, name: 'stale' })).ok, false)
      assert.equal((await f.call('setGrants', { sessionId: 'one', accountIds: [id] })).ok, false)
    }
  } finally { f.close() }
})

test('same origin path needs confirmation; metadata, replacement and SSH retain the grant', async () => {
  const f = fixture()
  try {
    const save = account => f.call('saveAccount', { account })
    const { account: original } = await save({ provider: 'forgejo', apiBase: 'https://git.example.invalid', token: 'fixture' })
    const id = original.id
    await f.call('setGrants', { sessionId: 's', accountIds: [id] })
    const path = { id, apiBase: 'https://git.example.invalid/team' }
    assert.equal((await save(path)).ok, false)
    for (const fields of [
      { name: 'same', username: 'sample', defaultOwner: 'org', apiBase: 'https://GIT.example.invalid:443/api/v1/' },
      { ...path, confirmTargetChange: true }, { token: 'updated-fixture' }, { authMethod: 'ssh' },
    ]) {
      const { account } = await save({ id, ...fields })
      assert.equal(account.id, id)
      assert.equal(account.tokenConfigured, fields.authMethod !== 'ssh')
      assert.deepEqual((await f.call('getGrants', { sessionId: 's' })).accountIds, [id])
    }
    const { account: moved } = await save({ id, authMethod: 'token', apiBase: 'https://other.example.invalid', confirmTargetChange: true, token: 'fresh-fixture' })
    assert.notEqual(moved.id, id)
    assert.equal(moved.tokenConfigured, true)
    assert.deepEqual((await f.call('getGrants', { sessionId: 's' })).accountIds, [])
  } finally { f.close() }
})

test('a failed quarantine preserves damaged bytes and blocks a save', async () => {
  const f = fixture(), original = fs.renameSync, file = join(temp, 'git-forge', 'accounts.json')
  const before = fs.existsSync(file) ? readFileSync(file) : null
  try {
    writeFileSync(file, '{')
    fs.renameSync = (src, dest) => { if (src === file) throw new Error('fixture archive error'); return original(src, dest) }
    syncBuiltinESMExports()
    const result = await f.call('saveAccount', { gitHost: 'example.invalid' })
    assert.equal(result.ok, false); assert.match(result.error, /Cannot archive/)
    await assert.rejects(f.tool.execute({ action: 'list_accounts' }, {}), /GitForge failed: Cannot archive/)
    assert.equal(readFileSync(file, 'utf8'), '{')
  } finally {
    fs.renameSync = original
    syncBuiltinESMExports()
    f.close()
    if (before) writeFileSync(file, before)
    else rmSync(file, { force: true })
  }
})

test('pack validator rejects missing literal exports and files independently', () => {
  const pkg = { main: 'index.js', icon: 'icon.svg', dsh: { bundle: { patch: 'patch.yml' } }, files: ['index.js'], exports: { '.': './index.js' } }
  const paths = ['index.js', 'icon.svg', 'patch.yml', 'package.json']
  assert.deepEqual(packProblems(pkg, paths), [])
  assert.deepEqual(packProblems({ ...pkg, files: ['missing.txt'] }, paths), ['missing.txt'])
  assert.deepEqual(packProblems({ ...pkg, exports: { '.': { import: './missing.js' } } }, paths), ['missing.js'])
})

test('browser entry has only its host-provided React module', () => {
  const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.deepEqual([...source.matchAll(/\brequire\(["']([^"']+)["']\)/g)].map(m => m[1]), ['react'])
  assert.doesNotMatch(source, /\bimport\s*(?:\(|["'{*]|[\w$]+\s+from)|node:/)
})
