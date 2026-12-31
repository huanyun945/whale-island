import { test, expect } from "vitest";
import { act, fresh, validSite } from "../src/core/game";
import { stops } from "../src/core/map";
test("摆放、阻挡、收回守恒，原存档不受失败影响", () => {
  const w = fresh(),
    a = { name: "place_object", item: "chair", x: 27, y: 33 } as const;
  const n = act(w, a).world;
  expect(n.inventory.chair).toBe(0);
  expect(() => act(n, { ...a, item: "pot" })).toThrow();
  expect(() => act(n, { name: "move_to", target: { x: 27, y: 33 } })).toThrow();
  const r = act(n, { name: "remove_object", id: n.placed[0].id }).world;
  expect(r.inventory).toEqual(w.inventory);
  expect(r.placed).toHaveLength(0);
});
test("不占用人物、资源、海水和地标，不能封死出口", () => {
  const w = fresh();
  for (const p of [stops.home, stops.beach, { x: 25, y: 33 }, { x: 0, y: 0 }])
    expect(validSite(w, p)).toBe(false);
  w.player = { x: 43, y: 57 };
  expect(validSite(w, { x: 44, y: 57 })).toBe(true);
  w.player = { x: 43, y: 56 };
  expect(validSite(w, { x: 43, y: 57 })).toBe(false);
  w.player = { x: 38, y: 36 };
  w.placed = [
    [38, 35],
    [39, 36],
    [38, 37],
  ].map(([x, y]) => ({ x, y, id: `p-${x}-${y}`, kind: "table" }));
  expect(validSite(w, { x: 37, y: 36 })).toBe(false);
});
