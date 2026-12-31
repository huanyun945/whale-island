import { afterEach, expect, test, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createMailbox } from "../src/server/mail/box";
import type { Incoming, Transport } from "../src/server/mail/transport";
import { sandbox } from "./sandbox";

const a = { id: "a", address: "a@example.org" };
const b = { id: "b", address: "b@example.org" };
const friend = "friend@example.org";
const stranger = "other@example.org";
const note = { subject: "岛上的风", text: "带来一封信。" };
const incoming: Incoming = { ...note, id: "1", from: friend, trusted: true };
const draft = { ...note, account: a.id, to: friend };
const policy = {
  account: a.id,
  mode: "review",
  allow: [friend],
  deny: [],
  direct: [],
  limit: 1,
  preview: "short",
};
const direct = { ...policy, mode: "auto", direct: [friend], confirm: true };
function setup(accounts = [a], root = sandbox(), world = "daylight") {
  const transport = {
    accounts,
    fetch: vi
      .fn<Transport["fetch"]>()
      .mockResolvedValue({ cursor: "1", messages: [incoming] }),
    send: vi.fn<Transport["send"]>().mockResolvedValue(undefined),
  };
  const box = createMailbox(root, world, transport);
  function call(
    name: string,
    data: object = {},
    admin = false,
    rid: string = crypto.randomUUID(),
  ): Promise<any> {
    return box.handle(name, data, admin, rid);
  }
  const owner = (name: string, data?: object, rid?: string) =>
    call(name, data, true, rid);
  return { root, transport, ...box, call, owner };
}
afterEach(() => vi.restoreAllMocks());

test("本地信箱只模拟；岛主拆信不消耗未读，一次提示跨重启，列表无正文", async () => {
  const { call, owner, root, sync, transport, notify, unread } = setup([]);
  await sync();
  expect((await call("mail_list")).accounts).toEqual([
    { id: "local", address: "resident@island.local" },
  ]);
  const posted = await owner("mail_post", { ...note, from: friend }, "post");
  expect(await owner("mail_post", { ...note, from: friend }, "post")).toEqual(
    posted,
  );
  const { id } = posted;
  expect((await call("mail_list")).letters[0]).not.toHaveProperty("text");
  expect((await owner("mail_read", { id })).text).toBe(note.text);
  expect(unread()).toBe(1);
  expect(notify()).toContain(note.text);
  expect(notify()).toBeUndefined();
  const reopened = setup([], root);
  expect(reopened.notify()).toBeUndefined();
  expect(reopened.unread()).toBe(1);
  expect(await reopened.call("mail_read", { id })).toMatchObject({
    status: "read",
  });
  expect(reopened.unread()).toBe(0);
  const reply = await reopened.call("mail_write", {
    ...draft,
    account: "local",
    replyTo: id,
  });
  const result = await reopened.owner("mail_review", {
    id: reply.id,
    decision: "approve",
    version: 1,
  });
  expect(result.status).toBe("sent");
  expect(transport.fetch).not.toHaveBeenCalled();
  expect(reopened.transport.send).not.toHaveBeenCalled();
  expect(readdirSync(root)).toEqual(["mail"]);
});

test("可疑与未知隔离，拒收优先，单封放行不能升级白名单；推送受当前策略控制", async () => {
  const { owner, call, unread, notify, sync, transport, root } = setup();
  const blocked = "blocked@example.org";
  await owner("mail_policy", {
    ...policy,
    allow: [friend, blocked],
    deny: [blocked],
    preview: "flag",
  });
  transport.fetch.mockResolvedValue({
    cursor: "4",
    messages: [
      incoming,
      { ...incoming, id: "2", trusted: false },
      { ...incoming, from: stranger, id: "3" },
      { ...incoming, from: blocked, id: "4", text: "不应落盘" },
    ],
  });
  await sync();
  const list = await call("mail_list");
  expect(list.accounts[1]).not.toHaveProperty("policy");
  expect(list.letters).toHaveLength(1);
  expect(unread()).toBe(1);
  expect(notify()).toBe("信箱有新信。");
  const { letters } = await owner("mail_list");
  expect(letters).toHaveLength(3);
  const held = letters.filter((m: any) => m.status === "held");
  expect(held).toHaveLength(2);
  const id = held[0].id;
  await expect(call("mail_read", { id })).rejects.toMatchObject({
    code: "MAIL_NOT_FOUND",
  });
  await expect(
    call("mail_write", { ...draft, replyTo: id, to: held[0].from }),
  ).rejects.toMatchObject({ code: "MAIL_REPLY" });
  await owner("mail_review", { id, decision: "release" });
  expect(unread()).toBe(2);
  expect(notify()).toBeUndefined();
  expect((await call("mail_list")).letters).toHaveLength(2);
  await owner("mail_policy", { ...policy, allow: [] });
  expect(unread()).toBe(1);
  await expect(
    call("mail_read", { id: list.letters[0].id }),
  ).rejects.toMatchObject({ code: "MAIL_NOT_FOUND" });
  const file = join(root, "mail", readdirSync(join(root, "mail"))[0]);
  expect(readFileSync(file, "utf8")).not.toContain("不应落盘");
});

