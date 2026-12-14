<p align="center"><strong>简体中文</strong> | <a href="README_en.md">English</a></p>

<div align="center">
<h1><img src="https://raw.githubusercontent.com/OMSociety/dsh-git-forge/main/docs/logo.png" width="192" alt="DSH Git Forge"><br>DSH Git Forge</h1>

  <p>DeepSeek Harness 的 Git 凭据与推送权限管理器：按工作区授权账号，按域名预检推送目标。</p>

  <p>
    <a href="https://www.npmjs.com/package/dsh-git-forge"><img src="https://img.shields.io/npm/v/dsh-git-forge?label=version&color=4f6ef7" alt="Version"></a>
    <a href="https://github.com/deepseek-ai/dsh"><img src="https://img.shields.io/badge/DSH-DeepSeek%20Harness-4D6BFE" alt="DSH"></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/OMSociety/dsh-git-forge?color=4f6ef7" alt="License"></a>
    <a href="https://github.com/OMSociety/dsh-git-forge/stargazers"><img src="https://img.shields.io/github/stars/OMSociety/dsh-git-forge?color=4f6ef7" alt="Stars"></a>
    <a href="https://github.com/OMSociety/dsh-git-forge/issues"><img src="https://img.shields.io/github/issues/OMSociety/dsh-git-forge?color=4f6ef7" alt="Issues"></a>
  </p>

<a href="#这是什么">这是什么</a> • <a href="#效果">效果</a> • <a href="#安装方式">安装方式</a> • <a href="#侧栏">侧栏</a> • <a href="#模型工具">模型工具</a> • <a href="#数据放在哪">数据放在哪</a> • <a href="#安全">安全</a> • <a href="#环境要求">环境要求</a> • <a href="#开发">开发</a> • <a href="#支持与致谢">支持与致谢</a> • <a href="#许可证与作者">许可证与作者</a>
</div>

## 这是什么

