import "./mailAccounts.css";

export type AccountInfo = {
  disabledByEnv?: boolean;
  available: boolean;
  reason: "preview" | "unsupported" | "ready" | "locked";
  version: number;
  accounts: {
    provider: "163" | "gmail";
    active: string | null;
    env: boolean;
    address: string | null;
    auth: "code" | "app" | "oauth" | null;
    enabled: boolean;
    pending: boolean;
  }[];
};

type Account = AccountInfo["accounts"][number];
type Mode = "local" | Account["provider"];
type Auth = NonNullable<Account["auth"]>;
const names = { local: "本地模拟", "163": "网易 163", gmail: "Gmail" };
const methods = {
  code: "在 163 网页邮箱的「设置 → POP3/SMTP/IMAP」开启 IMAP/SMTP，验证身份后生成客户端授权码。授权码可用于收发邮件，请勿填写网页登录密码。",
  app: "在 Google 账号中开启两步验证，再到「应用专用密码」为小岛生成独立密码。它可用于收发邮件，不要填主密码。若账号不支持，可选 OAuth。",
  oauth:
    "在自己的 Google Cloud 项目创建 OAuth 客户端。用该客户端申请 https://mail.google.com/ 范围及离线访问，取得刷新令牌。此授权可全面访问邮箱，请勿交给第三方网站；这里不提供登录授权。",
};
const unavailable = {
  preview: "预览岛只可试选。请用 npm start 启动正式岛，再到这里填写。",
  unsupported: "当前环境不支持 Windows 用户加密，不会保存明文。",
  locked: "无法解密原配置。请使用原 Windows 用户启动，或由岛主备份后重新配置。",
  ready: "邮箱配置暂不可用。",
};
const restart = "修改在重启服务后生效。重启前，原先加载的邮箱仍在使用。";
const permissions =
  "启用或切换邮箱时，会按地址恢复该邮箱原有的投递权限，包括免批寄信。";

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = "",
  text = "",
) {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}

function choice(text: string, selected: boolean, pick: () => void) {
  const button = el("button", "", text);
  button.type = "button";
  button.setAttribute("aria-pressed", String(selected));
  button.onclick = pick;
  return button;
}