test("按地址和世界隔离；增量游标和重复消息去重跨重启；更换身份不复用旧请求", async () => {
  const { owner, root, sync, call } = setup([a, b]);
  await owner("mail_policy", policy);
  await sync();
  expect((await owner("mail_list")).letters).toHaveLength(2);
  const id = (await call("mail_list")).letters[0].id;
  await call("mail_write", draft, false, "old");
  const reopened = setup([a], root);
  await reopened.sync();
  expect(reopened.transport.fetch).toHaveBeenCalledWith(a.id, "1");
  expect((await reopened.owner("mail_list")).letters).toHaveLength(2);
  const replaced = setup([{ ...a, address: "new@example.org" }], root);
  expect((await replaced.owner("mail_list")).letters).toEqual([]);
  await expect(replaced.owner("mail_read", { id })).rejects.toMatchObject({
    code: "MAIL_NOT_FOUND",
  });
  await expect(
    replaced.call("mail_write", draft, false, "old"),
  ).rejects.toMatchObject({ code: "REQUEST_CONFLICT" });
  await replaced.sync();
  expect(replaced.transport.fetch).toHaveBeenCalledWith(a.id, undefined);
  expect(replaced.unread()).toBe(0);
  expect(
    (await setup([a], root, "another").owner("mail_list")).letters,
  ).toEqual([]);
});

test("同账号并发同步合并，断线独立退避；同步期间变更的策略立即生效", async () => {
  const { owner, transport, sync, unread } = setup([a, b]);
  const now = vi.spyOn(Date, "now").mockReturnValue(1000);
  transport.fetch.mockRejectedValueOnce(new Error("offline"));
  const task = Promise.all([sync(), sync()]);
  await owner("mail_policy", { ...policy, account: b.id, mode: "off" });
  await task;
  expect(transport.fetch).toHaveBeenCalledTimes(2);
  expect(unread()).toBe(1);
  await sync();
  expect(transport.fetch).toHaveBeenCalledTimes(3);
  now.mockReturnValue(61000);
  await sync();
  expect(transport.fetch).toHaveBeenCalledTimes(5);
  expect((await owner("mail_list")).letters).toHaveLength(2);
});

test("拒绝越权、冒用发件人、群发、头注入和不匹配的回信", async () => {
  const { owner, call, sync, transport } = setup([a, b]);
  for (const op of ["mail_edit", "mail_review", "mail_post", "mail_policy"]) {
    await expect(call(op)).rejects.toMatchObject({ code: "FORBIDDEN" });
  }
  await owner("mail_policy", policy);
  await sync();
  const id = (await call("mail_list")).letters[0].id;
  for (const extra of [
    { to: `${friend},${stranger}` },
    { to: `A <${friend}>` },
    { to: `${friend}\r\nBcc: ${stranger}` },
    { from: stranger },
    { text: { html: "test" } },
    { html: "test" },
    { text: "" },
    { subject: "题\r\nBcc: x" },
  ])
    await expect(
      call("mail_write", { ...draft, ...extra }),
    ).rejects.toMatchObject({ code: "INVALID_PARAMS" });
  for (const extra of [{ account: b.id }, { to: stranger }])
    await expect(
      call("mail_write", { ...draft, replyTo: id, ...extra }),
    ).rejects.toMatchObject({ code: "MAIL_REPLY" });
  expect(transport.send).not.toHaveBeenCalled();
});

