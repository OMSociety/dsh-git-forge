# AGENTS.md

DSH 插件：Forge 账号库、按工作区选择 HTTPS 凭据、Bash/Pwsh Git 命令预检，并让 agent shell 里的 HTTPS git 自动取用授权账号的 token。功能与安装见 [README.md](README.md)（英文 [README_en.md](README_en.md)），发版史见 [CHANGELOG.md](CHANGELOG.md)。

## 技术栈

纯 JavaScript（ESM），Node >= 20，零运行时依赖，没有构建步骤；`lib/client.js` 直接编辑、直接入库（仓库内无对应源码目录，提交历史也是直接改它）。

## 常用命令

| 目的 | 命令 |
|---|---|
| 离线自检 | `npm test` |
| 语法检查加自检 | `npm run check` |
| 核对发布物清单 | `npm run check:pack` |
| 生成离线侧栏与 README 预览图 | `npm run build:preview` |
| 离线侧栏交互回归 | `npm run test:panel`（先运行 `npm run build:preview`） |
| 单文件语法检查 | `node --check lib/index.js` |

## 验收标准

与 `.github/workflows/ci.yml` 一致，全部通过才算完成：

```text
npm run check
npm run check:pack
npm install --ignore-scripts --no-audit --no-fund
npm run build:preview
npm run test:panel
```

宿主自检和发布物清单检查不需要开发依赖。生成预览与侧栏回归需要开发依赖和本机 Chrome，可用 `CHROME_PATH` 指定可执行文件。先生成预览再回归，避免测试旧的 `docs/preview/panel.html`。离线回归使用虚构数据，不代替宿主验收。

## 架构边界

```text
lib/client.js（浏览器侧侧栏）──fetch──▶ lib/index.js（宿主：路由 + 工具 + 预检）──▶ lib/shared/（平台无关规则与 Node 适配器）
git ──拉起──▶ scripts/git-credential-dsh-git-forge.mjs（独立进程，按需读 secrets.json）
```

- `lib/shared/path.js` 与 `remote-resolve.js` 依赖 Node 文件系统或 Git 子进程；`account-summary.js`、`git-policy.js`、`credential-select.js` 为平台无关规则。生产浏览器入口仅从宿主加载 React。
- 平台配置只维护 `lib/shared/account-summary.js` 的 `FORGE_PROVIDERS` 表。`listAccounts` 的 `providers`、`defaults`、`providerOptions` 和账号验证策略均由该表派生；侧栏从 `listAccounts` 读取平台选项，不另建清单。`custom` 必填 Git Host，不设 API Base，不探测账号。
- 宿主入口 `lib/index.js` 的 `inject` 为 `['webServer','sessions','tools']`；可选服务 `shellEnv` 和 `systemPrompt` 经 `ctx.get` 获取，不在模块顶层访问。
- 侧栏恢复时只对 `getProjectContext` 返回的 `pending` 做有限重试，切换会话或隐藏时丢弃旧结果。「策略状态」按已保存的账号 ID 和预检开关展示，不跟随勾选草稿，也不按域名合并账号。
- `GitForge` 用 `ctx.tools.register` 注册 raw JSON-Schema，声明 `host: 'independent'`，始终查询本机策略。调用失败抛错并保留诊断；`check_remote` 的策略拒绝正常返回，不能当作工具失败。
- `ctx.tools.guard` 预检 Bash/Pwsh（含 `build_bash`、`ops_bash` 这类宿主前缀副本或第三方注册的命名变体）中直接调用的 `git push`、`git remote add` 和 `git remote set-url`。依次检查 `exec.definition.origin.name`、`exec.name`、`exec.toolName`，以首个匹配 `bash`、`pwsh` 或以 `_`、`-` 分隔的同名后缀确定 shell 类型。相对 `workdir` 在 Bash 下保留路径分量，在 Pwsh 下先规范化。强制检查时，未给出 URL 的本机推送按 `ctx.get('workingDirectory').get(session)` 和 `args.workdir` 解析，无法核实就拒绝。`exec.host` 指向远端时只按显式目标预检，禁止用本机 Git 配置代查或转发凭据。同一 OS 用户下运行不可信代码的隔离、全进程网络出口限制须由操作系统负责。

