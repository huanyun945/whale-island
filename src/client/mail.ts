import "./mail.css";
import { mountAccounts } from "./mailAccounts";
import { parseAddresses } from "../core/mailAddresses";

const statuses = {
  unread: "未读",
  read: "已读",
  held: "待筛选",
  pending: "待审批",
  sent: "已寄出",
  rejected: "已拒绝",
  failed: "寄送失败",
  uncertain: "结果未知",
};
type Letter = {
  id: string;
  account: string;
  from: string;
  to: string;
  subject: string;
  status: keyof typeof statuses;
  outgoing: boolean;
  version: number;
};
type FullLetter = Letter & { text: string };
type Account = {
  id: string;
  address: string;
  policy: {
    mode: "off" | "review" | "auto";
    allow: string[];
    deny: string[];
    direct: string[];
    limit: number;
    preview: "flag" | "short" | "long";
  };
};
const folders = {
  inbox: "收件箱",
  held: "待筛选",
  pending: "待审批",
  history: "寄件记录",
  policy: "投递设置",
};
type Folder = keyof typeof folders;
function folderOf(l: Letter): Folder {
  if (l.status === "pending" || l.status === "held") return l.status;
  return l.outgoing ? "history" : "inbox";
}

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
function button(text: string, action: () => void, cls = "") {
  const b = el("button", cls, text);
  b.type = "button";
  b.onclick = action;
  return b;
}
function label(text: string, control: HTMLElement) {
  const field = el("label");
  field.append(el("span", "", text), control);
  return field;
}
function input(value: string, type = "text") {
  const field = el("input");
  field.type = type;
  field.required = true;
  field.value = value;
  return field;
}
function select(options: string[][], value: string) {
  const field = el("select");
  for (const [id, title] of options) field.add(new Option(title, id));
  field.value = value;
  return field;
}
function badge(status: Letter["status"]) {
  return el("span", `mb-tag mb-${status}`, statuses[status]);
}
function accountName(a: Account) {
  return `${a.address} · ${a.id === "local" ? "本地模拟" : "真实邮箱"}`;
}
function address(kind: string, value: string) {
  const line = el("div", "mb-address");
  line.append(el("span", "", kind), el("bdi", "", value));
  return line;
}
function stationery(from: string, to: string, subject: string, text: string) {
  const paper = el("article");
  paper.append(
    el("h3", "", subject),
    address("发件人", from),
    address("收件人", to),
    el("div", "mb-text", text),
  );
  return paper;
}