test("待审信编辑、名单或权限变化均使旧审批无效；按当前内容仅寄一次", async () => {
  const { owner, call, transport } = setup();
  const { id } = await call("mail_write", draft, false, "draft");
  const approve = { id, decision: "approve", version: 1 };
  await expect(
    owner("mail_review", { id, decision: "approve" }),
  ).rejects.toMatchObject({ code: "INVALID_PARAMS" });
  const edited = await owner("mail_edit", {
    id,
    ...note,
    text: "修改后",
    version: 1,
  });
  expect(edited).toMatchObject({ version: 2, status: "pending" });
  await expect(owner("mail_review", approve)).rejects.toMatchObject({
    code: "MAIL_CHANGED",
  });
  await owner("mail_policy", { ...policy, deny: [friend] });
  await expect(
    owner("mail_review", { ...approve, version: 2 }),
  ).rejects.toMatchObject({ code: "MAIL_CHANGED" });
  await expect(
    owner("mail_review", { ...approve, version: 3 }),
  ).rejects.toMatchObject({ code: "MAIL_BLOCKED" });
  await owner("mail_policy", { ...policy, mode: "off" });
  await expect(
    owner("mail_review", { ...approve, version: 4 }),
  ).rejects.toMatchObject({ code: "MAIL_OFF" });
  await owner("mail_policy", direct);
  expect((await call("mail_write", draft, false, "draft")).status).toBe(
    "pending",
  );
  expect(transport.send).not.toHaveBeenCalled();
  const current = { ...approve, version: 5 };
  const [r1, r2] = await Promise.all([
    owner("mail_review", current, "approve"),
    owner("mail_review", current, "approve"),
  ]);
  expect(r1).toEqual(r2);
  expect(r1.status).toBe("sent");
  await expect(owner("mail_review", current)).rejects.toMatchObject({
    code: "MAIL_STATE",
  });
  expect(transport.send).toHaveBeenCalledExactlyOnceWith(a.id, {
    id,
    to: friend,
    subject: note.subject,
    text: "修改后",
  });
});

test("免批须明确确认及精确地址；黑名单优先；并发请求与重启不绕过日限", async () => {
  const { call, owner, transport, root } = setup();
  await expect(
    owner("mail_policy", { ...direct, confirm: false }),
  ).rejects.toMatchObject({ code: "MAIL_CONFIRM" });
  await expect(
    owner("mail_policy", { ...direct, direct: ["*@example.org"] }),
  ).rejects.toMatchObject({ code: "INVALID_PARAMS" });
  await owner("mail_policy", { ...direct, deny: [friend] });
  await expect(call("mail_write", draft)).rejects.toMatchObject({
    code: "MAIL_BLOCKED",
  });
  await owner("mail_policy", direct);
  const other = await call("mail_write", { ...draft, to: stranger });
  expect(other.status).toBe("pending");
  expect(
    (
      await owner("mail_review", {
        id: other.id,
        version: 1,
        decision: "reject",
      })
    ).status,
  ).toBe("rejected");
  const send = () => call("mail_write", draft, false, "auto");
  const [x, y, z] = await Promise.all([
    send(),
    send(),
    call("mail_write", draft),
  ]);
  expect(x).toEqual(y);
  expect(x.status).toBe("sent");
  expect(z.status).toBe("pending");
  expect(transport.send).toHaveBeenCalledTimes(1);
  await expect(owner("mail_write", draft, "auto")).rejects.toMatchObject({
    code: "REQUEST_CONFLICT",
  });
  await expect(
    call("mail_write", { ...draft, subject: "另一件事" }, false, "auto"),
  ).rejects.toMatchObject({ code: "REQUEST_CONFLICT" });
  const restart = setup([a], root);
  expect((await restart.call("mail_write", draft)).status).toBe("pending");
  expect(restart.transport.send).not.toHaveBeenCalled();
});

test("过期实例不能重复批准，同步和发送完成按最新状态分别提交", async () => {
  const { call, owner, transport, root, unread } = setup();
  const { id, version } = await call("mail_write", draft);
  const other = setup([a], root);
  const action = { id, version, decision: "approve" };
  const pending = owner("mail_review", action);
  const posted = owner("mail_post", { from: friend, ...note });
  await expect(other.owner("mail_review", action)).rejects.toMatchObject({
    code: "MAIL_CHANGED",
  });
  await posted;
  expect((await pending).status).toBe("sent");
  expect(unread()).toBe(1);
  expect(setup([a], root).unread()).toBe(1);
  expect(transport.send).toHaveBeenCalledTimes(1);
  expect(other.transport.send).not.toHaveBeenCalled();
});

test("传输前已持久预留，断线或进程重启均不重新发送，异步完成不覆盖其他写入", async () => {
  const { call, owner, transport, root } = setup();
  await owner("mail_policy", direct);
  let fail!: () => void;
  transport.send.mockImplementationOnce(
    () =>
      new Promise((_, reject) => {
        fail = () => reject(new Error("offline"));
      }),
  );
  const first = call("mail_write", draft, false, "lost");
  const restart = setup([a], root);
  const retry = await restart.call("mail_write", draft, false, "lost");
  expect(retry.status).toBe("uncertain");
  expect(restart.transport.send).not.toHaveBeenCalled();
  await owner("mail_post", { ...note, from: friend });
  fail();
  expect(await first).toEqual(retry);
  const reopened = setup([a], root);
  expect(reopened.unread()).toBe(1);
  await expect(
    reopened.owner("mail_review", {
      id: retry.id,
      decision: "approve",
      version: 1,
    }),
  ).rejects.toMatchObject({ code: "MAIL_STATE" });
  expect((await reopened.call("mail_write", draft)).status).toBe("pending");
  expect(reopened.transport.send).not.toHaveBeenCalled();
});