**DSH Git Forge** 是 [DeepSeek Harness](https://github.com/deepseek-ai/dsh) 的社区插件。在右侧栏的「Git 凭据」里管理账号、工作区授权和推送策略。

它管两件事：

- **授权按账号**：你选择本工作区可以使用的账号。本机 agent shell 里的 HTTPS `git fetch` / `git push` 由凭据助手按目标域名匹配已授权账号。
- **预检按域名**：开启预检后，宿主对 Bash、PowerShell（含 `build_bash`、`ops_bash` 等命名变体）工具中直接调用的 `git push`、`git remote add`、`git remote set-url` 核对目标域名。检查通过不代表账号有权写入该域名下的每个仓库。

插件只为本机 DSH agent shell 提供 HTTPS 凭据，不接管 SSH 或 `gh auth`，也不向远程执行主机转发凭据。

## 效果

<table>
<tr>
<td width="50%" align="center"><img src="https://raw.githubusercontent.com/OMSociety/dsh-git-forge/main/docs/panel-grants.png" alt="工作区授权页的账号选择和命令预检开关" width="400"></td>
<td width="50%" align="center"><img src="https://raw.githubusercontent.com/OMSociety/dsh-git-forge/main/docs/panel-policy.png" alt="策略状态页的已授权账号、域名、预检状态和全局策略" width="400"></td>
</tr>
<tr>
<td align="center">工作区授权：选择本工作区可用的账号，设置是否启用预检</td>
<td align="center">策略状态：核对已保存的授权和预检状态，设置全局策略</td>
</tr>
</table>

## 安装方式

**从 npm 安装**

```powershell
# 先停掉正在运行的 DSH（运行中的服务会锁住依赖，装完再起）
dsh plugin --profile desktop add "dsh-git-forge@1.4.1"
```

> **提示**：装好后**刷新一下浏览器页面**，「Git 凭据」从右侧栏的引导页打开——只重启宿主不够，客户端产物是页面加载时取的。

**装完怎么用**

1. 打开右侧栏「Git 凭据」→ **账号库** 加一个账号（token 只在侧栏里填，不进对话）
2. 使用 token 且平台支持账号探测时，先核对 API Base，再点「探测」验证 token
3. 切到 **工作区授权**，勾选本工作区可用的账号，按需启用 Git 命令预检并保存
4. 让 agent 在本机工作区里跑 HTTPS 的 `git fetch` / `git push`，凭据由助手按下方规则提供
5. 用 `GitForge action=check_remote` 查看目标是否符合策略，此检查不发起推送。

## 侧栏

侧栏只有一个 Tab，内部三页：

| 页面 | 作用 |
|---|---|
| **工作区授权** | 选择本工作区可用的账号，设置 Git 命令预检开关（`enforcePush`） |
| **账号库** | 添加、编辑或删除账号，按平台选择 Git Host 和认证方式 |
| **策略状态** | 查看本工作区已保存的授权账号名、对应域名和预检开关状态；设置全局策略 |

**全局策略**仅适用于开启预检但未授权任何账号的工作区。默认允许任意目标主机，也可禁止推送、添加或修改远程地址。两种设置都不会自动授权账号。

**平台与默认地址**：Git Host 用于匹配仓库地址，API Base 用于探测账号。

| 平台 | Git Host | API Base |
|---|---|---|
| GitHub | `github.com` | `https://api.github.com` |
| Gitea | `gitea.com` | `https://gitea.com/api/v1` |
| GitLab | `gitlab.com` | `https://gitlab.com/api/v4` |
| Gitee | `gitee.com` | `https://gitee.com/api/v5` |
| Bitbucket | `bitbucket.org` | `https://api.bitbucket.org/2.0` |
| Codeberg | `codeberg.org` | `https://codeberg.org/api/v1` |
| Forgejo | 无默认值 | 无默认值 |
| GitCode | `gitcode.com` | `https://api.gitcode.com/api/v5` |
| 其他 Git 托管平台（`custom`） | 必填 | 不适用 |

自建 Gitea 或 Forgejo 时，在 API Base 填站点根地址即可，插件会自动补上 `/api/v1`。Git Host 留空时，插件从 API 地址推断域名。若 Git 和 API 使用不同域名，请填写仓库地址中的 Git Host。

「其他 Git 托管平台」仅支持 Git HTTPS 凭据、系统 SSH、工作区授权和命令预检，不提供账号探测。

**编辑已有账号**时，API 来源由 API Base 的协议、主机和端口决定。保存前请核对以下影响：

| 改动 | 保存后的影响 |
|---|---|
| 更换平台或 Git Host，或新增、移除、更换 API 来源 | 需确认。插件分配新账号 ID，清除旧凭据，并撤销该账号在**所有工作区**的授权。请重新配置凭据，再到各工作区的「工作区授权」页重新勾选并保存。 |
| 仅修改同一来源下的 API 路径 | 需确认。保留账号 ID、凭据和工作区授权。 |
| 仅修改名称、用户名、默认组织（owner/org）或替换 token | 保留工作区授权。 |
| 仅切换到系统 SSH | 清除已存 token，保留工作区授权。 |

## 模型工具

| 动作 | 作用 | 参数 |
|---|---|---|
| `GitForge action=list_accounts` | 列出账号库（不含 token） | 无 |
| `GitForge action=list_project_accounts` | 列出工作区已授权的账号 | `project_path` |
| `GitForge action=get_policy` | 查看工作区授权、预检开关和全局策略 | `project_path` |
| `GitForge action=check_remote` | 校验某个 remote URL 是否被允许推送（不推送） | `url`（必填）、`project_path` |

即使选中了远程执行主机，`GitForge` 仍查询本机策略。`project_path` 是可选的本机工作区路径，默认指向会话的原始工作区。

`check_remote` 和管理接口 `checkRemote` 用 `host` 标识目标，不回显原始 URL。请勿在 URL 中携带凭据。`check_remote` 返回 `ok: false` 和原因表示策略不允许该目标，查询本身成功；缺少必填参数或无法读取策略时，工具调用失败。

### Agent HTTPS 与工作区路径

- 授权以 **DSH 会话的原始工作区** 为准（本机 shell 里的 `DSH_GIT_FORGE_PROJECT`），切换工作目录或执行主机不改变授权。工作区路径按磁盘实态归一（realpath），Windows 8.3 短名与符号链接折叠到同一 key。
- 侧栏启动时若会话尚未就绪，会自动重试有限次数。仍未绑定工作区时无法保存授权，可点「刷新」重试。
- 同一域名恰好有 **1 个**已授权的 token 账号时才自动提供凭据。授权多个同域名 token 账号时，预检可以通过，但助手不会代选账号。
- 宿主生成的 Git 配置优先包含显式 `GIT_CONFIG_GLOBAL`；未设置时依次包含 XDG Git 配置、`~/.gitconfig`。随后清空 helper 列表并挂载 Forge helper；停用时恢复原环境。

## 数据放在哪

`$DSH_HOME/git-forge/`（目录 `0700`；`0600`/`0700` 权限仅在 POSIX（Linux/macOS）生效，Windows 无等效收紧）：

| 文件 | 内容 |
|---|---|
| `accounts.json` | 账号元数据（不含 token） |
| `secrets.json` | token（`0600`） |
| `grants.json` | `projectPathKey → accountIds[]` 与 enforce / unbound 策略 |
| `gitconfig` | 注入给 agent shell 的 credential helper 配置（不含凭据） |

> **注意**：JSON 解析失败时先将原文件归档为 `<原名>.corrupt-<UUID>`，再使用默认值；读取或归档失败即中止。请先备份原文件并修复权限或 JSON，再保存。

## 安全

- token 不出现在 API 结果、工具结果与模型上下文里
- 预检核对的是已授权账号的 `gitHost`，不是用于账号探测的 API 端点。选择 SSH 会清除本账号已存 token，SSH 认证交给系统。
- token 只落在宿主侧数据目录 `secrets.json`；helper 是由 git 拉起的独立进程，按需读取；token 不进模型上下文。`secrets.json` 疑似泄露请立即轮换 token
- 宿主 WebServer 先认证管理请求。无论来自浏览器还是 API，插件只接受宿主确认的所有者（`owner`），否则在读取请求正文前拒绝。
- 命令预检覆盖 Bash 和 PowerShell（含 `build_bash`、`ops_bash` 这类带前缀或第三方注册的命名变体）中直接调用的 `git push`、`git remote add`、`git remote set-url`。进程隔离与网络出口控制由操作系统负责。
- 本工作区开启预检且已授权账号时，无法核实目标就拒绝执行。本机的 `git push` 或 `git push origin` 根据当前工作目录和 `workdir` 查找仓库，核对全部推送地址。远程 Bash 也遵循本机工作区策略，插件无法核实远程仓库配置，须在命令中写明目标 URL。

## 环境要求

- 当前源码仅支持 DSH `0.3.0-rc.1`，须指定安装用的 profile。
- Node.js `>= 20`

## 开发

Bash / PowerShell:

```text
npm test
npm run check
npm run check:pack
npm install --ignore-scripts --no-audit --no-fund
npm run build:preview
npm run test:panel
```

离线侧栏回归需要开发依赖和本机 Chrome，可用 `CHROME_PATH` 指定 Chrome 可执行文件。先运行 `npm run build:preview` 生成最新预览，再运行 `npm run test:panel`，用虚构数据验证侧栏交互。

目录与「改东西去哪」：

```text
lib/index.js            宿主入口：工具注册、/dsh-git-forge/api 路由、Git 命令预检、credential helper 配置
lib/client.js           客户端 bundle（已入库；dsh plugin add 不做构建）
lib/shared/             Node 模块：path、remote-resolve；平台无关规则：account-summary、credential-select、git-policy
docs/preview/           预览输入：fixture.json 为虚构数据，panel.html 与 docs/panel-*.png 由 build:preview 生成
scripts/                Git 凭据助手、离线测试、包清单检查与预览图生成
cordis.patch.yml        包内 bundle patch，CLI 据此写入 dsh.profile.bundles
```

## 支持与致谢

- 如果这个插件对你有帮助，欢迎点亮 Star；有问题或建议请提 [Issue](https://github.com/OMSociety/dsh-git-forge/issues) 或 [Pull Request](https://github.com/OMSociety/dsh-git-forge/pulls)。
- 变更记录见 [CHANGELOG](CHANGELOG.md)。
- [DeepSeek Harness](https://github.com/deepseek-ai/dsh)：插件、工具与 agent shell 的宿主

## 许可证与作者

[MIT](LICENSE)。上游项目与代码作者 [@thirsty5034](https://github.com/thirsty5034)；本仓库的维护与新增部分 © 2026 [@OMSociety](https://github.com/OMSociety)。
