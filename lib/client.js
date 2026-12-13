window.__ModuleLoader__.load({
	id: "dsh-git-forge",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		const React = require("react");

		const LOCALE_NS = "gitForge";
		const zh = {
			tabTitle: "Git 凭据",
			guideDesc: "管理 Git 账号与工作区授权",
			projectLabel: "工作区：{path}",
			projectLoading: "正在加载…",
			projectTimeout: "工作区加载超时，请刷新。",
			projectChanged: "工作区已变更，请刷新。",
			projectUnbound: "(未绑定)",
			refresh: "刷新",
			tabGrants: "工作区授权",
			tabAccounts: "账号库",
			tabStatus: "策略状态",
			grantsHint: "选择本工作区可以使用的账号",
			saveGrants: "保存工作区授权",
			saving: "保存中…",
			noAccountsYet: "还没有账号，请先到「账号库」添加 GitHub / Gitea 等。",
			newAccount: "新建账号",
			edit: "编辑",
			delete: "删除",
			deleteAccountConfirm: "确定删除账号「{name}」？此操作不可撤销。",
			targetConfirm: "平台、Git Host 或 API 来源已更改。保存将分配新账号 ID、清除原 Token，并撤销该账号在所有工作区的授权。确定保存？",
			pathConfirm: "API 路径已更改。仅修改路径会保留原凭据和所有工作区授权。确定保存？",
			targetTokenHint: "请为新目标输入 Token。留空表示未配置，不会沿用原 Token。",
			invalidApi: "请填写有效的 HTTP(S) API 地址，不要包含凭据、查询参数或片段。",
			missingHost: "请填写 Git Host。",
			name: "名称",
			provider: "平台",
			gitHost: "Git Host（匹配 remote）",
			apiBase: "API Base",
			authMethod: "认证方式",
			authToken: "Token（API / HTTPS）",
			authSsh: "系统 SSH（不存 token）",
			username: "用户名（可选）",
			defaultOwner: "默认 owner/org（可选）",
			token: "Token / PAT",
			tokenHint: "仅保存在本机，不会发送给模型。",
			tokenSaved: "已保存在本机",
			replaceToken: "替换 Token",
			newToken: "输入新 Token，留空保留原值",
			clearToken: "清除 Token",
			pendingClear: "保存后清除本机 Token",
			pendingSsh: "保存为系统 SSH 后，将清除本机 Token。",
			undo: "撤销",
			save: "保存",
			back: "返回",
			editAccount: "编辑账号",
			createAccount: "新建账号",
			probe: "探测",
			probing: "探测中…",
			apiBaseHint: "自建站点可只填 API Base，如 https://git.example.com。保存时自动补 {suffix}，并从地址推断留空的 Git Host。",
			customProvider: "其他 Git 托管平台",
			noProbe: "不支持 API 验证",
			gitToken: "Token（仅 HTTPS Git）",
			enforcePush: "启用 Git 命令预检",
			enforceHint: "在 Bash 或 PowerShell 中直接推送、添加或修改远程地址时，只允许以上账号对应的主机。未选账号时，按全局策略处理。",
			unboundTitle: "全局策略",
			unboundHint: "适用于已启用预检、但未授权任何账号的工作区。",
			unboundAllow: "允许任意目标主机",
			unboundDeny: "禁止推送、添加或修改远程地址",
			saveUnbound: "保存全局策略",
			grantedAccounts: "已授权账号",
			checkOn: "Git 命令预检已开启",
			checkOff: "Git 命令预检已关闭",
			noneGranted: "本工作区尚未授权任何账号。",
			credentialSaved: "已配置",
			credentialMissing: "未配置 token",
			credentialSsh: "SSH",
			ok: "确定",
			cancel: "取消",
			saved: "已保存",
			probeOk: "探测成功：{message}",
			probeFail: "探测失败：{message}",
		};
		const en = {
			tabTitle: "Git Credentials",
			guideDesc: "Manage Git accounts and workspace access",
			projectLabel: "Workspace: {path}",
			projectLoading: "Loading…",
			projectTimeout: "Workspace loading timed out. Please refresh.",
			projectChanged: "The workspace changed. Please refresh.",
			projectUnbound: "(not bound)",
			refresh: "Refresh",
			tabGrants: "Workspace access",
			tabAccounts: "Accounts",
			tabStatus: "Policy",
			grantsHint: "Choose accounts this workspace can use",
			saveGrants: "Save workspace access",
			saving: "Saving…",
			noAccountsYet: "No accounts yet — add GitHub / Gitea under Accounts.",
			newAccount: "New account",
			edit: "Edit",
			delete: "Delete",
			deleteAccountConfirm: "Delete account \"{name}\"? This cannot be undone.",
			targetConfirm: "The provider, Git host, or API origin has changed. Saving will assign a new account ID, remove the previous token, and revoke this account’s access in all workspaces. Save changes?",
			pathConfirm: "The API path has changed. Changing only the path keeps the current credentials and all workspace grants. Save changes?",
			targetTokenHint: "Enter a token for the new target. Leave blank to save without a token. The previous token won’t be reused.",
			invalidApi: "Enter a valid HTTP(S) API URL without credentials, a query, or a fragment.",
			missingHost: "Enter a Git host.",
			name: "Name",
			provider: "Provider",
			gitHost: "Git host (matches remotes)",
			apiBase: "API base",
			authMethod: "Auth method",
			authToken: "Token (API / HTTPS)",
			authSsh: "System SSH (no stored token)",
			username: "Username (optional)",
			defaultOwner: "Default owner/org (optional)",
			token: "Token / PAT",
			tokenHint: "Stored locally, never sent to the model.",
			tokenSaved: "Saved locally",
			replaceToken: "Replace token",
			newToken: "New token (blank keeps current)",
			clearToken: "Clear token",
			pendingClear: "Token will be removed on save",
			pendingSsh: "Saving with system SSH will remove the stored token.",
			undo: "Undo",
			save: "Save",
			back: "Back",
			editAccount: "Edit account",
			createAccount: "New account",
			probe: "Probe",
			probing: "Probing…",
			apiBaseHint: "For self-hosted sites, enter the site URL (e.g. https://git.example.com) in API Base. Saving adds {suffix} and infers Git Host if blank.",
			customProvider: "Other Git hosting platform",
			noProbe: "API verification not supported",
			gitToken: "Token (HTTPS Git only)",
			enforcePush: "Check Git command targets",
			enforceHint: "Limit direct git push, git remote add and git remote set-url in Bash and PowerShell to the selected accounts’ hosts. With no accounts selected, the global policy applies.",
			unboundTitle: "Global policy",
			unboundHint: "Applies to workspaces with checks enabled and no authorized accounts.",
			unboundAllow: "Allow any destination host",
			unboundDeny: "Block pushes and changes to remote URLs",
			saveUnbound: "Save global policy",
			grantedAccounts: "Authorized accounts",
			checkOn: "Git target checks are on",
			checkOff: "Git target checks are off",
			noneGranted: "No accounts authorized for this workspace.",
			credentialSaved: "configured",
			credentialMissing: "token missing",
			credentialSsh: "SSH",
			ok: "OK",
			cancel: "Cancel",
			saved: "Saved",
			probeOk: "Probe ok: {message}",
			probeFail: "Probe failed: {message}",
		};

		const TAB_ID = "dsh-git-forge";
		const API = "/dsh-git-forge/api";
		const STYLE_ID = "dsh-git-forge-style";

		async function api(method, body) {
			const response = await fetch(API + "/" + method, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body || {}),
			});
			const text = await response.text();
			let data;
			try { data = text ? JSON.parse(text) : {}; }
			catch (e) { throw new Error("bad JSON (" + response.status + "): " + text.slice(0, 200)); }
			if (!response.ok && data && data.error) throw new Error(String(data.error));
			if (!response.ok) throw new Error("HTTP " + response.status);
			return data;
		}

		function icon(size) {
			const s = size || 16;
			// 与包根 icon.svg 同一份图：插件列表磁贴与侧边栏共用同一张标。
			return React.createElement("svg", {
				width: s, height: s, viewBox: "0 0 36 36", fill: "none", "aria-hidden": true,
			},
				React.createElement("defs", null,
					React.createElement("linearGradient", {
						id: "dsh-git-forge-tab-grad", x1: "8", y1: "8", x2: "28", y2: "28",
						gradientUnits: "userSpaceOnUse",
					},
						React.createElement("stop", { stopColor: "#FF9E66" }),
						React.createElement("stop", { offset: "1", stopColor: "#E84A3B" }))),
				React.createElement("g", { transform: "translate(18 18) scale(1.3) translate(-18 -18)" },
					React.createElement("path", {
						d: "M8.5 12C8.5 11.1716 9.17157 10.5 10 10.5H26C26.8284 10.5 27.5 11.1716 27.5 12V13C27.5 14.5 25.8 15.5 24 16L22.5 16.5V20.5C24.5 21.2 26.5 22.8 27.2 24.5C27.5 25.2 26.9 26 26.1 26H9.9C9.1 26 8.5 25.2 8.8 24.5C9.5 22.8 11.5 21.2 13.5 20.5V16.5L12 16C10.2 15.5 8.5 14.5 8.5 13V12Z",
						fill: "url(#dsh-git-forge-tab-grad)",
					}),
					React.createElement("path", { d: "M15.8 14.5V22M15.8 17.65l4.5-3.45", stroke: "#FFFFFF", strokeWidth: 1.8, strokeLinecap: "round" }),
					React.createElement("circle", { cx: 15.8, cy: 14.5, r: 1.4, fill: "#FFFFFF" }),
					React.createElement("circle", { cx: 15.8, cy: 22, r: 1.4, fill: "#FFFFFF" }),
					React.createElement("circle", { cx: 20.3, cy: 14.2, r: 1.4, fill: "#FFFFFF" })),
			);
		}

		// Returns a disposer removing the injected <style>; apply() registers it
		// through ctx.effect, so disabling or reloading the plugin takes the rules
		// with it instead of leaving them in a document that outlives the fiber.
		function ensureStyles() {
			const prev = document.getElementById(STYLE_ID);
			if (prev && prev.getAttribute("data-rev") === "2") return function () {};
			if (prev) prev.remove();
			const el = document.createElement("style");
			el.id = STYLE_ID;
			el.setAttribute("data-rev", "2");
			// Mirror dsh-ssh-tunnel theme tokens / density (gf-t-* prefix)
			el.textContent = [
				".gf-t-root{display:flex;flex-direction:column;gap:14px;padding:14px 14px 18px;height:100%;overflow:auto;font-size:13px;line-height:1.45;color:var(--dsw-alias-label-primary);box-sizing:border-box;background:transparent;}",
				".gf-t-head{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:10px;}",
				".gf-t-title{font-weight:600;font-size:15px;letter-spacing:-0.01em;color:var(--dsw-alias-label-primary);}",
				".gf-t-sub{color:var(--dsw-alias-label-secondary);font-size:12px;word-break:break-all;margin-top:3px;opacity:1;}",
				".gf-t-tabs{display:flex;gap:4px;flex-wrap:wrap;padding:3px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:999px;width:fit-content;}",
				".gf-t-tab{padding:6px 12px;border-radius:999px;border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:12px;font-weight:500;transition:background var(--ds-transition-duration-slow, .15s) ease,color .15s ease;}",
				".gf-t-tab:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover);}",
				".gf-t-tab.on{background:var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary));color:var(--dsw-alias-label-primary-inverted, #fff);}",
				".gf-t-card{border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:14px;background:var(--dsw-alias-bg-layer-1);}",
				".gf-t-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);}",
				".gf-t-row:last-child{border-bottom:none;padding-bottom:0;}",
				".gf-t-row:first-child{padding-top:0;}",
				".gf-t-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center;}",
				".gf-t-btn{padding:7px 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2, transparent);color:var(--dsw-alias-label-primary);cursor:pointer;font-size:12px;font-weight:500;transition:background .15s,border-color .15s;}",
				".gf-t-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l2);}",
				".gf-t-btn:disabled{opacity:.45;cursor:not-allowed;}",
				".gf-t-btn.primary{background:var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary));border-color:transparent;color:var(--dsw-alias-label-primary-inverted, #fff);}",
				".gf-t-btn.primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover, var(--dsw-alias-button-primary-fill));}",
				".gf-t-btn.danger{border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);}",
				".gf-t-btn.danger:hover:not(:disabled){background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent);}",
				".gf-t-field{display:block;margin-bottom:12px;}",
				".gf-t-secret{display:flex;align-items:center;gap:4px;min-height:34px;padding-bottom:5px;border-bottom:1px solid var(--dsw-alias-border-l2);}",
				".gf-t-secret .gf-t-input{flex:1;min-width:0;}",
				".gf-t-secret-status{flex:1;min-width:0;display:flex;align-items:center;flex-wrap:wrap;gap:2px 10px;font-size:12px;color:var(--dsw-alias-label-secondary);}",
				".gf-t-secret-mask{font-size:15px;letter-spacing:2px;line-height:1;color:var(--dsw-alias-label-primary);user-select:none;}",
				".gf-t-secret-action{display:inline-flex;align-items:center;justify-content:center;min-width:32px;min-height:32px;padding:0 6px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;cursor:pointer;}",
				".gf-t-secret-action:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}",
				".gf-t-secret-action.danger:is(:hover,:focus-visible):not(:disabled){color:var(--dsw-alias-state-error-primary);}",
				".gf-t-secret-action:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;}",
				".gf-t-secret-action:disabled{opacity:.5;cursor:default;}",
				".gf-t-label{display:block;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary);margin-bottom:6px;letter-spacing:0;text-transform:none;}",
				".gf-t-input,.gf-t-select,.gf-t-textarea{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;outline:none;transition:border-color .15s, box-shadow .15s;}",
				".gf-t-input:focus,.gf-t-select:focus,.gf-t-textarea:focus{border-color:var(--dsw-alias-border-l4, var(--dsw-alias-brand-primary));box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent);}",
				".gf-t-ok{color:var(--dsw-alias-state-success-primary, #3d9a5f);font-size:12px;}",
				".gf-t-err{color:var(--dsw-alias-state-error-primary);font-size:12px;white-space:pre-wrap;padding:8px 10px;border-radius:8px;background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);border:1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, transparent);}",
				".gf-t-muted{color:var(--dsw-alias-label-secondary);font-size:12px;}",
				".gf-t-check{display:flex;align-items:center;gap:8px;margin:4px -8px;cursor:pointer;padding:8px;border-radius:8px;color:var(--dsw-alias-label-primary);}",
				".gf-t-check:hover{background:var(--dsw-alias-interactive-bg-hover);}",
				".gf-t-check input{margin:0;flex:none;width:14px;height:14px;cursor:inherit;accent-color:var(--dsw-alias-brand-primary);}",
				".gf-t-check>span,.gf-t-row>span{min-width:0;overflow-wrap:anywhere;}",
				".gf-t-section{border-top:1px solid var(--dsw-alias-border-l1);margin-top:12px;padding-top:12px;}",
				".gf-t-section .gf-t-check:first-child{margin-top:0;}",
				".gf-t-badge{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);}",
				".gf-t-badge.ok{color:var(--dsw-alias-state-success-primary, #3d9a5f);border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary, #3d9a5f) 35%, transparent);}",
				".gf-t-badge.warn{color:var(--dsw-alias-state-warn-primary, #d97706);border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 35%, transparent);}",
			].join("\n");
			document.head.appendChild(el);
			return function () {
				try { el.remove(); } catch (e) {}
			};
		}

		function Btn(props) {
			const cls = "gf-t-btn" + (props.primary ? " primary" : "") + (props.danger ? " danger" : "");
			return React.createElement("button", { type: "button", className: cls, disabled: props.disabled, onClick: props.onClick }, props.children);
		}
		function Field(props) {
			return React.createElement("label", { className: "gf-t-field" },
				React.createElement("span", { className: "gf-t-label" }, props.label), props.children);
		}

		function emptyForm(preset) {
			return {
				id: "",
				name: "",
				provider: preset?.id || "",
				gitHost: preset?.gitHost || "",
				apiBase: preset?.apiBase || "",
				authMethod: "token",
				username: "",
				defaultOwner: "",
				token: "",
				tokenMode: "keep",
			};
		}

		// Mirror the host's address normalization using only the listAccounts catalog.
		function normalizeGitHost(value) {
			return value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "").replace(/^git@/, "");
		}

		function apiAddress(value, preset) {
			let base = value.trim();
			if (!preset.canProbe || !base) return "";
			base = base.replace(/\/+$/, "");
			if (!base.includes("://")) base = ("https://" + base.replace(/^\/+/, "")).replace(/\/+$/, "");
			if (preset.suffix) {
				base = base.replace(/(\/api\/v\d+)\/user$/i, "$1");
				if (!/\/api\/v\d+$/i.test(base)) base = base.replace(/\/api$/i, "") + preset.suffix;
			} else if (preset.apiBase) {
				const root = base.replace(/\/api$/i, "").toLowerCase();
				if ([new URL(preset.apiBase).origin, "https://" + preset.gitHost, "http://" + preset.gitHost].includes(root)) return preset.apiBase;
			}
			return base;
		}

		function accountTarget(account, preset) {
			if (!preset) return null;
			let host = normalizeGitHost(account.gitHost || "");
			const base = apiAddress(account.apiBase || "", preset);
			let url;
			if (base) {
				try { url = new URL(base); } catch { return null; }
				if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) return null;
				if (!host) host = base === preset.apiBase ? preset.gitHost : normalizeGitHost(url.hostname);
			}
			return host ? { provider: account.provider, host, origin: url?.origin || "", path: url?.pathname || "" } : null;
		}

		function sameTarget(a, b) {
			return !!a && !!b && a.provider === b.provider && a.host === b.host && a.origin === b.origin;
		}

		function TokenField({ t, form, saved, targetChanged, patchForm, busy }) {
			const h = React.createElement;
			const label = t("token");
			const reset = () => patchForm({ tokenMode: "keep", token: "" });
			const action = (key, onClick, path) => h("button", {
				type: "button", className: "gf-t-secret-action" + (key === "clearToken" ? " danger" : ""),
				"aria-label": t(key), title: t(key), disabled: busy, onClick,
			}, path ? h("svg", { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor",
				strokeWidth: 1.35, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, h("path", { d: path })) : t(key));
			const input = h("input", {
				className: "gf-t-input", type: "password", autoComplete: "new-password", disabled: busy,
				"aria-label": label, placeholder: saved ? t("newToken") : "", autoFocus: saved,
				value: form.token, onChange: e => patchForm({ token: e.target.value }),
				onKeyDown(e) {
					if (saved && e.key === "Escape" && !e.nativeEvent.isComposing) {
						e.preventDefault(); e.stopPropagation(); reset();
					}
				},
			});
			if (!saved) return h("div", { className: "gf-t-field" },
				h(Field, { label }, input), h("div", { className: "gf-t-muted", role: "status" }, t(targetChanged ? "targetTokenHint" : "tokenHint")));
			let controls;
			if (form.tokenMode === "clear") {
				controls = [h("span", { className: "gf-t-secret-status", role: "status" }, t("pendingClear")), action("undo", reset)];
			} else if (form.tokenMode === "replace") {
				controls = [input, action("cancel", reset)];
			} else {
				// The host supplies only a status. The mask is never a form value.
				controls = [h("span", { className: "gf-t-secret-status" },
					h("span", { className: "gf-t-secret-mask", "aria-hidden": true }, "•".repeat(8)), t("tokenSaved")),
					action("replaceToken", () => patchForm({ tokenMode: "replace" }), "M8 2.5H4A2 2 0 0 0 2 4.5V12A2 2 0 0 0 4 14H11.5A2 2 0 0 0 13.5 12V8M7 9L7.5 6.8L12.3 2L14 3.7L9.2 8.5Z"),
					action("clearToken", () => patchForm({ tokenMode: "clear", token: "" }), "M2.5 4H13.5M6 4V2H10V4M4 4L4.6 13A1 1 0 0 0 5.6 14H10.4A1 1 0 0 0 11.4 13L12 4M6.7 7V11M9.3 7V11")];
			}
			return h("div", { className: "gf-t-field", role: "group", "aria-label": label },
				h("div", { className: "gf-t-label" }, label), h("div", { className: "gf-t-secret" }, ...controls));
		}

		function credLabel(a, t) {
			if (a.credentialStatus === "ssh") return t("credentialSsh");
			if (a.credentialStatus === "saved") return t("credentialSaved");
			return t("credentialMissing");
		}

		function ForgePanel(props) {
			const t = props.t;
			const visible = props.visible;
			const [view, setView] = React.useState("grants");
			const [loadError, setLoadError] = React.useState(null);
			const sessionId = props.sessionId || "";
			const [saved, setSaved] = React.useState(null);
			const projectPathKey = saved?.projectPathKey;
			const [accounts, setAccounts] = React.useState([]);
			const [granted, setGranted] = React.useState([]);
			const [enforcePush, setEnforcePush] = React.useState(true);
			const [unboundPolicy, setUnboundPolicy] = React.useState("allow");
			const [providers, setProviders] = React.useState({});
			const [form, setForm] = React.useState(emptyForm());
			const [busy, setBusy] = React.useState("");
			const [busyId, setBusyId] = React.useState("");
			const [message, setMessage] = React.useState("");
			const [error, setError] = React.useState("");
			const [probeById, setProbeById] = React.useState({});

			const refreshId = React.useRef(0);
			const retryTimer = React.useRef(null);
			const refresh = React.useCallback(function () {
				clearTimeout(retryTimer.current);
				const request = ++refreshId.current;
				setSaved(null);
				setLoadError(null);
				setError("");
				async function load(attempt) {
					try {
						const ctx = await api("getProjectContext", { sessionId });
						if (request !== refreshId.current) return;
						// Layout restoration can precede the live session. Only retry this read.
						if (ctx.pending) {
							if (attempt >= 9) return setLoadError({ timeout: true });
							retryTimer.current = setTimeout(() => load(attempt + 1), Math.min(200 * 2 ** attempt, 2000));
							return;
						}
						const key = ctx.projectPathKey || "";
						const [a, g, u] = await Promise.all([
							api("listAccounts"),
							key ? api("getGrants", { sessionId }) : { projectPathKey: "" },
							api("getUnboundPolicy"),
						]);
						if (request !== refreshId.current) return;
						if (g.projectPathKey !== key) return setLoadError({ changed: true });
						setAccounts(a.accounts || []);
						setProviders(Object.fromEntries(a.providerOptions.map(p => [p.id, { ...p, ...a.defaults[p.id] }])));
						setGranted(g.accountIds || []);
						setSaved(g);
						setEnforcePush(g.enforcePush !== false);
						setUnboundPolicy(u.unboundPolicy || "allow");
					} catch (e) {
						if (request === refreshId.current) setLoadError({ message: String(e?.message || e) });
					}
				}
				return load(0);
			}, [sessionId]);

			React.useLayoutEffect(() => {
				if (!visible) return;
				refresh();
				return () => { ++refreshId.current; clearTimeout(retryTimer.current); };
			}, [visible, refresh]);

			function patchForm(p) {
				setForm(function (prev) { return Object.assign({}, prev, p); });
			}
			async function run(name, fn, accountId = "") {
				const request = refreshId.current;
				setBusy(name); setBusyId(accountId);
				setMessage(""); setError("");
				try {
					await fn();
					if (name !== "probe" && request === refreshId.current) await refresh();
				} catch (e) {
					if (request === refreshId.current) setError(String(e?.message || e));
				} finally {
					setBusy("");
					setBusyId("");
				}
			}
			function toggleGrant(id) {
				setGranted(granted.includes(id) ? granted.filter(function (x) { return x !== id; }) : granted.concat([id]));
			}
			function providerLabel(option) {
				return option?.label || t("customProvider");
			}
			function onProviderChange(provider) {
				const d = form.original?.provider === provider ? form.original : providers[provider];
				patchForm({
					provider: provider,
					gitHost: d.gitHost,
					apiBase: d.apiBase || "",
					pairedField: "",
					token: "",
					tokenMode: "keep",
				});
			}
			const preset = providers[form.provider];
			const target = accountTarget(form, preset);
			const targetChanged = !!form.original && !sameTarget(form.originalTarget, target);
			const pathChanged = !!form.original && !targetChanged && target.path !== form.originalTarget.path;
			const storedToken = form.original?.credentialStatus === "saved";
			const hasToken = storedToken && !targetChanged;
			function closeEditor(nextView) {
				setForm(emptyForm());
				setView(nextView);
			}
			function changeAddress(field, value) {
				setError("");
				const patch = { [field]: value };
				// Detach the public preset when switching sites, not when editing just the API path.
				const paired = preset.gitHost && form.gitHost === preset.gitHost && form.apiBase === preset.apiBase;
				if (paired || form.pairedField === field) {
					patch.pairedField = field;
					if (field === "gitHost") {
						patch.apiBase = normalizeGitHost(value) === preset.gitHost ? preset.apiBase : "";
					} else {
						const site = accountTarget({ ...form, gitHost: preset.gitHost, apiBase: value }, preset);
						patch.gitHost = !value.trim() || site?.origin === new URL(preset.apiBase).origin ? preset.gitHost : "";
					}
				} else {
					patch.pairedField = "";
				}
				if (!sameTarget(target, accountTarget({ ...form, ...patch }, preset))) Object.assign(patch, { token: "", tokenMode: "keep" });
				patchForm(patch);
			}

			const tabs = [
				{ id: "grants", label: t("tabGrants") },
				{ id: "accounts", label: t("tabAccounts") },
				{ id: "status", label: t("tabStatus") },
			];
			const authorized = accounts.filter(a => saved?.accountIds?.includes(a.id));
			const workspace = saved ? projectPathKey || t("projectUnbound") : t("projectLoading");

			return React.createElement("div", { className: "gf-t-root" },
				React.createElement("div", { className: "gf-t-head" },
					React.createElement("div", null,
						React.createElement("div", { className: "gf-t-title" }, t("tabTitle")),
						!loadError ? React.createElement("div", { className: "gf-t-sub", role: "status" }, t("projectLabel", { path: workspace })) : null,
					),
					React.createElement(Btn, { disabled: !!busy, onClick: refresh }, t("refresh")),
				),
				loadError ? React.createElement("div", { className: "gf-t-err", role: "alert" },
					loadError.timeout ? t("projectTimeout") : loadError.changed ? t("projectChanged") : loadError.message) : null,
				React.createElement("div", { className: "gf-t-tabs" },
					tabs.map(function (tab) {
						return React.createElement("button", {
							key: tab.id, type: "button",
							className: "gf-t-tab" + (view === tab.id || (view === "edit" && tab.id === "accounts") ? " on" : ""),
							onClick: function () { closeEditor(tab.id); },
						}, tab.label);
					}),
				),
				projectPathKey && view === "grants" ? React.createElement("div", { className: "gf-t-card" },
					React.createElement("div", { style: { fontWeight: 600, marginBottom: 8 } }, t("grantsHint")),
					accounts.length === 0
						? React.createElement("div", { className: "gf-t-muted" }, t("noAccountsYet"))
						: accounts.map(function (a) {
							return React.createElement("label", { key: a.id, className: "gf-t-check" },
								React.createElement("input", {
									type: "checkbox", checked: granted.includes(a.id),
									onChange: function () { toggleGrant(a.id); },
								}),
								React.createElement("span", null,
									(a.name || a.id) + " · " + a.gitHost + " ",
									React.createElement("span", {
										className: "gf-t-badge" + (a.credentialStatus === "missing" ? " warn" : " ok"),
									}, credLabel(a, t)),
								),
							);
						}),
					React.createElement("div", { className: "gf-t-section" },
						React.createElement("label", { className: "gf-t-check" },
							React.createElement("input", { type: "checkbox", checked: enforcePush, onChange: e => setEnforcePush(e.target.checked) }),
							React.createElement("span", null, t("enforcePush")),
						),
						React.createElement("div", { className: "gf-t-muted" }, t("enforceHint")),
					),
					React.createElement("div", { className: "gf-t-actions" },
						React.createElement(Btn, { primary: true, disabled: !!busy || !projectPathKey, onClick: function () {
							run("grants", async function () {
								await api("setGrants", {
									sessionId,
									accountIds: granted,
									enforcePush: enforcePush,
								});
								setMessage(t("saved"));
							});
						} }, busy === "grants" ? t("saving") : t("saveGrants")),
					),
				) : null,
				view === "accounts" ? React.createElement("div", { className: "gf-t-card" },
					React.createElement("div", { className: "gf-t-actions", style: { marginTop: 0 } },
						React.createElement(Btn, { primary: true, disabled: !providers.github, onClick: function () { setForm(emptyForm(providers.github)); setView("edit"); } }, t("newAccount")),
					),
					accounts.map(function (a) {
						const option = providers[a.provider];
						const pr = option?.canProbe && probeById[a.id];
						return React.createElement("div", { key: a.id, className: "gf-t-row", style: { alignItems: "flex-start" } },
							React.createElement("div", { style: { flex: 1, minWidth: 0, overflowWrap: "anywhere" } },
								React.createElement("div", { style: { fontWeight: 600 } }, a.name || a.id),
								React.createElement("div", { className: "gf-t-muted" },
									providerLabel(option) + " · " + a.gitHost + (a.apiBase ? " · " + a.apiBase : ""),
								),
								React.createElement("div", { style: { marginTop: 4 } },
									React.createElement("span", {
										className: "gf-t-badge" + (a.credentialStatus === "missing" ? " warn" : " ok"),
									}, credLabel(a, t)),
								),
								!option?.canProbe ? React.createElement("div", { className: "gf-t-muted" }, t("noProbe")) : null,
								pr ? React.createElement("div", {
									role: "status",
									className: pr.ok ? "gf-t-ok" : "gf-t-err",
									style: { marginTop: 8 },
								}, pr.text) : null,
							),
							React.createElement("div", { className: "gf-t-actions", style: { marginTop: 0 } },
								option?.canProbe ? React.createElement(Btn, { disabled: !!busy, onClick: function () {
									run("probe", async function () {
										const result = await api("probeAccount", { id: a.id })
											.catch(e => ({ ok: false, message: e.message || String(e) }));
										const ok = !!result?.ok;
										const text = t(ok ? "probeOk" : "probeFail", { message: result?.message || (ok ? "ok" : "failed") });
										setProbeById(prev => ({ ...prev, [a.id]: { ok, text } }));
									}, a.id);
								} }, (busy === "probe" && busyId === a.id) ? t("probing") : t("probe")) : null,
								React.createElement(Btn, { onClick: function () {
									setForm({
										original: a,
										originalTarget: accountTarget(a, option),
										id: a.id,
										name: a.name || "",
										provider: a.provider || "github",
										gitHost: a.gitHost || "",
										apiBase: a.apiBase || "",
										authMethod: a.authMethod || "token",
										username: a.username || "",
										defaultOwner: a.defaultOwner || "",
										token: "",
										tokenMode: "keep",
									});
									setView("edit");
								} }, t("edit")),
								React.createElement(Btn, { danger: true, onClick: function () {
									if (!window.confirm(t("deleteAccountConfirm", { name: a.name || a.id }))) return;
									run("del", async function () { await api("deleteAccount", { id: a.id }); });
								} }, t("delete")),
							),
						);
					}),
				) : null,
				view === "edit" && preset ? React.createElement("div", { className: "gf-t-card" },
					React.createElement("div", { style: { fontWeight: 600, marginBottom: 10 } }, form.id ? t("editAccount") : t("createAccount")),
					React.createElement(Field, { label: t("name") }, React.createElement("input", {
						className: "gf-t-input", value: form.name,
						onChange: function (e) { patchForm({ name: e.target.value }); },
					})),
					React.createElement(Field, { label: t("provider") },
						React.createElement("select", {
							className: "gf-t-select", value: form.provider,
							onChange: function (e) { onProviderChange(e.target.value); },
						},
							Object.values(providers).map(function (p) {
								return React.createElement("option", { key: p.id, value: p.id }, providerLabel(p));
							}),
						),
					),
					React.createElement(Field, { label: t("gitHost") }, React.createElement("input", {
						className: "gf-t-input", value: form.gitHost, placeholder: preset.gitHost || "git.example.com",
						onChange: function (e) { changeAddress("gitHost", e.target.value); },
					})),
					preset.canProbe ? React.createElement(Field, { label: t("apiBase") }, React.createElement("input", {
						className: "gf-t-input", value: form.apiBase,
						placeholder: preset.apiBase || "https://git.example.com",
						onChange: function (e) { changeAddress("apiBase", e.target.value); },
					})) : React.createElement("div", { className: "gf-t-muted" }, t("noProbe")),
					preset.siteRoot ? React.createElement("div", { className: "gf-t-muted", style: { marginTop: -6, marginBottom: 10 } }, t("apiBaseHint", { suffix: preset.suffix })) : null,
					React.createElement(Field, { label: t("authMethod") },
						React.createElement("select", {
							className: "gf-t-select", value: form.authMethod,
							onChange: function (e) { patchForm({ authMethod: e.target.value, token: "", tokenMode: "keep" }); },
						},
							React.createElement("option", { value: "token" }, t(preset.canProbe ? "authToken" : "gitToken")),
							React.createElement("option", { value: "ssh" }, t("authSsh")),
						),
					),
					React.createElement(Field, { label: t("username") }, React.createElement("input", {
						className: "gf-t-input", value: form.username,
						onChange: function (e) { patchForm({ username: e.target.value }); },
					})),
					React.createElement(Field, { label: t("defaultOwner") }, React.createElement("input", {
						className: "gf-t-input", value: form.defaultOwner,
						onChange: function (e) { patchForm({ defaultOwner: e.target.value }); },
					})),
					form.authMethod === "token"
						? React.createElement(TokenField, { t, form, saved: hasToken, targetChanged, patchForm, busy: !!busy })
						: storedToken ? React.createElement("div", { className: "gf-t-muted", role: "status" }, t("pendingSsh")) : null,
					React.createElement("div", { className: "gf-t-actions" },
						React.createElement(Btn, { primary: true, disabled: !!busy, onClick: function () {
							if (!target) return setError(t(form.apiBase.trim() ? "invalidApi" : "missingHost"));
							const needsConfirmation = targetChanged || pathChanged;
							if (needsConfirmation && !window.confirm(t(targetChanged ? "targetConfirm" : "pathConfirm"))) return;
							run("save", async function () {
								const payload = {
									id: form.id || undefined,
									name: form.name,
									provider: form.provider,
									gitHost: form.gitHost,
									apiBase: form.apiBase,
									authMethod: form.authMethod,
									username: form.username,
									defaultOwner: form.defaultOwner,
								};
								if (needsConfirmation) payload.confirmTargetChange = true;
								if (form.authMethod === "token") {
									if (hasToken && form.tokenMode === "clear") payload.token = "";
									else if ((!hasToken || form.tokenMode === "replace") && form.token.trim()) payload.token = form.token.trim();
								}
								await api("saveAccount", { account: payload });
								setProbeById(prev => ({ ...prev, [form.id]: null }));
								setMessage(t("saved"));
								closeEditor("accounts");
							});
						} }, t("save")),
						React.createElement(Btn, { onClick: function () { closeEditor("accounts"); } }, t("back")),
					),
				) : null,
				saved && view === "status" ? React.createElement("div", { className: "gf-t-card" },
					projectPathKey ? React.createElement("div", { style: { fontWeight: 600, marginBottom: 8 } }, t("grantedAccounts")) : null,
					!projectPathKey ? null : authorized.length === 0
						? React.createElement("div", { className: "gf-t-muted" }, t("noneGranted"))
						: authorized.map(a => React.createElement("div", { key: a.id, className: "gf-t-row" },
							React.createElement("span", null, a.name || a.id),
							React.createElement("span", { className: "gf-t-muted" }, a.gitHost))),
					projectPathKey ? React.createElement("div", { className: "gf-t-muted", style: { marginTop: 10 } }, t(saved.enforcePush === false ? "checkOff" : "checkOn")) : null,
					React.createElement("div", { className: "gf-t-section", style: { fontWeight: 600, marginBottom: 6 } }, t("unboundTitle")),
					React.createElement("div", { className: "gf-t-muted" }, t("unboundHint")),
					React.createElement("label", { className: "gf-t-check" },
						React.createElement("input", {
							type: "radio", name: "unbound", checked: unboundPolicy === "allow",
							onChange: function () { setUnboundPolicy("allow"); },
						}),
						React.createElement("span", null, t("unboundAllow")),
					),
					React.createElement("label", { className: "gf-t-check" },
						React.createElement("input", {
							type: "radio", name: "unbound", checked: unboundPolicy === "deny_unbound",
							onChange: function () { setUnboundPolicy("deny_unbound"); },
						}),
						React.createElement("span", null, t("unboundDeny")),
					),
					React.createElement("div", { className: "gf-t-actions" },
						React.createElement(Btn, { primary: true, disabled: !!busy, onClick: function () {
							run("unbound", async function () {
								await api("setUnboundPolicy", { unboundPolicy: unboundPolicy });
								setMessage(t("saved"));
							});
						} }, t("saveUnbound")),
					),
				) : null,
				message ? React.createElement("div", { className: "gf-t-ok" }, message) : null,
				error ? React.createElement("div", { className: "gf-t-err" }, error) : null,
			);
		}

		const inject = ["locale", "slots"];
		const TAB_KIND = "git-forge";

		function apply(ctx) {
			ctx.effect(function () {
				return ensureStyles();
			}, "dsh-git-forge: styles");
			ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh, en }), "dsh-git-forge: dictionaries");
			const t = ctx.locale.bind(LOCALE_NS);

			// 切换会话时重建面板，避免复用其他工作区的授权草稿。
			function ForgeBody(props) {
				const tab = props.useTabInfo().tab;
				return React.createElement(ForgePanel, {
					t: props.t,
					visible: tab.visible,
					key: props.sessionId || "unbound",
					sessionId: props.sessionId,
				});
			}

			// 座位标题（chip）：图标 + 文字。
			// 宿主管这份内容放进 chip 自己的 flex 行（`.tabTitle` 为 `display: contents`），
			// 所以包装层要自己居中图标；行内包装会让 svg 落在文字基线上。
			function ForgeTitle(props) {
				return React.createElement("span", {
					style: { display: "inline-flex", alignItems: "center", gap: "5px" },
				}, icon(14), props.t("tabTitle"));
			}

			ctx.inject(["sidebarRightTabs", "slots"], function (scope) {
				scope.effect(() => scope.sidebarRightTabs.register({
					id: TAB_ID,
					kind: TAB_KIND,
					priority: "extension",
					title: function () { return t("tabTitle"); },
					guide: [{
						id: "main",
						order: 46,
						title: function () { return t("tabTitle"); },
						description: function () { return t("guideDesc"); },
						icon: function (p) { return icon((p && p.size) || 16); },
					}],
				}));

				const slots = scope.slots;
				slots.inject("sidebar.right.pane.tab", () =>
					slots.register({ name: "sidebar.right.pane.tab", key: TAB_ID, locale: LOCALE_NS }, ForgeBody));
				slots.inject("sidebar.right.pane.tab.title", () =>
					slots.register({ name: "sidebar.right.pane.tab.title", key: TAB_ID, locale: LOCALE_NS }, ForgeTitle));
			});
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	},
});
