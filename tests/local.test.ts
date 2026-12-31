import { test, expect } from "vitest";
import { sandbox } from "./sandbox";
import { createIsland } from "../src/server/api";
import { storage } from "../src/server/store";
import { fresh, act } from "../src/core/game";
import { outing } from "../src/core/outing";
import { sprite } from "../src/client/art";
import { connect, islandTool } from "../examples/agent";

test("同一场钓鱼：单次本地意图与逐动作结果一致，路径不回传，逐步计费", async () => {
  const dir = sandbox(),
    { app, owner } = createIsland(dir);
  try {
    const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      ),
      admin = connect(owner, port);
    const start = storage(dir).load(),
      { data } = await admin("start_activity", { actions: 4 }),
      agent = connect(data.token, port);
    const brief = await agent("glance");
    expect(brief.revision).toBe(0);
    expect(brief.activity.actions).toBe(4);
    const cmd = { goal: "fish", count: 3 },
      r = await agent("play", cmd, "trip");
    expect(await agent("play", cmd, "trip")).toEqual(r);
    expect(r.activity.actions).toBe(0);
    expect(r.activity.calls).toBe(98);
    expect(r.activity.active).toBe(false);
    expect(r.data).toContain("抛竿3次");
    expect(JSON.stringify(r)).not.toMatch(/path|worldId|inventory/);
    let expected = act(start, { name: "move_to", target: "beach" }).world;
    for (let i = 0; i < 3; i++)
      expected = act(expected, { name: "fish" }).world;
    expect(storage(dir).load()).toEqual(expected);
  } finally {
    await app.close();
  }
});

test("预算不足、错误参数、暂停时不落半份存档；允许住客主动退出", async () => {
  const dir = sandbox(),
    { app, owner } = createIsland(dir);
  try {
    const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      ),
      admin = connect(owner, port);
    const { data } = await admin("start_activity", { actions: 2 }),
      call = connect(data.token, port),
      use = islandTool(call);
    await expect(
      call("play", { goal: "fish", count: 3 }),
    ).rejects.toMatchObject({ code: "BUDGET_EXHAUSTED" });
    await expect(
      call("play", { goal: "fish", count: 6 }),
    ).rejects.toMatchObject({ code: "INVALID_PARAMS" });
    expect(storage(dir).load().revision).toBe(0);
    expect((await call("get_activity_status")).data.actions).toBe(2);
    await admin("pause_world");
    await expect(use({ goal: "walk", area: "forest" })).rejects.toMatchObject({
      code: "WORLD_PAUSED",
    });
    expect((await use({ goal: "leave" })).active).toBe(false);
  } finally {
    await app.close();
  }
});

test("森林采集、散步、摆椅和停留各自独立", () => {
  const w = fresh(),
    a = outing(
      w,
      { goal: "gather", item: "mushroom", area: "forest", count: 2 },
      5,
    );
  expect(a.world.inventory.mushroom).toBe(2);
  expect(w.revision).toBe(0);
  const b = outing(w, { goal: "walk", area: "tower" }, 1);
  expect(b.steps).toBe(1);
  const c = outing(b.world, { goal: "place", item: "chair", area: "beach" }, 2);
  expect(c.world.placed[0].kind).toBe("chair");
  const d = outing(c.world, { goal: "rest", minutes: 20 }, 1);
  expect(d.world.clock.minutes - c.world.clock.minutes).toBe(20);
});

test("探险家 7 帧非空、珊瑚帽与青绿衣、脚底固定、背面没有脸", () => {
  const poses = new Set<string>();
  for (let frame = 0; frame < 7; frame++) {
    const pixels: string[] = [],
      colors = new Set<string>();
    let bottom = -99;
    const ctx = {
      fillStyle: "#123456",
      fillRect(x: number, y: number, width: number) {
        pixels.push(`${x},${y},${width},${this.fillStyle}`);
        colors.add(this.fillStyle);
        bottom = Math.max(bottom, y);
      },
    };
    sprite(ctx as unknown as CanvasRenderingContext2D, "player", 0, 0, frame);
    expect(bottom).toBe(6);
    expect(ctx.fillStyle).toBe("#123456");
    expect(colors.has("#ef7662")).toBe(true);
    expect(colors.has("#258d88")).toBe(true);
    expect(colors.has("#e98c75")).toBe(frame < 3 || frame === 6);
    expect([...colors].every((v) => /^#[0-9a-f]{6}$/i.test(v))).toBe(true);
    poses.add(pixels.join("|"));
  }
  expect(poses.size).toBe(7);
});

test("实测从小屋出发钓三次的 HTTP 回包字符数", async () => {
  const a = createIsland(sandbox()),
    b = createIsland(sandbox(), undefined, Date.now, () => 1);
  try {
    const client = async (i: typeof a) => {
      const port = Number(
        new URL(await i.app.listen({ host: "127.0.0.1", port: 0 })).port,
      );
      return connect(
        (await connect(i.owner, port)("start_activity")).data.token,
        port,
      );
    };
    const raw = await client(a),
      short = await client(b);
    const list = [await raw("move_to", { target: "beach" })];
    for (let i = 0; i < 3; i++) list.push(await raw("fish"));
    const before = list.reduce((n, r) => n + JSON.stringify(r).length, 0),
      r = await short("play", { goal: "fish", count: 3 }),
      after = JSON.stringify(r).length;
    console.log({
      before,
      after,
      summary: r.data,
      summaryLength: r.data.length,
    });
    expect(after).toBeLessThan(before / 4);
  } finally {
    await a.app.close();
    await b.app.close();
  }
});
