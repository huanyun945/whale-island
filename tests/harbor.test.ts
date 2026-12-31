import { expect, test } from "vitest";
import { join } from "node:path";
import { connect, islandTool } from "../examples/agent";
import { act, canFish, fresh, nearby, validSite, view } from "../src/core/game";
import {
  harbor,
  key,
  onPier,
  pierEntry,
  pierSeat,
  stops,
  tile,
} from "../src/core/map";
import { pathTo, walkable } from "../src/core/movement";
import { glance, outing } from "../src/core/outing";
import { decide, travel } from "../src/core/scenery";
import { createIsland } from "../src/server/api";
import { atomic, storage } from "../src/server/store";
import { sandbox } from "./sandbox";

const go = { goal: "harbor" } as const;
const sit = { goal: "seat", id: pierSeat.id } as const;

test("原海滩和钓点保留；只有甲板中线通行，末端保留固定坐点", () => {
  const path = pathTo(stops.home, harbor);
  expect(path).toHaveLength(56);
  expect(view({ ...fresh(), player: harbor }).area).toBe("tower");
  expect(pathTo(stops.tower, harbor)).toHaveLength(14);
  expect(walkable({ x: 45, y: 58 }, new Set())).toBe(false);
  expect(path.slice(-5)).toEqual([
    pierEntry,
    { x: 70, y: 24 },
    { x: 71, y: 24 },
    { x: 72, y: 24 },
    harbor,
  ]);
  expect(tile(pierEntry)).toBe("s");
  expect(canFish(stops.beach)).toBe(true);
  expect(outing(fresh(), { goal: "fish", count: 1 }, 2).world.player).toEqual(
    stops.beach,
  );
  for (const p of path.slice(-4)) {
    expect(tile(p)).toBe("~");
    expect(onPier(p)).toBe(true);
    expect(walkable(p, new Set([key(p)]))).toBe(false);
    expect(canFish(p)).toBe(true);
    for (const dy of [-1, 1])
      expect(walkable({ ...p, y: p.y + dy }, new Set())).toBe(false);
  }
  expect(() => pathTo(harbor, pierSeat)).toThrow();
  expect(pathTo(harbor, stops.home)).toHaveLength(56);
});

test("抵达不是出发：屋内出发也可中途停步、改道或继续，预算不足不出门", () => {
  const room = outing(fresh(), { goal: "enter" }, 1).world;
  const before = structuredClone(room);
  expect(() => travel(room, go, 1, 5, () => 0)).toThrow(/行动数/);
  expect(room).toEqual(before);
  const mid = travel(room, go, 6, 5, () => 0);
  expect(mid.steps).toBe(2);
  expect(mid.world.shelter.room).toBeNull();
  expect(mid.world.player).not.toEqual(harbor);
  expect(mid.sight?.intent).toEqual(go);
  expect(
    outing(mid.world, { goal: "walk", area: "home" }, 1).world.player,
  ).toEqual(stops.home);
  const end = decide(mid.world, mid.sight!, "continue", 1);
  expect(end.world.player).toEqual(harbor);
  expect(end.world.seatId).toBeNull();
  expect(end.summary).toContain("航线尚未开放");
  expect(outing(end.world, go, 0).steps).toBe(0);
  expect(glance(end.world)).toContain(pierSeat.id);
  expect(nearby(end.world, 1)).toContainEqual(
    expect.objectContaining({
      id: pierSeat.id,
      distance: 1,
      gatherable: false,
    }),
  );
});

test("悬腿坐钓、等待和看晚霞保持坐姿，重载后可起身或直接回家", () => {
  const db = storage(sandbox());
  const start = db.load();
  expect(() => outing(start, sit, 1)).toThrow(/行动数/);
  const w = outing(start, sit, 2).world;
  expect(w.player).toEqual(harbor);
  expect(view(w).seat).toEqual({ id: pierSeat.id, x: 74, y: 24 });
  expect(glance(w)).not.toContain("木椅");
  expect(w.inventory.chair).toBe(1);
  expect(w.placed).toEqual([]);
  expect(() => outing(w, { goal: "retrieve", id: pierSeat.id }, 1)).toThrow();
  const f = outing(w, { goal: "fish", count: 1 }, 1).world;
  expect(f.clock.minutes - w.clock.minutes).toBe(20);
  expect(f.seatId).toBe(pierSeat.id);
  const dusk = outing(f, { goal: "sunset" }, 1).world;
  expect(view(dusk)).toMatchObject({
    time: "18:20",
    seat: { id: pierSeat.id },
  });
  db.commit(dusk, 0);
  const loaded = db.load();
  expect(loaded).toEqual(dusk);
  expect(outing(loaded, { goal: "stand" }, 1).world.seatId).toBeNull();
  const home = outing(loaded, { goal: "walk", area: "home" }, 1).world;
  expect(home.seatId).toBeNull();
  expect(home.player).toEqual(stops.home);
});

