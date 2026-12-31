import { test, expect } from "vitest";
import { sandbox } from "./sandbox";
import { createIsland } from "../src/server/api";
import { connect } from "../examples/agent";
import { storage } from "../src/server/store";
import { appearance } from "../src/core/encounters";
import { fresh } from "../src/core/game";
import { stops } from "../src/core/map";
import { readFileSync, writeFileSync } from "node:fs";

test("信箱与世界隔离：白名单推送一次、靠近才可拆阅、观测时仍可审批但不能代写", async () => {
  const root = sandbox(),
    { app, owner } = createIsland(root, undefined, Date.now, () => 1);
  try {
    const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      ),
      admin = connect(owner, port);
    const from = "owner@island.local",
      text = "只在信箱里出现的字句",
      subject = "早安";
    const call = connect((await admin("start_activity")).data.token, port);
    const id = (await admin("mail_post", { from, subject, text })).data.id;
    const snapshot = await admin("snapshot", { since: 0 });
    expect(snapshot.unread).toBe(1);
    expect(snapshot.data).toBeNull();
    await expect(call("mail_read", { id })).rejects.toMatchObject({
      code: "OUT_OF_RANGE",
    });
    const go = () => call("play", { goal: "plant", crop: "radish" }, "plant-1");
    expect((await go()).mailNotice).toContain(text);
    expect((await go()).mailNotice).toBeUndefined();
    expect((await call("glance")).mailNotice).toBeUndefined();
    await call("move_to", { target: { id: "mailbox-29-30" } });
    expect((await call("mail_read", { id })).data.text).toEqual(text);
    await expect(call("mail_policy", {})).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    const letter = {
      account: "local",
      subject: "你好",
      to: from,
      text: "手写回信",
      replyTo: id,
    };
    await expect(admin("mail_write", letter)).rejects.toMatchObject({
      code: "AGENT_CONTROL",
    });
    const pending = (await call("mail_write", letter)).data;
    expect(pending.status).toBe("pending");
    expect(
      (
        await admin("mail_review", {
          id: pending.id,
          version: pending.version,
          decision: "approve",
        })
      ).data.status,
    ).toBe("sent");
    const state = await admin("snapshot");
    expect(state.unread).toBe(0);
    for (const item of [
      state,
      storage(root).load(),
      await call("get_diary_context"),
    ])
      expect(JSON.stringify(item)).not.toMatch(/只在信箱里出现的字句|手写回信/);
  } finally {
    await app.close();
  }
});
test("旧世界补齐菜圃，跨重启播种到收获", async () => {
  const d = sandbox(),
    s = storage(d);
  s.load();
  const file = d + "/saves/world.json",
    raw = JSON.parse(readFileSync(file, "utf8"));
  delete raw.garden;
  writeFileSync(file, JSON.stringify(raw));
  expect(s.load().garden).toEqual({});
  for (const first of [true, false]) {
    const { app, owner } = createIsland(d, undefined, Date.now, () => 1);
    try {
      const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      );
      const admin = connect(owner, port),
        agent = connect((await admin("start_activity")).data.token, port);
      if (first) {
        await agent("play", { goal: "plant", crop: "tomato" });
        await agent("play", { goal: "water" });
      } else {
        expect((await agent("get_garden")).data[0].watered).toBe(true);
        await agent("play", { goal: "rest", minutes: 240 });
        await agent("play", { goal: "harvest" });
        expect((await agent("get_inventory")).data.items.tomato).toBe(1);
      }
    } finally {
      await app.close();
    }
  }
});
test("新增的四种见闻有实际的锚点", () => {
  const w = fresh();
  expect(appearance(w, 0, true)?.kind).toBe("sparrow");
  w.player = stops.tower;
  expect(appearance(w, 0, true)?.kind).toBe("sail");
  w.player = stops.beach;
  expect(appearance(w, 0.4, true)?.kind).toBe("fish_jump");
  w.placed.push({ id: "placed-1", x: 44, y: 57, kind: "chair" });
  expect(appearance(w, 0.4, true)?.kind).toBe("gull");
});
