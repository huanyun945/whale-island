import { test, expect } from "vitest";
import { join } from "node:path";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createIsland } from "../src/server/api";
import { storage } from "../src/server/store";
import { sandbox } from "./sandbox";
import { connect } from "../examples/agent";
import type { Transport } from "../src/server/mail/transport";

test("既有密钥默认无信箱，显式开放后可看可写，关闭即收回，不丢额度或重新发钥匙", async () => {
  const d = sandbox();
  let time = Date.now();
  const boot = async () => {
    const { app, owner } = createIsland(
      d,
      undefined,
      () => time,
      () => 1,
    );
    const port = Number(
      new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
    );
    return {
      app,
      admin: connect(owner, port),
      arrive: async (pass: string) =>
        connect((await connect(pass, port)("arrive")).data.token, port),
    };
  };
  const seeded = await boot();
  const config = { enabled: true, confirm: true, cooldown: 5 };
  const pass = (await seeded.admin("configure_permit", config)).data.pass;
  await seeded.app.close();
  const folder = join(d, "permits"),
    file = join(folder, readdirSync(folder)[0]);
  const raw = JSON.parse(readFileSync(file, "utf8"));
  delete raw.mailbox;
  writeFileSync(file, JSON.stringify(raw));
  const { app, admin, arrive } = await boot();
  try {
    expect((await admin("get_permit")).data.mailbox).toBe(false);
    const letter = {
      from: "owner@island.local",
      subject: "来信",
      text: "测试私人内容",
    };
    const post = (await admin("mail_post", letter)).data;
    const first = await arrive(pass);
    expect((await first("glance")).mailNotice).toBeUndefined();
    await expect(first("mail_list")).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(first("play", { goal: "mailbox" })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    const update = (
      await admin("configure_permit", { ...config, mailbox: true })
    ).data;
    expect(update).toMatchObject({ mailbox: true, used: 1 });
    expect(update.pass).toBeUndefined();
    await expect(first("glance")).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    time += 300000;
    const second = await arrive(pass);
    expect((await second("glance")).mailNotice).toContain(letter.text);
    expect((await second("glance")).mailNotice).toBeUndefined();
    await expect(second("mail_read", { id: post.id })).rejects.toMatchObject({
      code: "OUT_OF_RANGE",
    });
    await second("play", { goal: "enter" });
    await second("play", { goal: "mailbox" });
    expect((await second("mail_read", { id: post.id })).data.text).toBe(
      letter.text,
    );
    const mail = {
      account: "local",
      to: letter.from,
      subject: "回信",
      replyTo: post.id,
      text: "回信正文",
    };
    const reply = (await second("mail_write", mail)).data;
    expect(reply.status).toBe("pending");
    await expect(
      second("mail_review", { id: reply.id, decision: "approve", version: 1 }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await admin("mail_review", {
      id: reply.id,
      decision: "approve",
      version: 1,
    });
    await second("play", { goal: "enter" });
    expect((await second("mail_status", { id: reply.id })).data).toEqual({
      id: reply.id,
      status: "sent",
      account: "local",
      outgoing: true,
    });
    await expect(second("mail_status", { id: post.id })).rejects.toMatchObject({
      code: "MAIL_NOT_FOUND",
    });
    expect(JSON.stringify(await second("get_diary_context"))).not.toMatch(
      /测试私人内容|回信正文/,
    );
    const note = "在门前停了一会儿。";
    const save = () => second("save_diary", { text: note }, "one-note");
    expect(await save()).toEqual(await save());
    const diary = join(d, "diaries");
    expect(readdirSync(diary)).toHaveLength(1);
    expect(
      JSON.parse(readFileSync(join(diary, readdirSync(diary)[0]), "utf8")).text,
    ).toEqual(note);
    await admin("configure_permit", { ...config, mailbox: false });
    await expect(second("mail_status", { id: reply.id })).rejects.toMatchObject(
      { code: "UNAUTHORIZED" },
    );
    time += 300000;
    const third = await arrive(pass);
    await expect(third("mail_status", { id: reply.id })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  } finally {
    await app.close();
  }
});

test("虚构传输：名单、自动寄件额度、待审批、拒发、远程状态与重复提交", async () => {
  const d = sandbox(),
    sent: string[] = [];
  const sender = "friend@example.org",
    denied = "blocked@example.org";
  const fake: Transport = {
    accounts: [{ id: "mock", address: "fish@example.org" }],
    fetch: async () => ({
      cursor: "test",
      messages: [sender, denied, "unknown@example.org"].map((from) => ({
        id: from,
        from,
        subject: from,
        text: "正文",
        trusted: true,
      })),
    }),
    send: async (_, m) => {
      sent.push(m.subject);
    },
  };
  const { app, owner } = createIsland(d, undefined, Date.now, () => 1, fake);
  try {
    const inject = async (method: string, payload: object) =>
      (
        await app.inject({
          method: "POST",
          url: "/api/v1/" + method,
          headers: {
            authorization: "Bearer " + owner,
            "x-request-id": crypto.randomUUID(),
          },
          payload,
        })
      ).json();
    await inject("mail_policy", {
      account: "mock",
      allow: [sender],
      deny: [denied],
      mode: "auto",
      confirm: true,
      direct: [sender],
      limit: 1,
      preview: "short",
    });
    const pass = (
      await inject("configure_permit", {
        enabled: true,
        confirm: true,
        mailbox: true,
      })
    ).data.pass;
    const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      ),
      call = connect((await connect(pass, port)("arrive")).data.token, port);
    expect((await call("play", { goal: "mailbox" })).mailNotice).toContain(
      sender,
    );
    const list = (await call("mail_list", { limit: 1 })).data;
    expect(list.total).toBe(1);
    expect(list.letters[0].from).toBe(sender);
    expect(list.accounts[1].policy).toBeUndefined();
    const send = (to: string, subject: string) =>
      call(
        "mail_write",
        { account: "mock", subject, to, text: "虚构内容" },
        subject,
      );
    expect((await send(sender, "msg1")).data.status).toBe("sent");
    expect((await send(sender, "msg1")).data.status).toBe("sent");
    expect(sent).toEqual(["msg1"]);
    expect((await send(sender, "msg2")).data.status).toBe("pending");
    expect((await send("other@example.org", "msg3")).data.status).toBe(
      "pending",
    );
    await expect(send(denied, "msg4")).rejects.toMatchObject({
      code: "MAIL_BLOCKED",
    });
    expect(
      (await call("mail_list", { offset: 2, limit: 2 })).data.letters,
    ).toHaveLength(2);
    expect(sent).toEqual(["msg1"]);
  } finally {
    await app.close();
  }
});

test("短查询与精准行动：在海边摆椅坐看晚霞，重载后起身、搬回森林，不重置世界", async () => {
  const d = sandbox(),
    { app, owner } = createIsland(d, undefined, Date.now, () => 1);
  try {
    const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      ),
      admin = connect(owner, port),
      call = connect((await admin("start_activity")).data.token, port);
    for (const topic of [
      "nearby",
      "places",
      "inventory",
      "garden",
      "sites",
      "furniture",
    ]) {
      const r = await call("inspect", { topic });
      expect(r.revision).toBe(0);
      expect(r.data.length).toBeLessThan(510);
      expect(r.activity.actions).toBe(30);
    }
    const play = (p: object) => call("play", p);
    await play({ goal: "examine", id: "flower-25-33" });
    await play({ goal: "pick", id: "flower-25-33" });
    await expect(
      play({ goal: "approach", id: "house-26-30", x: 1, y: 1 }),
    ).rejects.toMatchObject({ code: "INVALID_PARAMS" });
    await play({ goal: "approach", x: 43, y: 57 });
    expect((await call("inspect", { topic: "sites" })).data).toContain("44,57");
    await play({ goal: "place_at", item: "chair", x: 44, y: 57 });
    const id = storage(d).load().placed[0].id;
    expect((await call("inspect", { topic: "furniture" })).data).toContain(id);
    await play({ goal: "seat", id });
    await play({ goal: "sunset" });
    await call("end_activity");
    const persisted = storage(d).load();
    expect(persisted.seatId).toBe(id);
    expect(persisted.clock.minutes).toBe(1100);
    const next = connect((await admin("start_activity")).data.token, port);
    await next("play", { goal: "stand" });
    await next("play", { goal: "retrieve", id });
    await next("play", { goal: "place", item: "chair", area: "forest" });
    const w = storage(d).load();
    expect(w.seatId).toBeNull();
    expect(w.placed).toHaveLength(1);
    expect(w.placed[0].id).not.toBe(id);
    expect(w.inventory.chair).toBe(0);
  } finally {
    await app.close();
  }
});