export function openMailbox(
  call: (method: string, args: object) => Promise<any>,
  observing: boolean,
  near: boolean,
  resident = "住客",
): void {
  if (document.querySelector("dialog.island-mail[open]")) return;
  let accounts: Account[] = [],
    letters: Letter[] = [];
  let folder: Folder = "inbox",
    accountId = "",
    busy = false,
    dirty = false;
  const box = el("dialog", "paper island-mail");
  box.setAttribute("aria-label", "岛上信箱");
  const top = el("div", "mb-top"),
    sidebar = el("div", "mb-side"),
    main = el("div", "mb-main");
  const message = el("div", "mb-message"),
    page = el("div", "mb-page");
  message.setAttribute("role", "status");
  page.tabIndex = -1;
  main.append(message, page);
  box.append(top, sidebar, main);
  const canWrite = !observing && near;
  const mode = observing
    ? "岛主观测 · 不代住客写信"
    : near
      ? "手动模式 · 信箱旁"
      : "走到信箱旁才可写信";
  const leave = () => !dirty || window.confirm("放弃尚未保存的修改吗？");
  const close = button(
    "×",
    () => {
      if (leave()) box.close();
    },
    "mb-close",
  );
  close.setAttribute("aria-label", "关闭信箱");
  const title = el("div", "mb-title");
  title.append(el("strong", "", "岛上信箱"), el("small", "", mode));
  const post = button(
    `投信给${resident}`,
    () => {
      if (leave()) compose("post");
    },
    "mb-primary",
  );
  const write = button(
    "写信",
    () => {
      if (leave()) compose("write");
    },
    "mb-secondary",
  );
  write.hidden = !canWrite;
  top.append(el("span", "mb-envelope"), title, post, write, close);
  box.onkeydown = (e) => e.stopPropagation();
  box.oncancel = (e) => {
    if (!leave()) e.preventDefault();
  };
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();

  function notify(text: string, error = false) {
    message.textContent = text;
    message.classList.toggle("mb-error", error);
  }
  async function run(task: () => Promise<void>) {
    if (busy) return;
    busy = true;
    page.inert = sidebar.inert = post.disabled = write.disabled = true;
    notify("正在处理…");
    try {
      await task();
    } catch (e) {
      notify((e as Error).message, true);
    } finally {
      busy = false;
      page.inert = sidebar.inert = post.disabled = write.disabled = false;
      if (box.open && !box.contains(document.activeElement)) page.focus();
    }
  }
  function tabs() {
    sidebar.replaceChildren();
    for (const id of Object.keys(folders) as Folder[]) {
      const tab = button(folders[id], () => {
        if (!leave()) return;
        folder = id;
        overview();
      });
      if (id === folder) tab.setAttribute("aria-current", "page");
      const count = letters.filter((l) =>
        id === "inbox" ? l.status === "unread" : l.status === id,
      ).length;
      if (count) tab.append(el("span", "mb-count", String(count)));
      sidebar.append(tab);
    }
  }
  function view(heading: string, action?: HTMLButtonElement) {
    dirty = false;
    notify("");
    tabs();
    const bar = el("div", "mb-bar");
    bar.append(el("h2", "", heading));
    if (action) bar.append(action);
    page.replaceChildren(bar);
    page.scrollTop = 0;
    if (!busy) page.focus();
  }
  async function reload(note = "") {
    const { data } = await call("mail_list", {});
    accounts = data.accounts;
    letters = data.letters;
    overview();
    notify(note);
  }
  // Never leave the submit button live if the mutation succeeded but refreshing failed.
  async function done(note: string, target: Folder) {
    folder = target;
    view(note, refresh());
    try {
      await reload(note);
    } catch (e) {
      notify(`列表未更新，请刷新。${(e as Error).message}`, true);
    }
  }
  function refresh() {
    return button("刷新", () => {
      if (leave()) void run(() => reload());
    });
  }
  function overview() {
    view(folders[folder], refresh());
    if (folder === "policy") {
      page.append(
        button("添加 / 管理邮箱", manageAccounts, "mb-primary"),
        el(
          "p",
          "mb-tip",
          "可配置网易 163 和 Gmail。下方投递规则针对当前已加载的账户。",
        ),
      );
      if (accounts.length)
        settings(accounts.find((a) => a.id === accountId) ?? accounts[0]);
      return;
    }
    if (!accounts.some((a) => a.id !== "local")) {
      page.append(
        el(
          "p",
          "mb-tip",
          "本地模拟 · 不寄往互联网。接入真实邮箱：投递设置 → 添加 / 管理邮箱。",
        ),
      );
    }
    const list = letters.filter((l) => folderOf(l) === folder);
    const empty = {
      inbox: "还没有来信",
      held: "没有待筛选的来信",
      pending: "没有待审批的寄信",
      history: "还没有寄件记录",
    };
    if (!list.length) {
      const blank = el("div", "mb-empty");
      blank.append(el("span", "mb-envelope"), el("b", "", empty[folder]));
      if (folder === "inbox")
        blank.append(el("small", "", "写一封岛内信，留给住客慢慢读。"));
      page.append(blank);
    }
    for (const letter of list) {
      const row = button("", () => run(() => read(letter.id)), "mb-letter");
      const heading = el("b", "", letter.subject);
      const peer = letter.outgoing
        ? `寄给 ${letter.to}`
        : `来自 ${letter.from}`;
      const contact = el(
        "small",
        "",
        accounts.length > 1
          ? `${letter.account === "local" ? "本地模拟" : "真实邮箱"} · ${peer}`
          : peer,
      );
      row.append(heading, badge(letter.status), contact);
      page.append(row);
    }
  }
  async function read(id: string) {
    const letter: FullLetter = (await call("mail_read", { id })).data;
    const { version, from, to, status, subject, text, account } = letter;
    letters = letters.map((l) => (l.id === id ? letter : l));
    view("信件详情", button("返回列表", overview));
    const local = account === "local";
    const note = el(
      "div",
      "mb-meta",
      local ? "本地模拟 · 不寄往互联网" : "真实邮箱",
    );
    note.prepend(badge(status));
    page.append(note, stationery(from, to, subject, text));
    if (status === "unread")
      page.append(el("p", "mb-tip", "岛主查看不会改变住客的未读标记。"));
    const actions = el("div", "mb-actions");
    function review(decision: "reject" | "release" | "approve") {
      void run(async () => {
        const args = { id, decision, version };
        if (decision === "approve") return submitMail("mail_review", args);
        await call("mail_review", args);
        await done(decision === "reject" ? "已拒绝" : "已放行来信", folder);
      });
    }
    if (status === "pending" || status === "held") {
      if (status === "pending") {
        actions.append(
          button("拒绝", () => review("reject"), "mb-danger"),
          button("编辑待发信", () => compose("edit", letter), "mb-secondary"),
          button(
            local ? "批准模拟寄出" : "批准并寄出",
            () => review("approve"),
            "mb-primary",
          ),
        );
      } else {
        page.append(
          el(
            "p",
            "mb-tip",
            "发件人或内容尚未通过筛选。放行后住客可以阅读这封信，不会把地址加入允许名单。",
          ),
        );
        actions.append(
          button("放行来信", () => review("release"), "mb-primary"),
        );
      }
    } else if (
      !letter.outgoing &&
      canWrite &&
      (status === "read" || status === "unread")
    ) {
      actions.append(
        button("回信", () => compose("write", letter), "mb-primary"),
      );
    } else if (status === "uncertain") {
      page.append(
        el("p", "mb-tip", "无法确认是否已寄出。请先核对邮箱，避免重复寄送。"),
      );
    }
    page.append(actions);
  }
  async function submitMail(
    method: "mail_write" | "mail_review",
    args: object,
  ) {
    try {
      const { data } = await call(method, args);
      await done(
        data.status === "uncertain"
          ? "结果未知，请核对邮箱，避免重复寄送。"
          : (statuses[data.status as Letter["status"]] ??
              "已提交，请核对寄件记录"),
        data.status === "pending" ? "pending" : "history",
      );
    } catch (e) {
      if (
        e instanceof TypeError ||
        (e instanceof DOMException &&
          ["AbortError", "TimeoutError"].includes(e.name))
      ) {
        await done(
          "连接中断，请先核对寄件记录和邮箱，避免重复寄送。",
          "history",
        );
      } else throw e;
    }
  }
  function formFor(onSubmit: () => void, caption: string) {
    const form = el("form"),
      submit = el("button", "mb-primary", caption);
    form.autocomplete = "off";
    form.oninput = () => {
      dirty = true;
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      onSubmit();
    };
    form.append(submit);
    page.append(form);
    return form;
  }
  // The confirmation uses a snapshot of the exact values submitted, not live form fields.
  function confirmStep(
    form: HTMLFormElement,
    summary: HTMLElement,
    caption: string,
    confirm: () => Promise<void>,
  ) {
    form.hidden = true;
    const actions = el("div", "mb-actions");
    actions.append(
      button(
        "返回修改",
        () => {
          notify("");
          summary.remove();
          actions.remove();
          form.hidden = false;
        },
        "mb-secondary",
      ),
      button(caption, () => run(confirm), "mb-primary"),
    );
    page.append(summary, actions);
    page.scrollTop = 0;
    page.focus();
  }
  function compose(kind: "post" | "write" | "edit", original?: FullLetter) {
    const posting = kind === "post",
      editing = kind === "edit";
    if (kind === "write" && !canWrite) return;
    view(
      posting
        ? `投信给${resident}`
        : editing
          ? "编辑待发信"
          : original
            ? "回信"
            : "写信",
      button("取消", () => {
        if (leave()) overview();
      }),
    );
    const from = input("", "email"),
      to = input(original?.from ?? "", "email");
    to.readOnly = !!original;
    const choices = original
      ? accounts.filter((a) => a.id === original.account)
      : accounts;
    const sender = select(
      choices.map((a) => [a.id, accountName(a)]),
      choices[0]?.id ?? "",
    );
    const subject = input(
      editing
        ? original!.subject
        : original
          ? `Re: ${original.subject}`.slice(0, 160)
          : "",
    );
    subject.maxLength = 160;
    const text = el("textarea", "mb-body");
    text.required = true;
    text.maxLength = 5000;
    text.value = editing ? original!.text : "";
    const form = formFor(
      () => {
        const content = { subject: subject.value, text: text.value };
        if (!content.subject.trim() || !content.text.trim())
          return notify("请填写主题和正文。", true);
        if (posting)
          return run(async () => {
            const { data } = await call("mail_post", {
              from: from.value,
              ...content,
            });
            await done(
              data.status === "held" ? "已投入待筛选" : "已投递岛内信",
              data.status === "held" ? "held" : "inbox",
            );
          });
        if (editing)
          return run(async () => {
            const { id, version } = original!;
            await call("mail_edit", { id, version, ...content });
            await done("修改已保存，请重新核对后审批。", "pending");
          });
        const a = choices.find((a) => a.id === sender.value);
        if (!a || a.policy.mode === "off")
          return notify("该账户未开启寄信，请检查投递设置。", true);
        const args = {
          account: a.id,
          to: to.value,
          ...content,
          ...(original && { replyTo: original.id }),
        };
        const summary = stationery(a.address, args.to, args.subject, args.text);
        const direct =
          a.policy.mode === "auto" &&
          a.policy.direct.includes(args.to.toLowerCase());
        summary.prepend(
          el(
            "p",
            "mb-tip",
            a.id === "local"
              ? "仅本地模拟，不寄往互联网。"
              : direct
                ? "真实邮箱 · 如有剩余免批额度，将立即寄出。"
                : "真实邮箱 · 提交后等待岛主审批。",
          ),
        );
        confirmStep(form, summary, "确认提交", () =>
          submitMail("mail_write", args),
        );
      },
      posting ? "投入信箱" : editing ? "保存修改，不寄出" : "核对信件",
    );
    form.prepend(label("主题", subject), label("正文", text));
    if (posting)
      form.prepend(
        el("p", "mb-tip", "仅在岛内投给住客，不通过真实邮箱寄送。"),
        label("署名邮箱", from),
      );
    else if (editing)
      form.prepend(
        address("发件人", original!.from),
        address("收件人", original!.to),
      );
    else form.prepend(label("发件账户", sender), label("收件人", to));
  }

  function manageAccounts() {
    if (!leave()) return;
    void run(async () => {
      const { data } = await call("mail_accounts", {});
      if (!box.open) return;
      view(
        "添加 / 管理邮箱",
        button("返回投递设置", () => {
          if (leave()) overview();
        }),
      );
      mountAccounts(
        page,
        data,
        async (payload) => {
          const result = await call("mail_configure", payload);
          return result.data;
        },
        (value) => {
          dirty = value;
        },
      );
    });
  }
  function settings(a: Account) {
    const p = a.policy;
    const account = select(
      accounts.map((item) => [item.id, accountName(item)]),
      a.id,
    );
    account.onchange = () => {
      if (!leave()) {
        account.value = a.id;
        return;
      }
      accountId = account.value;
      overview();
    };
    page.append(label("管理账户", account));
    const mode = select(
      [
        ["off", "关闭寄信"],
        ["review", "逐封审批"],
        ["auto", "允许免批寄信"],
      ],
      p.mode,
    );
    const limit = input(String(p.limit), "number");
    limit.min = "1";
    limit.max = "100";
    const preview = select(
      [
        ["flag", "仅提示有信"],
        ["short", "简短预览"],
        ["long", "较长预览"],
      ],
      p.preview,
    );
    const list = (title: string, values: string[], example: string) => {
      const field = el("textarea");
      field.rows = 2;
      field.value = values.join("\n");
      field.placeholder = example;
      field.setAttribute("aria-label", title);
      field.spellcheck = false;
      const group = label(title, field),
        error = el("small", "mb-list-error");
      error.setAttribute("role", "alert");
      group.append(
        el(
          "small",
          "mb-list-help",
          "一行一个，也可用空格、逗号（, ，）或分号（; ；）分隔。",
        ),
        error,
      );
      field.oninput = () => {
        error.textContent = "";
        field.removeAttribute("aria-invalid");
      };
      function check() {
        const parsed = parseAddresses(field.value);
        error.textContent = parsed.error;
        field.setAttribute("aria-invalid", String(!!parsed.error));
        return parsed;
      }
      return { group, field, check };
    };
    const allow = list(
        a.id === "local"
          ? "白名单（岛内投信默认通过）"
          : "白名单 · 其余来信待筛选",
        p.allow,
        "friend@example.com，family@example.net",
      ),
      deny = list(
        "黑名单 · 收发双向",
        p.deny,
        "blocked@example.com; noreply@example.net",
      ),
      direct = list(
        "免批收件人 · 仅免批模式生效",
        p.direct,
        "trusted@example.com\nfamily@example.net",
      );
    const form = formFor(() => {
      const parsedAllow = allow.check(),
        parsedDeny = deny.check(),
        parsedDirect = direct.check();
      const invalid = [allow, deny, direct].find(
        (v) => v.field.getAttribute("aria-invalid") === "true",
      );
      if (invalid) {
        invalid.field.focus();
        notify("请修正标出的邮箱地址。", true);
        return;
      }
      const args = {
        account: a.id,
        mode: mode.value,
        limit: limit.valueAsNumber,
        preview: preview.value,
        allow: parsedAllow.values,
        deny: parsedDeny.values,
        direct: parsedDirect.values,
      };
      const save = async (confirm = false) => {
        await call("mail_policy", confirm ? { ...args, confirm: true } : args);
        await done("投递设置已保存", "policy");
      };
      const auto = args.mode === "auto";
      if (auto && !args.direct.length)
        return notify("请至少填写一个免批收件地址。", true);
      const blocked = args.deny.filter((addr) => !p.deny.includes(addr));
      if (!auto && !blocked.length) return run(() => save());
      const scope = el("article");
      scope.append(
        el("h3", "", auto ? "确认开启免批寄信？" : "确认加入拒绝名单？"),
        el("p", "mb-tip", accountName(a)),
      );
      if (auto) {
        scope.append(
          address("免批", args.direct.join("、")),
          el(
            "p",
            "",
            `仅以上精确地址可免批，每天合计最多 ${args.limit} 封。其他收件人或超额信件仍需逐封审批。`,
          ),
          el(
            "p",
            "",
            a.id === "local"
              ? "仅本地模拟，不寄往互联网。"
              : "住客可以直接向这些地址发送真实邮件，寄出后不能撤回。",
          ),
        );
      }
      if (args.deny.length)
        scope.append(
          address("拒绝", args.deny.join("、")),
          el(
            "p",
            "",
            "拒绝名单优先：禁止收发，并从岛上信箱删除这些地址的历史来信。",
          ),
        );
      confirmStep(
        form,
        scope,
        auto ? "确认开启免批" : "确认拒绝并删除来信",
        () => save(auto),
      );
    }, "保存设置");
    const pair = el("div", "mb-pair");
    pair.append(label("寄信方式", mode), label("每日免批上限（1–100）", limit));
    form.prepend(
      pair,
      label("来信预览", preview),
      el(
        "p",
        "mb-tip",
        "保存时自动去重，每组最多 100 个地址。黑名单优先，禁止收发，并删除岛上已有的相应来信。",
      ),
      allow.group,
      deny.group,
      direct.group,
    );
  }
  view("岛上信箱", refresh());
  void run(() => reload());
}
