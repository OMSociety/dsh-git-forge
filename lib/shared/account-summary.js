const bearer = { header: 'authorization', prefix: 'Bearer ', identity: 'login' }
const forgejo = { suffix: '/api/v1', probe: { ...bearer, prefix: 'token ' } }

/** Host-owned definitions; the panel only needs labels, addresses and capabilities. */
export const FORGE_PROVIDERS = {
  github: { label: 'GitHub', gitHost: 'github.com', apiBase: 'https://api.github.com', probe: bearer },
  gitea: { label: 'Gitea', gitHost: 'gitea.com', apiBase: 'https://gitea.com/api/v1', ...forgejo },
  gitlab: {
    label: 'GitLab', gitHost: 'gitlab.com', apiBase: 'https://gitlab.com/api/v4', suffix: '/api/v4',
    probe: { header: 'PRIVATE-TOKEN', prefix: '', identity: 'username' },
  },
  gitee: { label: 'Gitee', gitHost: 'gitee.com', apiBase: 'https://gitee.com/api/v5', probe: bearer },
  bitbucket: {
    label: 'Bitbucket', gitHost: 'bitbucket.org', apiBase: 'https://api.bitbucket.org/2.0',
    probe: { ...bearer, identity: 'uuid' },
  },
  codeberg: { label: 'Codeberg', gitHost: 'codeberg.org', apiBase: 'https://codeberg.org/api/v1', ...forgejo },
  forgejo: { label: 'Forgejo', gitHost: '', apiBase: '', ...forgejo },
  gitcode: { label: 'GitCode', gitHost: 'gitcode.com', apiBase: 'https://api.gitcode.com/api/v5', probe: bearer },
  custom: { label: '', gitHost: '', apiBase: '', probe: null },
}

const providers = Object.keys(FORGE_PROVIDERS)
const defaults = Object.fromEntries(providers.map(id => {
  const { gitHost, apiBase } = FORGE_PROVIDERS[id]
  return [id, { gitHost, apiBase }]
}))
const providerOptions = providers.map(id => {
  const { label, probe, suffix } = FORGE_PROVIDERS[id]
  return { id, label, canProbe: !!probe, siteRoot: !!suffix, suffix: suffix || '' }
})
export const PROVIDER_CATALOG = { providers, defaults, providerOptions }

export function normalizeProvider(raw) {
  const p = String(raw || '').trim().toLowerCase()
  if (Object.hasOwn(FORGE_PROVIDERS, p)) return p
  return ''
}

export function normalizeGitHost(raw) {
  let h = String(raw || '').trim().toLowerCase()
  if (!h) return ''
  h = h.replace(/^https?:\/\//, '')
  h = h.replace(/\/.*$/, '')
  h = h.replace(/:\d+$/, '')
  h = h.replace(/^git@/, '')
  return h
}

/**
 * Normalize forge API base URLs.
 * Users often paste the site root (https://gitea.example.com) without /api/v1.
 */
export function normalizeApiBase(provider, raw) {
  let base = String(raw || '').trim()
  if (!base) return ''
  base = base.replace(/\/+$/, '')
  const definition = FORGE_PROVIDERS[normalizeProvider(provider)]
  if (!definition?.probe) return ''
  if (!/^https?:\/\//i.test(base) && !base.includes('://')) {
    base = 'https://' + base.replace(/^\/+/, '')
    base = base.replace(/\/+$/, '')
  }

  const { gitHost, apiBase, suffix } = definition
  if (suffix) {
    base = base.replace(/(\/api\/v\d+)\/user$/i, '$1')
    if (!/\/api\/v\d+$/i.test(base)) base = base.replace(/\/api$/i, '') + suffix
  } else if (apiBase) {
    const root = base.replace(/\/api$/i, '').toLowerCase()
    if (root === new URL(apiBase).origin || root === `https://${gitHost}` || root === `http://${gitHost}`) return apiBase
  }
  return base
}

export function accountTokenConfigured(account, secrets) {
  if (!account) return false
  if (account.authMethod === 'ssh') return true
  const sec = (secrets && secrets.byAccountId && secrets.byAccountId[account.id]) || {}
  return !!(sec.token && String(sec.token).trim())
}

/** UI-safe account (never includes token). */
export function publicAccount(account, secrets) {
  const configured = accountTokenConfigured(account, secrets)
  return {
    id: account.id,
    name: account.name,
    provider: account.provider,
    gitHost: account.gitHost,
    apiBase: account.apiBase || '',
    authMethod: account.authMethod || 'token',
    username: account.username || '',
    defaultOwner: account.defaultOwner || '',
    source: account.source || 'manual',
    updatedAt: account.updatedAt || 0,
    credentialConfigured: configured,
    credentialStatus:
      account.authMethod === 'ssh'
        ? 'ssh'
        : configured
          ? 'saved'
          : 'missing',
    tokenConfigured: configured && account.authMethod !== 'ssh',
  }
}

/** Model-facing summary — no secrets. */
export function modelAccountSummary(account, secrets) {
  const p = publicAccount(account, secrets)
  return {
    account_id: p.id,
    name: p.name,
    provider: p.provider,
    gitHost: p.gitHost,
    apiBase: p.apiBase,
    authMethod: p.authMethod,
    username: p.username,
    defaultOwner: p.defaultOwner,
    credentialConfigured: p.credentialConfigured,
    credentialStatus: p.credentialStatus,
  }
}

export function assertNoSecretFields(obj, label = 'object') {
  const banned = ['token', 'password', 'secret', 'pat', 'access_token', 'accessToken']
  const stack = [{ value: obj, path: label }]
  while (stack.length) {
    const { value, path } = stack.pop()
    if (!value || typeof value !== 'object') continue
    if (Array.isArray(value)) {
      value.forEach((v, i) => stack.push({ value: v, path: `${path}[${i}]` }))
      continue
    }
    for (const [k, v] of Object.entries(value)) {
      const key = k.toLowerCase()
      if (banned.includes(key) && v) {
        throw new Error(`${path}.${k} must not carry secret material`)
      }
      if (typeof v === 'object' && v) stack.push({ value: v, path: `${path}.${k}` })
    }
  }
  return true
}
