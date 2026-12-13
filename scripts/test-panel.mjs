import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { PROVIDER_CATALOG } from '../lib/shared/account-summary.js'

const preview = new URL('../docs/preview/panel.html', import.meta.url)
const button = (page, name) => page.getByRole('button', { name, exact: true })
const row = (page, name) => page.locator('.gf-t-row').filter({ has: page.getByText(name, { exact: true }) })

// 只在当前页面模拟保存。记录请求语义，不把密码框内容带出页面或回显给组件。
function observeSaves() {
  const read = window.fetch
  window.saves = []
  window.fetch = async (url, init) => {
    if (url.endsWith('/saveAccount')) {
      const { token, ...account } = JSON.parse(init.body).account
      let tokenField = 'unexpected'
      if (token === undefined) tokenField = 'omitted'
      else if (token === '') tokenField = 'clear'
      else if (token === 'fixture-replacement') tokenField = 'replace'
      window.saves.push({ ...account, tokenField })
      return Response.json({ ok: true })
    }
    const response = await read(url, init)
    if (!url.endsWith('/listAccounts')) return response
    const catalog = await response.json()
    catalog.accounts.push({ id: 'custom', name: 'Other', provider: 'custom', gitHost: 'other.example.invalid', credentialStatus: 'missing' })
    return Response.json(catalog)
  }
}

async function accounts(page) {
  await page.evaluate(observeSaves)
  const click = name => button(page, name).click()
  const edit = name => button(row(page, name), '编辑').click()
  const provider = page.getByRole('combobox', { name: '平台', exact: true })
  const host = page.getByLabel(/^Git Host/)
  const api = page.getByLabel('API Base', { exact: true })
  const password = page.locator('input[type=password]')
  const mask = page.locator('.gf-t-secret-mask')
  const emptyPassword = async () => {
    await password.waitFor()
    assert.equal(await password.evaluate(input => input.value === ''), true, '不应带入旧草稿')
    assert.equal(await mask.count(), 0)
  }
  const save = async (tokenField, confirm = false) => {
    let prompt
    if (confirm) page.once('dialog', dialog => { prompt = dialog.message(); return dialog.accept() })
    await click('保存')
    await button(page, '新建账号').waitFor()
    const requests = await page.evaluate(() => window.saves.splice(0))
    assert.equal(requests.length, 1)
    const [account] = requests
    assert.equal(account.tokenField, tokenField)
    assert.equal(account.confirmTargetChange === true, confirm)
    if (confirm) assert.ok(prompt, '修改目标必须先确认')
    return { account, prompt }
  }

  await click('账号库')
  await click('新建账号')
  const { defaults, providers } = PROVIDER_CATALOG
  assert.equal(await provider.inputValue(), 'github')
  assert.deepEqual(await provider.locator('option').evaluateAll(options => options.map(o => o.value)), providers)
  for (const id of providers) {
    if (id !== await provider.inputValue()) {
      await password.fill('fixture-draft')
      await provider.selectOption(id)
      await emptyPassword()
    }
    assert.equal(await host.inputValue(), defaults[id].gitHost, id)
    if (id === 'custom') assert.equal(await api.count(), 0)
    else assert.equal(await api.inputValue(), defaults[id].apiBase, id)
  }
  await provider.selectOption('custom')
  await host.fill('other.example.invalid')
  const { account } = await save('omitted')
  assert.equal(account.provider, 'custom')
  assert.equal(account.gitHost, 'other.example.invalid')
  assert.equal(account.apiBase ?? '', '')
  const other = row(page, 'Other')
  await other.getByText('不支持 API 验证').waitFor()
  assert.equal(await button(other, '探测').count(), 0)
  await button(row(page, 'GitHub'), '探测').waitFor()
  console.log(`[test-panel] ${providers.length} 个平台的地址预填、跨平台草稿隔离、自定义无 API`)

  await edit('GitHub')
  await mask.waitFor()
  assert.equal(await password.count(), 0)
  await click('替换 Token')
  await emptyPassword()
  await password.fill('fixture-draft')
  await password.press('Escape')
  await mask.waitFor()
  assert.equal(await password.count(), 0)
  await save('omitted')

  await edit('GitHub')
  await click('替换 Token')
  await password.fill('fixture-draft')
  await click('返回')
  await edit('Gitee')
  await click('替换 Token')
  await emptyPassword()
  await password.fill('fixture-replacement')
  assert.equal((await save('replace')).account.id, 'gitee-team')

  await edit('GitHub')
  await click('清除 Token')
  await page.getByRole('status').filter({ hasText: '保存后清除' }).waitFor()
  await click('撤销')
  await mask.waitFor()
  await save('omitted')
  await edit('Gitee')
  await click('清除 Token')
  assert.equal((await save('clear')).account.id, 'gitee-team')
  console.log('[test-panel] 已保存凭据的替换、Esc、清除和撤销、跨账号草稿隔离')

  await edit('GitHub')
  await api.fill('https://other.example.invalid')
  await emptyPassword()
  await api.fill(defaults.github.apiBase)
  await mask.waitFor()
  await api.fill(`${defaults.github.apiBase}/enterprise`)
  await mask.waitFor()
  const pathChange = await save('omitted', true)
  assert.match(pathChange.prompt, /API 路径/)
  assert.match(pathChange.prompt, /保留/)
  assert.equal(pathChange.account.gitHost, defaults.github.gitHost)
  assert.equal(pathChange.account.apiBase, `${defaults.github.apiBase}/enterprise`)

  await edit('GitHub')
  await click('替换 Token')
  await password.fill('fixture-draft')
  await provider.selectOption('gitee')
  await emptyPassword()
  let cancelled
  page.once('dialog', dialog => { cancelled = dialog.type(); return dialog.dismiss() })
  await click('保存')
  assert.equal(cancelled, 'confirm')
  assert.equal(await page.evaluate(() => window.saves.length), 0)
  assert.equal(await provider.inputValue(), 'gitee')
  const target = await save('omitted', true)
  assert.match(target.prompt, /撤销.*工作区.*授权/)
  assert.match(target.prompt, /Token/)
  assert.equal(target.account.id, 'github-main')
  assert.equal(target.account.provider, 'gitee')
  assert.equal(target.account.gitHost, defaults.gitee.gitHost)
  console.log('[test-panel] 已存账号的 API 路径、跨来源、目标变更确认与取消')
}