## 修改契约

| 改动 | 必须动作 | 通过标准 |
|---|---|---|
| `package.json` 的 `files` 白名单或 `exports` | 跑 `npm run check:pack` | 清单与声明一致；漏项在源码树里测不出，只有发布包会少文件 |
| `lib/index.js` 的 API 路由、拦截、helper 配置 | 在 `scripts/smoke-test.mjs` 补用例 | `npm test` 全绿 |
| `lib/client.js` 的界面 | 按上述顺序生成预览并跑侧栏回归 | 测试通过，同步提交由 `lib/client.js` 和 `docs/preview/fixture.json` 渲染的 `docs/panel-*.png`、`docs/preview/panel.html` |
| `lib/shared/*` | 同步检查 `lib/client.js` 是否复制了同样逻辑 | 两侧行为一致 |
| 版本号 | `package.json`、README 与 README_en 的安装示例 `dsh-git-forge@x.y.z`、CHANGELOG 条目同次提交 | 三处版本一致 |
| README 的用例数等事实 | 与 `npm test` 实际输出一致 | 数字相符 |

## 硬约束

1. **授权 key 是 DSH 会话原始工作区**（`session.header.cwd`，本机 shell 里的 `DSH_GIT_FORGE_PROJECT`），不随工作目录与执行主机切换；路径经 `normalizeProjectKey` 按磁盘实态归一。
2. **R1**：同一 host 仅当恰好 1 个已授权 token 账号时才自动注入凭据；多账号不猜号。
3. **侧栏管理准入**：WebServer 路由声明 `auth: 'required'`。处理器只允许第三参 Peer 的 `principal.kind` 为 `owner` 的请求（含 owner API 调用者）；缺失或不匹配时在读取 URL、正文或分发前返回 403。
4. **EOL**：`.gitattributes` 规定 `eol=lf`，仅 `*.ps1` 为 CRLF；`scripts/smoke-test.mjs` 保持可执行位。
5. **编辑账号**：更换平台、Git Host，或新增、移除、变更 API 来源（协议、主机、端口）须确认；宿主保存时分配新账号 ID，不沿用旧凭据，撤销该账号在所有工作区的授权。仅更改同源 API 路径也须确认，但保留账号 ID、凭据和授权。仅修改名称、用户名、默认组织或替换 token 不影响授权；切换到系统 SSH 清除已存 token。

## 禁止操作

- 禁止让 token 出现在 API 响应、工具结果、日志或模型上下文里。原因：token 只应留在 `$DSH_HOME/git-forge/secrets.json`（`0600`），泄露需轮换。
- 禁止绕开 `readJson` / `writeJsonFile` 直接读写 `accounts.json`、`secrets.json`、`grants.json`。原因：解析失败时由它们把坏文件改名保留为 `.corrupt-<UUID>` 后回退默认；归档失败中止写入。
- `package.json` 的 `engines.dsh` 保持 `"*"`，不设版本闸。开发和验收以 DSH `0.3.0-rc.1` 的公开接口为准。
- 禁止把真实凭据、内网地址写进仓库任何文件。原因：公网仓库。

## 提交与协作

- Commit：Conventional Commits 加中文描述（`fix:` / `docs:` / `chore(release):` 等），直接推 `main`；发版为单独的 `chore(release)` 提交。
- 对外文档零 emoji；提示块写 `> **提示**：`，冒号在粗体外。
- README 与 README_en 结构对等，改一边同步另一边。

## 维护

本文件与触发它的代码改动进同一次提交；与代码不符时先判断哪边过时。
