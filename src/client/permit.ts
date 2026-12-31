import "./permit.css";

type Permit = {
  broken?: boolean;
  available: boolean;
  enabled: boolean;
  mailbox: boolean;
  daily: number;
  cooldown: number;
  seconds: number;
  actions: number;
  calls: number;
  used: number;
  nextAt: number;
  active: boolean;
  pass?: string;
};
type Api = (method: string, args: object) => Promise<any>;

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = "",
  text = "",
) => {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
};
const action = (text: string, fn: () => void, cls = "") => {
  const b = el("button", cls, text);
  b.type = "button";
  b.onclick = fn;
  return b;
};
const field = (
  title: string,
  value: number,
  min: number,
  max: number,
  unit: string,
) => {
  const label = el("label", "permit-field");
  label.append(el("span", "", title));
  const input = el("input");
  input.type = "number";
  input.min = String(min);
  input.max = String(max);
  input.step = "1";
  input.value = String(value);
  input.required = true;
  input.setAttribute("aria-label", title);
  label.append(input, el("small", "", unit));
  return { label, input };
};

export function openPermit(
  api: Api,
  reload: () => Promise<void>,
  current: Permit,
) {
  document.querySelector("dialog.island-permit")?.remove();
  const dialog = el("dialog", "island-permit");
  const card = el("section", "permit-card");
  const head = el("div", "permit-head");
  head.append(
    el("div", "permit-kicker", "住客资料 · 权限设置"),
    el("h2", "", "自主上岛许可"),
  );
  head.append(action("关闭", () => dialog.close(), "permit-close"));
  card.append(head);
  card.append(
    el(
      "p",
      "permit-copy",
      "允许本地住客 Agent 在限定时间和预算内代为游岛。许可默认关闭；未开通时不会创建密钥。预览不能开启许可，也不会生成密钥。",
    ),
  );
  const scope = el("div", "permit-note");
  scope.append(
    el("strong", "", "允许范围"),
    el("p", "", "默认仅限游戏、形象、署名与日记。使用信箱需要单独授权。"),
  );
  card.append(scope);
  card.append(
    el(
      "p",
      "permit-note permit-warning",
      "冷却按两次自主活动开始时间计算；每日次数、单次时长、行动数和调用数均有上限。关闭、修改设置或轮换密钥会立即结束当前自主活动；手动授权活动不受影响。可随时撤销许可。",
    ),
  );
  const form = el("form", "permit-form");
  const enabled = el("input");
  enabled.type = "checkbox";
  enabled.checked = current.enabled;
  const toggle = el("label", "permit-toggle");
  toggle.append(
    enabled,
    el("span", "", current.enabled ? "许可已开启" : "许可已关闭"),
  );
  const mail = el("input");
  mail.type = "checkbox";
  mail.checked = !!current.mailbox;
  mail.disabled = !current.available || !current.enabled;
  const mailToggle = el("label", "permit-toggle");
  mailToggle.append(mail, el("span", "", "允许自主活动使用信箱"));
  enabled.addEventListener("change", () => {
    mail.disabled = !current.available || !enabled.checked;
  });
  form.append(
    toggle,
    mailToggle,
    el(
      "p",
      "permit-hint",
      "来信可能进入模型上下文。寄信沿用各账号现有策略，免审批收件人可能直接收到真实邮件。请先核对「信箱 → 投递设置」。取消勾选并保存可单独关闭。",
    ),
  );
  form.onsubmit = (e) => e.preventDefault();
  const available = current.available;
  if (!available) {
    enabled.disabled = true;
    card.append(
      el(
        "p",
        "permit-note permit-warning",
        current.broken
          ? "许可文件异常，自主上岛已停用。请检查备份。"
          : "这里是预览岛。请从 npm start 启动正式岛，在正式岛开启许可。",
      ),
    );
  }
  const daily = field("每日自主活动", current.daily, 1, 10, "次 / 日");
  const cooldown = field("开始间冷却", current.cooldown, 5, 1440, "分钟");
  const seconds = field(
    "单次时长",
    Math.round(current.seconds / 60),
    1,
    15,
    "分钟",
  );
  const actions = field("单次行动上限", current.actions, 1, 30, "次");
  const calls = field("单次调用上限", current.calls, 1, 100, "次");
  const fields = el("div", "permit-fields");
  for (const f of [daily, cooldown, seconds, actions, calls])
    fields.append(f.label);
  form.append(fields);
  const snapshot = () => ({
    mailbox: mail.checked,
    enabled: enabled.checked,
    daily: Number(daily.input.value),
    cooldown: Number(cooldown.input.value),
    seconds: Number(seconds.input.value) * 60,
    actions: Number(actions.input.value),
    calls: Number(calls.input.value),
  });
  form.append(
    el(
      "p",
      "permit-status",
      current.active
        ? "当前有自主活动运行中。"
        : `今日已使用 ${current.used} / ${current.daily} 次。`,
    ),
  );
  form.append(
    el(
      "p",
      "permit-hint",
      "DSH 设置 WHALE_PASS，并勾选「作为密钥」。此密钥只供本地住客 Agent 使用，不能发给模型。",
    ),
  );
  const secretBox = el("div", "permit-secret");
  secretBox.hidden = true;
  secretBox.append(
    el("label", "", "本次返回的密钥 · 请立即保存，之后不再显示"),
  );
  const secret = el("input");
  secret.type = "password";
  secret.readOnly = true;
  secret.autocomplete = "new-password";
  secretBox.append(secret);
  let visible = false;
  const reveal = action(
    "显示",
    () => {
      visible = !visible;
      secret.type = visible ? "text" : "password";
      reveal.textContent = visible ? "隐藏" : "显示";
    },
    "permit-secondary",
  );
  secretBox.append(reveal);
  const copy = action(
    "复制密钥",
    async () => {
      try {
        await navigator.clipboard.writeText(secret.value);
        copy.textContent = "已复制";
      } catch {
        secret.select();
      }
    },
    "permit-secondary",
  );
  secretBox.append(copy);
  form.append(secretBox);
  const footer = el("div", "permit-actions");
  footer.append(action("取消", () => dialog.close(), "permit-secondary"));
  const revoke = action(
    "关闭并撤销",
    async () => {
      try {
        await api("configure_permit", { enabled: false });
        secret.value = "";
        dialog.close();
        await reload();
      } catch (e) {
        error.textContent = (e as Error).message;
      }
    },
    "permit-danger",
  );
  revoke.hidden = !current.enabled;
  footer.append(revoke);
  let rotateNext = false;
  const rotate = action(
    "轮换自主密钥",
    () => {
      rotateNext = true;
      error.textContent = "确认后将轮换密钥并结束当前自主活动。";
    },
    "permit-secondary",
  );
  rotate.hidden = !current.enabled;
  footer.append(rotate);
  const save = action(
    current.enabled ? "保存设置" : "确认开启许可",
    async () => {
      const config = snapshot();
      if (!available) {
        error.textContent = "预览状态不能开启许可。";
        return;
      }
      if (!config.enabled) {
        error.textContent = "请先勾选开启许可，或使用「关闭并撤销」。";
        return;
      }
      if (
        config.mailbox &&
        !current.mailbox &&
        !window.confirm(
          "允许持有这把自主密钥的住客读取可见来信并写信或回复？已配置的免审批地址可直接收到真实邮件。请确保该工具仅供这位住客使用。",
        )
      )
        return;
      const numbers = [daily, cooldown, seconds, actions, calls];
      if (numbers.some((x) => !x.input.reportValidity())) return;
      save.disabled = true;
      error.textContent = "";
      try {
        const result = await api("configure_permit", {
          ...config,
          ...(rotateNext ? { rotate: true } : {}),
          confirm: true,
        });
        rotateNext = false;
        current.mailbox = result.data?.mailbox === true;
        if (result.data?.pass) {
          visible = false;
          secret.type = "password";
          reveal.textContent = "显示";
          copy.textContent = "复制密钥";
          secret.value = result.data.pass;
          secretBox.hidden = false;
          current.enabled = true;
          rotate.hidden = false;
          revoke.hidden = false;
          save.textContent = "保存设置";
          secretBox.scrollIntoView({ block: "center" });
        } else {
          secret.value = "";
          secretBox.hidden = true;
        }
        if (secret.value) {
          await reload();
        } else {
          dialog.close();
          await reload();
        }
      } catch (e) {
        error.textContent = (e as Error).message;
      } finally {
        save.disabled = false;
      }
    },
    "permit-primary",
  );
  if (!available) {
    save.disabled = true;
    fields.inert = true;
  }
  if (current.nextAt > Date.now())
    form.append(
      el(
        "p",
        "permit-status",
        `冷却至 ${new Date(current.nextAt).toLocaleString()}`,
      ),
    );
  footer.append(save);
  form.append(footer);
  const error = el("p", "permit-error");
  error.setAttribute("role", "alert");
  form.append(error);
  enabled.onchange = () => {
    toggle.lastElementChild!.textContent = enabled.checked
      ? "许可已开启"
      : "许可已关闭";
  };
  card.append(form);
  dialog.append(card);
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    secret.value = "";
    dialog.remove();
  });
  document.body.append(dialog);
  dialog.showModal();
}