async function workspaces(page) {
  await button(page, '工作区授权').click()
  await button(page, '保存工作区授权').waitFor()
  // 让 A 的授权响应在 B 首次渲染后才完成，两个工作区的授权与开关相反。
  await page.evaluate(() => {
    const read = window.fetch
    window.fetch = async (url, init) => {
      const { sessionId } = JSON.parse(init.body)
      if (!['A', 'B'].includes(sessionId)) return read(url, init)
      const projectPathKey = `/workspace/${sessionId}`
      if (url.endsWith('/getProjectContext')) return Response.json({ ok: true, sessionId, projectPathKey })
      if (url.endsWith('/getGrants')) {
        if (sessionId === 'A') await new Promise(resolve => { window.releaseA = resolve })
        const accountIds = sessionId === 'A' ? ['github-main'] : ['gitee-team']
        return Response.json({ ok: true, projectPathKey, accountIds, enforcePush: sessionId === 'A' })
      }
      return read(url, init)
    }
    window.__setPreviewSession('A')
  })
  await page.waitForFunction(() => !!window.releaseA)
  assert.equal(await button(page, '保存工作区授权').isVisible(), false)
  await page.evaluate(() => window.__setPreviewSession('B'))
  const workspaceB = page.getByRole('status').filter({ hasText: '/workspace/B' })
  await workspaceB.waitFor()
  await page.evaluate(async () => {
    window.releaseA()
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  assert.ok(await workspaceB.isVisible())
  assert.equal(await page.getByRole('checkbox', { name: /GitHub/ }).isChecked(), false)
  assert.equal(await page.getByRole('checkbox', { name: /Gitee/ }).isChecked(), true)
  assert.equal(await page.getByRole('checkbox', { name: '启用 Git 命令预检' }).isChecked(), false)
  console.log('[test-panel] 工作区切换后，迟到响应不覆盖新工作区与授权')
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 900 }, locale: 'zh-CN', offline: true })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(preview.href)
  await page.waitForFunction(() => document.documentElement.dataset.previewReady === 'true')
  await accounts(page)
  await workspaces(page)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