export function mountAccounts(
  root: HTMLElement,
  info: AccountInfo,
  save: (payload: object) => Promise<AccountInfo>,
  dirty: (value: boolean) => void,
): void {
  const panel = el("section", "mb-accounts"),
    tabs = el("div", "ma-options"),
    body = el("div", "ma-body"),
    status = el("p", "ma-status");
  status.setAttribute("role", "status");
  panel.append(tabs, status, body);
  root.querySelector(":scope > .mb-accounts")?.remove();
  root.append(panel);
  let mode: Mode = "local",
    changed = false,
    busy = false;

  function mark(value: boolean) {
    changed = value;
    dirty(value);
  }
  function canSwitch() {
    return (
      !busy &&
      (!changed || window.confirm("切换将放弃尚未保存的修改，继续吗？"))
    );
  }
  async function commit(payload: object, note: string) {
    if (busy || !info.available) return;
    busy = panel.inert = true;
    status.textContent = "正在保存…";
    const connected = panel.isConnected;
    try {
      info = await save(payload);
    } catch {
      // Never display raw provider errors or input values.
      status.textContent =
        "未能保存。请核对填写内容；若配置已变更，请返回后重新进入。";
      status.scrollIntoView({ block: "nearest" });
      return;
    } finally {
      busy = panel.inert = false;
    }
    if (!root.contains(panel) || (connected && !panel.isConnected)) return;
    render();
    status.textContent = note;
    panel.scrollIntoView({ block: "nearest" });
  }

  function render(selectedAuth?: Auth) {
    mark(false);
    tabs.replaceChildren();
    body.replaceChildren();
    status.textContent = info.available
      ? ""
      : `${unavailable[info.reason]}可切换查看表单，不能填写或保存。`;
    for (const id of ["local", "163", "gmail"] as const) {
      tabs.append(
        choice(names[id], mode === id, () => {
          if (id === mode || !canSwitch()) return;
          mode = id;
          render();
        }),
      );
    }
    if (mode === "local") {
      body.append(
        el(
          "p",
          "mb-tip",
          "本地模拟只在岛内收发，不连接互联网，也不需要凭证。切换本页选项不会停用真实邮箱。",
        ),
        el(
          "p",
          "",
          "要接入真实邮箱，请选上方的服务商。每家可保存一个地址，两家可以同时使用。",
        ),
      );
      for (const a of info.accounts) {
        if (!a.active && !a.address && !a.env && !a.pending) continue;
        const row = el("div", "ma-state");
        row.append(
          el("strong", "", names[a.provider]),
          el("span", "", state(a)),
        );
        body.append(row);
      }
      body.append(
        el(
          "p",
          "",
          info.disabledByEnv
            ? "当前启动环境强制关闭真实邮箱。移除 WHALE_MAIL_ENABLE=0 后重启才可同步。"
            : "已加载不代表登录成功。若只想使用本地模拟，请分别停用真实邮箱并重启服务。",
        ),
      );
      return;
    }

    const provider = mode;
    const a = info.accounts.find((item) => item.provider === provider);
    const locked = !info.available || !!a?.env;
    const initialAuth =
      provider === "163" ? "code" : a?.auth === "oauth" ? "oauth" : "app";
    const auth = selectedAuth ?? initialAuth;
    if (a) body.append(el("p", "ma-state", state(a)));
    if (a?.env) {
      body.append(
        el(
          "p",
          "mb-tip",
          "此服务商由独立环境配置接管，优先于这里保存的设置。请在启动环境中修改或停用，再重启服务。",
        ),
      );
    }
    if (provider === "gmail") {
      const options = el("div", "ma-options");
      for (const id of ["app", "oauth"] as const) {
        const option = choice(
          id === "app" ? "应用专用密码" : "OAuth",
          id === auth,
          () => {
            if (id !== auth && canSwitch()) render(id);
          },
        );
        option.disabled = !!a?.env;
        options.append(option);
      }
      body.append(options);
    }
    if (info.disabledByEnv)
      body.append(
        el(
          "p",
          "mb-tip",
          "启动环境已强制关闭真实邮箱。移除 WHALE_MAIL_ENABLE=0 后重启才可同步。",
        ),
      );
    body.append(el("p", "mb-tip", methods[auth]));

    const form = el("form");
    form.autocomplete = "off";
    body.append(form);
    function field(label: string, type: "email" | "password" | "checkbox") {
      const wrap = el("label"),
        input = el("input");
      input.type = type;
      input.disabled = locked;
      input.autocomplete = "off";
      input.spellcheck = false;
      input.autocapitalize = "none";
      wrap.append(el("span", "", label), input);
      form.append(wrap);
      return input;
    }
    const domain = `@${provider}.com`;
    const address = field("邮箱地址", "email");
    address.placeholder = `name${domain}`;
    address.required = true;
    address.maxLength = 254;
    address.value = a?.address ?? "";
    const hint = el("small");
    form.append(hint);
    const credentials: Record<string, HTMLInputElement> =
      auth === "oauth"
        ? {
            clientId: field("客户端 ID（Client ID）", "password"),
            clientSecret: field("客户端密钥（Client Secret）", "password"),
            refreshToken: field("刷新令牌（Refresh Token）", "password"),
          }
        : {
            secret: field(
              auth === "code" ? "客户端授权码" : "应用专用密码",
              "password",
            ),
          };
    const inputs = Object.values<HTMLInputElement>(credentials);
    const enabled = field("启用真实邮箱同步", "checkbox");
    enabled.checked = !!a?.enabled && !!a.address && auth === a.auth;
    form.append(
      el(
        "small",
        "",
        "勾选后，服务启动即会同步真实来信，正文会保存在本机。建议使用专用邮箱。取消勾选并保存可停用。",
      ),
      el(
        "p",
        "mb-tip",
        `${permissions}${restart}保存不修改投递权限，也不会测试发信。`,
      ),
    );
    const actions = el("div", "mb-actions"),
      submit = el("button", "mb-primary", "保存配置");
    submit.type = "submit";
    submit.disabled = locked;
    if (a?.address) {
      const remove = el("button", "mb-danger", "删除配置");
      remove.type = "button";
      remove.disabled = locked;
      remove.onclick = () => {
        if (locked || busy) return;
        if (
          !window.confirm(
            `确认删除 ${a.address} 的配置和已保存凭证？未保存的修改也会丢失。\n${restart}\n如需撤销授权，请到邮箱服务商处操作。`,
          )
        )
          return;
        void commit(
          { op: "remove", provider, version: info.version },
          "已删除保存的配置，未撤销服务商授权。",
        );
      };
      actions.append(remove);
    }
    actions.append(submit);
    form.append(actions);

    const current = () => address.value.trim().toLowerCase();
    const saved = a?.address?.toLowerCase() ?? "";
    let lastAddress = saved;
    function update() {
      const email = current();
      // Consent for a stored address must never follow an edit to another address.
      if (email !== lastAddress) enabled.checked = false;
      lastAddress = email;
      address.setCustomValidity(
        email && !email.endsWith(domain)
          ? `请填写以 ${domain} 结尾的邮箱地址。`
          : "",
      );
      const reuse = !!saved && email === saved && auth === a?.auth;
      const replacing = inputs.some((input) => input.value !== "");
      hint.textContent = reuse
        ? "凭证已用 Windows 当前用户加密保存，不回显。留空沿用；更新时请完整填写。"
        : "首次配置、换地址或更换认证方式须重填。凭证由 Windows 当前用户加密保存。";
      for (const input of inputs) {
        input.required = !reuse || replacing;
        input.setCustomValidity(
          input.value && !input.value.trim() ? "凭证不能只包含空格。" : "",
        );
      }
      submit.textContent =
        a?.enabled && !enabled.checked ? "保存并停用" : "保存配置";
      mark(
        !locked &&
          (email !== saved ||
            (!!saved && auth !== initialAuth) ||
            replacing ||
            enabled.checked !== !!a?.enabled),
      );
    }
    form.oninput = update;
    update();
    form.onsubmit = (event) => {
      event.preventDefault();
      if (busy || locked) return;
      update();
      if (!form.reportValidity()) return;
      const email = current();
      if (
        enabled.checked &&
        (!a?.enabled || email !== saved || auth !== a.auth)
      ) {
        if (
          !window.confirm(
            `确认启用 ${email} 的真实同步？\n${permissions}${restart}`,
          )
        )
          return;
      }
      const secrets = inputs.some((input) => input.value)
        ? Object.fromEntries(
            Object.entries(credentials).map(([key, input]) => [
              key,
              input.value.trim(),
            ]),
          )
        : {};
      void commit(
        {
          op: "save",
          provider,
          version: info.version,
          address: email,
          auth,
          enabled: enabled.checked,
          ...secrets,
        },
        "配置已保存，重启正式岛后生效。未验证登录，未发信。",
      );
    };
  }
  function state(a: Account) {
    const loaded = a.active ? `已加载 ${a.active}（未验证登录）` : "当前未加载";
    const config = a.env
      ? "环境配置优先"
      : a.address
        ? a.enabled
          ? "已勾选同步"
          : "同步已关闭"
        : "未保存配置";
    return `${loaded} · ${config}${a.pending ? " · 待重启生效" : ""}`;
  }
  render();
}
