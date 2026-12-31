import { test, expect } from "vitest";
import { fresh, act, view, nearby, validSite } from "../src/core/game";
import { storage } from "../src/server/store";
import { sandbox } from "./sandbox";
import { writeFileSync } from "node:fs";
import { stops, distance } from "../src/core/map";
import { inside } from "../src/core/cottage";

test("撑伞不再淋湿，不会立刻变干；收伞后继续累积，烤火可干衣", () => {
  const w = fresh();
  w.clock.weather = "小雨";
  const wet = act(w, { name: "wait", minutes: 10 }).world;
  expect(view(wet).wet).toBe("湿透");
  const open = act(wet, { name: "umbrella", open: true }).world;
  const later = act(open, { name: "wait", minutes: 30 }).world;
  expect(later.shelter.damp).toBe(30);
  const closed = act(later, { name: "umbrella", open: false }).world;
  expect(act(closed, { name: "wait", minutes: 5 }).world.shelter.damp).toBe(45);
  const inside = act(later, { name: "enter" }).world;
  expect(inside.shelter.umbrella).toBe(false);
  const warm = act(inside, { name: "warm" }).world;
  expect(view(warm).feel).toBe("暖和");
  expect(view(warm).wet).toBe("干爽");
});
test("同一次等待跨晴雨边界与逐分钟结算一致", () => {
  const w = fresh();
  w.clock.nextWeather = 365;
  w.clock.seed = 1000;
  const whole = act(w, { name: "wait", minutes: 25 }).world;
  let split = w;
  for (let i = 0; i < 25; i++)
    split = act(split, { name: "wait", minutes: 1 }).world;
  expect(split.clock).toEqual(whole.clock);
  expect(split.shelter).toEqual(whole.shelter);
  expect(whole.shelter.damp).toBe(60);
  expect(act(w, { name: "wait", minutes: 5 }).world.shelter.damp).toBe(0);
});
test("室内碰撞、离开和旧档补齐；重启保留同一格，雨仍能浇菜", () => {
  const d = sandbox(),
    s = storage(d);
  const { shelter, ...old } = s.load();
  writeFileSync(d + "/saves/world.json", JSON.stringify(old));
  expect(s.load().shelter).toEqual(shelter);
  const w = s.load();
  w.clock.weather = "小雨";
  w.garden["plot-23-32"] = {
    crop: "tomato",
    watered: false,
    plantedAt: 360,
    readyAt: 600,
  };
  const a = act(w, { name: "enter" }).world;
  s.commit(a);
  expect(nearby(a, 30)).toEqual([]);
  expect(validSite(a, { x: 27, y: 33 })).toBe(false);
  expect(() => act(a, { name: "indoor_move", x: 1, y: 1 })).toThrow();
  expect(() => act(a, { name: "move_to", target: "beach" })).toThrow();
  expect(() => act(a, { name: "fish" })).toThrow();
  const b = act(a, { name: "window" });
  let pos = a.shelter.room!;
  for (const p of b.event.path!) {
    expect(inside(p)).toBe(true);
    expect(distance(pos, p)).toBe(1);
    pos = p;
  }
  expect(b.world.garden["plot-23-32"].watered).toBe(true);
  expect(b.world.shelter.damp).toBe(0);
  s.commit(b.world);
  expect(storage(d).load()).toEqual(b.world);
  const back = act(b.world, { name: "exit" }).world;
  expect(back.shelter.room).toBeNull();
  expect(back.player).toEqual(stops.home);
});
