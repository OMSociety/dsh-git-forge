<p align="center"><a href="README.md">简体中文</a> | <strong>English</strong></p>

<div align="center">
<h1><img src="https://raw.githubusercontent.com/OMSociety/dsh-git-forge/main/docs/logo.png" width="192" alt="DSH Git Forge"><br>DSH Git Forge</h1>

  <p>Git credentials and push policy for DeepSeek Harness: grant accounts per workspace and check push destinations by domain.</p>

  <p>
    <a href="https://www.npmjs.com/package/dsh-git-forge"><img src="https://img.shields.io/npm/v/dsh-git-forge?label=version&color=4f6ef7" alt="Version"></a>
    <a href="https://github.com/deepseek-ai/dsh"><img src="https://img.shields.io/badge/DSH-DeepSeek%20Harness-4D6BFE" alt="DSH"></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/OMSociety/dsh-git-forge?color=4f6ef7" alt="License"></a>
    <a href="https://github.com/OMSociety/dsh-git-forge/stargazers"><img src="https://img.shields.io/github/stars/OMSociety/dsh-git-forge?color=4f6ef7" alt="Stars"></a>
    <a href="https://github.com/OMSociety/dsh-git-forge/issues"><img src="https://img.shields.io/github/issues/OMSociety/dsh-git-forge?color=4f6ef7" alt="Issues"></a>
  </p>

<a href="#what-this-is">What this is</a> • <a href="#screenshots">Screenshots</a> • <a href="#installation">Installation</a> • <a href="#sidebar">Sidebar</a> • <a href="#model-tool">Model tool</a> • <a href="#where-data-lives">Where data lives</a> • <a href="#security">Security</a> • <a href="#requirements">Requirements</a> • <a href="#development">Development</a> • <a href="#support-and-credits">Support and credits</a> • <a href="#license-and-author">License and author</a>
</div>

## What this is