test("旧栈桥的站位和坐姿跟随迁移，原沙岸、历史与时钟不变", () => {
  const root = sandbox(),
    db = storage(root),
    start = db.load();
  const file = join(root, "saves", "world.json");
  for (const y of [57, 58, 59, 60]) {
    const old = {
      ...start,
      player: { x: 45, y },
      seatId: y === 60 ? pierSeat.id : null,
    };
    atomic(file, old);
    const loaded = db.load();
    expect(loaded).toEqual({
      ...old,
      player: y === 57 ? old.player : { x: harbor.x - (60 - y), y: harbor.y },
    });
    expect(db.recovery).toBe("");
    if (y === 60) {
      const next = act(loaded, { name: "wait", minutes: 1 }).world;
      db.commit(next);
      expect(db.load()).toEqual(next);
      expect(view(next).seat?.id).toBe(pierSeat.id);
    }
  }
  const blocked = {
    ...start,
    player: { x: 45, y: 60 },
    seatId: pierSeat.id,
    placed: [{ ...pierEntry, id: "placed-1", kind: "chair" }],
    inventory: { ...start.inventory, chair: 0 },
  };
  atomic(file, blocked);
  expect(db.load()).toEqual({ ...blocked, player: stops.tower, seatId: null });
});

test("灯塔连接提示：没有请求就不亮；不泄露标识，不推送给远处住客，同次活动不重复提示", async () => {
  const signal: { pendingId: string | null } = { pendingId: null };
  const { app, owner } = createIsland(
    sandbox(),
    undefined,
    Date.now,
    () => 0.99,
    undefined,
    false,
    undefined,
    signal,
  );
  try {
    const port = Number(
      new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
    );
    const admin = connect(owner, port);
    const use = islandTool(
      connect((await admin("start_activity")).data.token, port),
    );
    const badge = async () => admin("snapshot", { since: 0 });
    expect((await badge()).requestPending).toBe(false);
    signal.pendingId = "test-local-001";
    const snap = await badge();
    expect(snap.requestPending).toBe(true);
    expect(snap.data).toBeNull();
    expect(JSON.stringify(snap)).not.toContain(signal.pendingId);
    expect((await use({ goal: "look" })).text).not.toContain("连接请求");
    const arrived = await use(go);
    expect(arrived.text).toContain("灯塔上层的窗在闪");
    expect(arrived.text).not.toContain(signal.pendingId);
    expect((await use({ goal: "look" })).text).not.toContain("连接请求");
    signal.pendingId = "test-local-002";
    expect((await use({ goal: "look" })).text).toContain("连接请求");
    signal.pendingId = null;
    expect((await badge()).requestPending).toBe(false);
    expect((await use({ goal: "look" })).text).not.toContain("连接请求");
  } finally {
    await app.close();
  }
});

test("甲板和入口禁止摆放；旧家具占道保留，可以收回再去码头", () => {
  const root = sandbox(),
    db = storage(root);
  const w = db.load();
  w.player = { x: 68, y: 24 };
  expect(validSite(w, pierEntry)).toBe(false);
  expect(validSite({ ...w, player: pierEntry }, { x: 70, y: 24 })).toBe(false);
  w.placed.push({ kind: "chair", id: "placed-1", ...pierEntry });
  w.inventory.chair = 0;
  atomic(join(root, "saves", "world.json"), w);
  expect(db.load()).toEqual(w);
  expect(() => outing(w, go, 1)).toThrow(/收回/);
  const cleared = outing(w, { goal: "retrieve", id: "placed-1" }, 1).world;
  expect(outing(cleared, go, 1).world.player).toEqual(harbor);
  const invalid = structuredClone(w);
  invalid.placed[0].x = 71;
  atomic(join(root, "saves", "world.json"), invalid);
  expect(() => db.load()).toThrow(/损坏/);
});

test("本地工具在真实游戏服务发现码头，遵守观测、暂停、调用和离岛规则", async () => {
  const { app, owner } = createIsland(
    sandbox(),
    undefined,
    Date.now,
    () => 0.98,
  );
  try {
    const port = Number(
      new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
    );
    const admin = connect(owner, port);
    const agent = connect((await admin("start_activity")).data.token, port);
    const use = islandTool(agent);
    expect((await agent("get_map")).data.pier).toEqual({
      entry: pierEntry,
      end: harbor,
      seat: pierSeat,
    });
    expect((await use({ goal: "inspect", topic: "places" })).text).toContain(
      "harbor",
    );
    await expect(admin("play", go)).rejects.toMatchObject({
      code: "AGENT_CONTROL",
    });
    await admin("pause_world");
    await expect(use(go)).rejects.toMatchObject({ code: "WORLD_PAUSED" });
    await admin("resume_world");
    const result = await use(go);
    expect(result.actions).toBe(29);
    expect(result.text).toContain(pierSeat.id);
    await use(sit);
    expect((await use({ goal: "fish", count: 1 })).text).toContain(
      "坐在码头边",
    );
    expect((await use({ goal: "leave" })).active).toBe(false);
    expect((await admin("snapshot")).data.seat.id).toBe(pierSeat.id);
  } finally {
    await app.close();
  }
});
