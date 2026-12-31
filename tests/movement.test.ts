import { test, expect } from "vitest";
import { distance, stops, neighbors } from "../src/core/map";
import { pathTo, walkable } from "../src/core/movement";
test("小屋到全部地标可达，连续走格", () => {
  for (const target of Object.values(stops)) {
    let pos = stops.home;
    for (const p of pathTo(pos, target)) {
      expect(distance(pos, p)).toBe(1);
      expect(walkable(p, new Set())).toBe(true);
      pos = p;
    }
    expect(pos).toEqual(target);
  }
});
test("拒绝穿墙、入海和被围困的路径", () => {
  for (const p of [
    { x: 26, y: 30 },
    { x: 0, y: 0 },
    { x: -1, y: 0 },
  ])
    expect(() => pathTo(stops.home, p)).toThrow();
  expect(() =>
    pathTo(stops.home, stops.beach, neighbors(stops.home)),
  ).toThrow();
  expect(pathTo(stops.home, { x: 26, y: 30 }, [], 1)).toHaveLength(2);
});
