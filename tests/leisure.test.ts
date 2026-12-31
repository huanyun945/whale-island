import { expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { sandbox } from "./sandbox";
import { atomic, storage } from "../src/server/store";
import {
  act,
  canSeeSea,
  fresh,
  nearby,
  validSite,
  view,
  type World,
} from "../src/core/game";
import { distance, props, stops } from "../src/core/map";
import { glance, outing, type Intent } from "../src/core/outing";
import {
  decide,
  options,
  stationary,
  travel,
  visibleEvent,
} from "../src/core/scenery";

function seated(w = fresh(), x = 27, y = 33) {
  const placed = outing(w, { goal: "place_at", item: "chair", x, y }, 1).world;
  return outing(placed, { goal: "seat", id: placed.placed[0].id }, 1).world;
}
function coast() {
  const w = fresh();
  w.player = { x: 43, y: 47 };
  return seated(w, 43, 48);
}

test("屋内仍坐窗边椅，去信箱按实际出口路径逐步计费，原地不重走", () => {
  const inside = outing(fresh(), { goal: "enter" }, 1).world;
  const room = outing(inside, { goal: "sit" }, 1).world;
  expect(room.log.at(-1)?.cost).toBe(20 + room.log.at(-1)!.path!.length);
  expect(view(room).seat).toBeNull();
  expect(() => outing(room, { goal: "approach", ...stops.home }, 2)).toThrow(
    "出门",
  );
  expect(() => outing(room, { goal: "mailbox" }, 1)).toThrow("剩余行动数");
  expect(view(room).room).toEqual({ x: 7, y: 2 });
  const trip = outing(room, { goal: "mailbox" }, 2);
  const mailbox = props.find((o) => o.kind === "mailbox")!;
  expect(trip.steps).toBe(2);
  expect(trip.world.log.slice(-2).map((e) => e.action)).toEqual([
    "exit",
    "move_to",
  ]);
  expect(trip.world.log.at(-2)?.cost).toBeGreaterThan(0);
  expect(trip.world.shelter.room).toBeNull();
  expect(distance(trip.world.player, mailbox)).toBe(1);
  expect(outing(trip.world, { goal: "mailbox" }, 0).steps).toBe(0);
});

test("精确走近、按 ID 检查和采集，坐标、预算和失败不会绕过原规则", () => {
  const w = fresh();
  for (const [x, y] of [
    [-1, 1],
    [1, 64],
    [80, 3],
    [26, 33.5],
  ])
    expect(() => outing(w, { goal: "approach", x, y }, 1)).toThrow("坐标");
  expect(() => outing(w, { goal: "approach", x: 79, y: 63 }, 1)).toThrow(
    "落脚",
  );
  const near = outing(w, { goal: "approach", id: "sign-35-34" }, 1).world;
  expect(distance(near.player, { x: 35, y: 34 })).toBe(1);
  expect(
    outing(near, { goal: "examine", id: "sign-35-34" }, 1).summary,
  ).toContain("路牌");
  expect(() => outing(near, { goal: "pick", id: "sign-35-34" }, 1)).toThrow(
    "不能采集",
  );
  const pick = { goal: "pick", id: "shell-43-56" } as const;
  expect(() => outing(w, pick, 1)).toThrow("剩余行动数");
  expect(w.revision).toBe(0);
  const shell = outing(w, pick, 2);
  expect(shell.world.inventory.shell).toBe(1);
  expect(shell.world.regrow[pick.id]).toBe(shell.world.clock.minutes + 1440);
  expect(() => outing(shell.world, pick, 2)).toThrow("不在这里");
  const moved = outing(w, { goal: "approach", x: 27, y: 33 }, 1).world;
  expect(moved.player).toEqual({ x: 27, y: 33 });
  for (const [x, y] of [
    [26, 33],
    [25, 33],
    [30, 33],
  ])
    expect(() =>
      outing(w, { goal: "place_at", item: "chair", x, y }, 2),
    ).toThrow("无法摆放");
});

test("坐姿锚定已摆放的相邻木椅，站点和查询保持可通行，不自动消耗时间", () => {
  const w = seated();
  const chair = { x: 27, y: 33, id: "placed-1" };
  expect(view(w).seat).toEqual(chair);
  expect(w.player).toEqual(stops.home);
  expect(w.clock.minutes).toBe(fresh().clock.minutes + 5);
  expect(glance(w)).toContain("坐在木椅");
  expect(validSite(w, chair)).toBe(false);
  expect(nearby(w, 1)).toContainEqual(
    expect.objectContaining({ ...chair, distance: 1 }),
  );
  expect(() => outing(w, { goal: "approach", x: 27, y: 33 }, 1)).toThrow(
    "落脚",
  );
  const table = outing(
    w,
    { goal: "place_at", item: "table", x: 26, y: 34 },
    1,
  ).world;
  expect(table.seatId).toBeNull();
  expect(() =>
    outing(table, { goal: "seat", id: table.placed[1].id }, 1),
  ).toThrow("木椅");
  expect(() => outing(w, { goal: "sunset" }, 1)).toThrow("海滩");
  for (const intent of [
    { goal: "umbrella", open: true },
    { goal: "rest", minutes: 5 },
    { goal: "examine", id: chair.id },
  ] as Intent[])
    expect(view(outing(w, intent, 1).world).seat).toEqual(chair);
  for (const intent of [
    { goal: "stand" },
    { goal: "enter" },
    { goal: "walk", area: "forest" },
    { goal: "pick", id: "flower-25-33" },
  ] as Intent[])
    expect(outing(w, intent, 1).world.seatId).toBeNull();
  const retrieved = outing(w, { goal: "retrieve", id: chair.id }, 1).world;
  expect(retrieved.seatId).toBeNull();
  expect(retrieved.inventory.chair).toBe(1);
  expect(retrieved.placed).toEqual([]);
  const beach = seated({ ...fresh(), player: stops.beach }, 44, 57);
  expect(outing(beach, { goal: "fish", count: 1 }, 1).world.seatId).toBeNull();
});

test("走到远处的椅边只结算一次，途中停步可继续，收回也按距离计费", () => {
  const w = outing(coast(), { goal: "walk", area: "home" }, 1).world;
  const id = w.placed[0].id;
  for (const goal of ["seat", "retrieve"] as const) {
    expect(() => outing(w, { goal, id }, 1)).toThrow("剩余行动数");
    const stop = travel(w, { goal, id }, 4, 2, () => 0);
    expect(stop.world.seatId).toBeNull();
    expect(stop.world.inventory.chair).toBe(0);
    const finish = decide(stop.world, stop.sight!, "continue", 2);
    expect(finish.world.clock).toEqual(outing(w, { goal, id }, 2).world.clock);
    expect(finish.world.seatId).toBe(goal === "seat" ? id : null);
    expect(finish.world.inventory.chair).toBe(goal === "seat" ? 0 : 1);
  }
});

test("跨区椅子看海：早晨等到当天 18:20，与真实等待的天气、体感、种植结算相同", () => {
  const w = coast();
  w.garden["plot-23-32"] = {
    crop: "tomato",
    plantedAt: 360,
    readyAt: 600,
    watered: false,
  };
  expect(view(w).area).toBe("meadow");
  expect(canSeeSea(w)).toBe(true);
  expect(canSeeSea(outing(w, { goal: "stand" }, 1).world)).toBe(false);
  const normal = act(w, {
    name: "wait",
    minutes: 1100 - w.clock.minutes,
  }).world;
  const trip = outing(w, { goal: "sunset" }, 1);
  expect(trip.steps).toBe(1);
  expect(view(trip.world).time).toBe("18:20");
  expect(trip.world.clock).toEqual(normal.clock);
  expect(trip.world.garden).toEqual(normal.garden);
  expect(trip.world.shelter).toEqual(normal.shelter);
  expect(trip.world.player).toEqual(w.player);
  expect(trip.world.seatId).toBe(w.seatId);
});

test("黄昏原地短看，按结束天气描述，雨天撑伞有效，夜间不跳天", () => {
  const w = { ...fresh(), player: stops.beach };
  w.clock.minutes = 1440 + 17 * 60;
  w.clock.nextWeather = 3000;
  w.clock.weather = "小雨";
  const rain = outing(w, { goal: "sunset" }, 1);
  expect(rain.summary).toContain("细雨遮住");
  expect(rain.world.shelter.damp).toBe(45);
  expect(view(rain.world).time).toBe("17:15");
  const covered = act(w, { name: "umbrella", open: true }).world;
  expect(outing(covered, { goal: "sunset" }, 1).world.shelter.damp).toBe(0);
  w.clock.minutes = 1440 + 19 * 60 + 59;
  expect(outing(w, { goal: "sunset" }, 1).world.clock.minutes).toBe(
    1440 + 20 * 60,
  );
  for (const minute of [0, 359, 1200, 1439]) {
    w.clock.minutes = minute;
    expect(() => outing(w, { goal: "sunset" }, 1)).toThrow("夜晚");
    expect(w.clock.minutes).toBe(minute);
  }
});

test("跨区静坐等待与看晚霞沿用注意力、冷却与仅看一次规则，不把未留意的海鸟透出", () => {
  const w = coast();
  w.clock.minutes = 1020;
  w.clock.nextWeather = 1400;
  for (const intent of [
    { goal: "rest", minutes: 30, area: "beach" },
    { goal: "sunset" },
  ] as const) {
    const seen = travel(w, intent, 2, 1, () => 0.02);
    expect(seen.steps).toBe(1);
    expect(seen.world.log.at(-1)?.encounter).toEqual({
      kind: "gull",
      x: 43,
      y: 48,
    });
    expect(options(seen.sight!)).toEqual(["watch"]);
    const never = () => {
      throw Error("不应重复抽取");
    };
    expect(stationary(w, seen, never, true)).toBe(seen);
    expect(() => decide(seen.world, seen.sight!, "continue", 1)).toThrow(
      "不会重复",
    );
    const watched = decide(seen.world, seen.sight!, "watch", 1);
    expect(watched.sight).toBeUndefined();
    expect(watched.world.seatId).toBe(w.seatId);
    expect(watched.world.clock.minutes).toBe(seen.world.clock.minutes + 5);
    expect(travel(watched.world, intent, 2, 1, never).sight).toBeUndefined();
    const draws = [0.02, 0.99];
    const missed = travel(w, intent, 2, 1, () => draws.shift()!);
    expect(missed.world.log.at(-1)?.unseen).toBe(true);
    expect(missed.sight).toBeUndefined();
    expect(
      JSON.stringify([visibleEvent(missed.world.log.at(-1)!), missed.summary]),
    ).not.toMatch(/海鸟|gull/);
  }
});

test("旧档补空坐姿，暂停重启保留，失效引用只清坐姿、不以备份覆盖主档", () => {
  const root = sandbox(),
    file = join(root, "saves", "world.json"),
    db = storage(root);
  const { seatId, ...old } = db.load();
  atomic(file, old);
  expect(db.load().seatId).toBeNull();
  const paused = act(seated(db.load()), { name: "pause_world" }).world;
  db.commit(paused, 0);
  expect(storage(root).load()).toEqual(paused);
  expect(act(paused, { name: "resume_world" }).world.seatId).toBe(
    paused.seatId,
  );
  expect(() => outing(paused, { goal: "stand" }, 1)).toThrow("暂停");
  for (const conflict of [
    { seatId: "placed-999" },
    { player: stops.beach },
    { shelter: { ...paused.shelter, room: { x: 6, y: 8 } } },
  ]) {
    const raw: World = { ...paused, ...conflict };
    atomic(file, raw);
    expect(db.load()).toEqual({ ...raw, seatId: null });
    expect(db.recovery).toBe("");
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual(raw);
  }
  const clean = sandbox(),
    strict = storage(clean);
  atomic(join(clean, "saves", "world.json"), { ...strict.load(), seatId: 42 });
  expect(strict.load).toThrow("损坏");
});