**DSH Git Forge** is a community plugin for [DeepSeek Harness](https://github.com/deepseek-ai/dsh). Manage accounts, workspace access and push policy in the **Git Credentials** tab of the right sidebar.

It governs two things:

- **Access is granted by account.** You choose which accounts this workspace can use. For HTTPS `git fetch` and `git push` in local agent shells, the credential helper matches the destination domain to an authorized account.
- **Preflight checks the domain.** When enabled, the host checks the destination domain for direct `git push`, `git remote add` and `git remote set-url` commands in the Bash and PowerShell tools, including prefixed or third-party variants such as `build_bash` and `ops_bash`. A passing check does not grant write access to every repository on that domain.

The plugin supplies HTTPS credentials only to local DSH agent shells. It does not manage SSH or `gh auth` or forward credentials to remote execution hosts.

## Screenshots

<table>
<tr>
<td width="50%" align="center"><img src="https://raw.githubusercontent.com/OMSociety/dsh-git-forge/main/docs/panel-grants.png" alt="Workspace access: account selection and Git target check toggle" width="400"></td>
<td width="50%" align="center"><img src="https://raw.githubusercontent.com/OMSociety/dsh-git-forge/main/docs/panel-policy.png" alt="Policy: authorized accounts, domains, check status and global policy" width="400"></td>
</tr>
<tr>
<td align="center">Workspace access: select accounts and enable or disable Git target checks</td>
<td align="center">Policy: review saved grants and check status, and set global policy</td>
</tr>
</table>

## Installation

**Install from npm**

```powershell
# stop the running DSH first (a live service holds the dependency lock; start it again afterwards)
dsh plugin --profile desktop add "dsh-git-forge@1.4.1"
```

> **Note**: After installing, **refresh the browser page**; the "Git Credentials" tab is opened from the right sidebar's guide page — restarting the host alone is not enough, because the client artifact is fetched when the page loads.

**First run**

1. Open the "Git Credentials" tab in the sidebar and add an account on the **Accounts** page (the token is entered in the sidebar, not in chat)
2. If you use a token and the platform supports account probes, check the API Base before clicking **Probe** to verify the token
3. In **Workspace access**, select accounts for this workspace, choose whether to check Git command targets and save
4. Have the agent run HTTPS `git fetch` or `git push` in the local workspace. The helper supplies credentials under the rules below
5. Use `GitForge action=check_remote` to inspect a destination without sending data.

## Sidebar

One sidebar tab with three pages:

| Page | Purpose |
|---|---|
| **Workspace access** | Choose which accounts this workspace can use and whether to enable Git target checks (`enforcePush`) |
| **Accounts** | Add, edit or delete accounts, and choose the Git Host and authentication method for each platform |
| **Policy** | Review the saved account names, domains and check status for this workspace, and set the global policy |

**Global policy** applies only to workspaces with checks enabled and no authorized accounts. It allows any destination host by default. You can instead block pushes and changes to remote URLs. Neither choice grants account access.

**Platforms and defaults**: Git Host matches repository URLs. API Base is used for account probes.

| Platform | Git Host | API Base |
|---|---|---|
| GitHub | `github.com` | `https://api.github.com` |
| Gitea | `gitea.com` | `https://gitea.com/api/v1` |
| GitLab | `gitlab.com` | `https://gitlab.com/api/v4` |
| Gitee | `gitee.com` | `https://gitee.com/api/v5` |
| Bitbucket | `bitbucket.org` | `https://api.bitbucket.org/2.0` |
| Codeberg | `codeberg.org` | `https://codeberg.org/api/v1` |
| Forgejo | No default | No default |
| GitCode | `gitcode.com` | `https://api.gitcode.com/api/v5` |
| Other Git hosting platforms (`custom`) | Required | Not applicable |

For self-hosted Gitea or Forgejo, enter the site root as the API Base. The plugin appends `/api/v1` and infers the Git Host from the API URL if you leave it blank. If Git and the API use different domains, enter the Git Host from the repository URL.

Other Git hosting platforms support only Git HTTPS credentials, system SSH, workspace grants and command preflight. Account probes are unavailable.

**Editing an existing account**: The API origin is the combination of scheme, host and port in the API Base. Review the effects before saving:

| Change | Effect on save |
|---|---|
| Change the platform or Git Host, or add, remove or change the API origin | Confirmation required. The plugin assigns a new account ID, clears the old credentials and revokes this account’s access in **all workspaces**. Configure credentials again, then select the account and save on the **Workspace access** page in each workspace. |
| Change only the API path on the same origin | Confirmation required. The account ID, credentials and workspace grants are retained. |
| Change only the name, username or default owner/org, or replace the token | Workspace grants are retained. |
| Switch to system SSH without other changes | The stored token is cleared. Workspace grants are retained. |

## Model tool

| Action | Purpose | Arguments |
|---|---|---|
| `GitForge action=list_accounts` | List the account library (no tokens) | none |
| `GitForge action=list_project_accounts` | List accounts authorized for a workspace | `project_path` |
| `GitForge action=get_policy` | Read workspace grants, Git target check status and global policy | `project_path` |
| `GitForge action=check_remote` | Check whether a remote URL is allowed to push (does not push) | `url` (required), `project_path` |

`GitForge` queries local policy even when a remote execution host is selected. The optional `project_path` is a local path and defaults to the original session workspace.

`check_remote` and the `checkRemote` management API identify the destination by `host` without echoing the original URL. Do not include credentials in URLs. A `check_remote` response with `ok: false` and a reason means the query succeeded but policy denies the destination. Missing required arguments or an unreadable policy fail the tool call.

### Agent HTTPS and workspace paths

- Grants follow the **original DSH session workspace** (`DSH_GIT_FORGE_PROJECT` in local shells), even when the working directory or execution host changes. Workspace paths are canonicalized through realpath, so Windows 8.3 short names and symlinks collapse onto one key.
- If the session is not ready at startup, the sidebar retries a limited number of times. You cannot save grants until the workspace is available. Click **Refresh** to retry.
- Credentials are filled in only when exactly **one** token account is authorized for that domain. If several match, preflight can pass but the helper will not choose between accounts.
- The generated Git config includes the explicit `GIT_CONFIG_GLOBAL` if set; otherwise Git reads the XDG config followed by `~/.gitconfig`. The helper list is reset before the Forge helper is registered. Disposal restores the previous environment.

## Where data lives

Under `$DSH_HOME/git-forge/` (directory mode `0700`; `0600`/`0700` modes apply on POSIX (Linux/macOS) only — Windows has no equivalent tightening):

| File | Contents |
|---|---|
| `accounts.json` | Account metadata (no tokens) |
| `secrets.json` | Tokens (`0600`) |
| `grants.json` | `projectPathKey → accountIds[]` plus enforce / unbound policy |
| `gitconfig` | Credential helper config injected into agent shells (holds no credentials) |

> **Note**: Invalid JSON is archived as `<name>.corrupt-<UUID>` before defaults are used. Read or archive errors stop the operation; back up the original and repair its permissions or JSON before saving.

## Security

- Tokens never appear in API results, tool results or model context
- Preflight checks the authorized accounts' `gitHost`, not the API endpoint used for account probes. Selecting SSH clears the stored token and delegates authentication to system SSH.
- Tokens live only in the host-side data file `secrets.json`; the helper is a separate process spawned by git and reads it on demand; tokens never enter model context. Rotate tokens immediately if `secrets.json` may have leaked
- The host WebServer authenticates management requests. The plugin accepts only a verified `owner`, whether the caller uses a browser or the API. It rejects other requests before reading the body.
- Preflight covers direct `git push`, `git remote add`, and `git remote set-url` commands in Bash and PowerShell, including prefixed or third-party variants such as `build_bash` and `ops_bash`. The operating system is responsible for process isolation and network egress controls.
- With checks enabled and accounts authorized, unverifiable destinations are rejected. For local `git push` and `git push origin`, the plugin locates the repository using the current working directory and `workdir` and checks all push URLs. Remote Bash follows the same local workspace policy, but the plugin cannot verify the remote repository's configuration. Specify the destination URL in the command.

## Requirements

- The current source supports only DSH `0.3.0-rc.1`. Specify the target profile when installing.
- Node.js `>= 20`

## Development

Bash / PowerShell:

```text
npm test
npm run check
npm run check:pack
npm install --ignore-scripts --no-audit --no-fund
npm run build:preview
npm run test:panel
```

The offline sidebar regression test requires the development dependencies and a local Chrome installation. Set `CHROME_PATH` to specify the Chrome executable. Run `npm run build:preview` first to refresh the preview, then `npm run test:panel` to check sidebar interactions with fictional data.

Layout and where to change what:

```text
lib/index.js            Host entry: tool registration, /dsh-git-forge/api routes, Git command preflight, credential helper config
lib/client.js           Client bundle (committed; dsh plugin add does not build)
lib/shared/             Node: path, remote-resolve; platform-independent: account-summary, credential-select, git-policy
docs/preview/           Preview input: fixture.json is fictional data; panel.html and docs/panel-*.png are generated by build:preview
scripts/                Git credential helper, offline tests, package checks and preview renderer
cordis.patch.yml        In-package bundle patch the CLI turns into dsh.profile.bundles
```

## Support and credits

- If this plugin helps you, a Star is welcome; questions and suggestions go to [Issues](https://github.com/OMSociety/dsh-git-forge/issues) or [Pull Requests](https://github.com/OMSociety/dsh-git-forge/pulls).
- Changes are recorded in the [CHANGELOG](CHANGELOG.md).
- [DeepSeek Harness](https://github.com/deepseek-ai/dsh): the host for plugins, tools and agent shells

## License and author

[MIT](LICENSE). Upstream project and code author [@thirsty5034](https://github.com/thirsty5034); maintenance and additions in this repository © 2026 [@OMSociety](https://github.com/OMSociety).
