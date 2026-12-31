import { expect, test } from "vitest";
import { fresh, act, resources, nearby, view, spots } from "../src/core/game";
import { key, stops } from "../src/core/map";
test("采集、重复采集、再生、暂停与只读查询", () => {
  const w = fresh();
  expect(new Set(spots.map(key)).size).toBe(spots.length);
  expect(new Set(spots.map((p) => p.kind)).size).toBe(8);
  const item = nearby(w, 1).find((o) => o.gatherable)!,
    a = { name: "gather", id: item.id } as const;
  const next = act(w, a).world;
  expect(next.inventory.flower).toBe(1);
  expect(w.revision).toBe(0);
  expect(() => act(next, a)).toThrow();
  const later = act(next, { name: "wait", minutes: 1440 }).world;
  expect(resources(later)).toContainEqual(
    expect.objectContaining({ id: a.id }),
  );
  expect(() => act(act(later, { name: "pause_world" }).world, a)).toThrow();
});
test("钓点、远距离采集、鱼获与空竿", () => {
  const w = fresh();
  expect(() => act(w, { name: "fish" })).toThrow();
  expect(() => act(w, { name: "gather", id: "shell-43-56" })).toThrow();
  const b = act(w, { name: "move_to", target: "beach" }).world;
  expect(b.player).toEqual(stops.beach);
  expect(view(b).canFish).toBe(true);
  b.clock.seed = 1;
  expect(act(b, { name: "fish" }).gained).toBeNull();
  b.clock.seed = 1000;
  const r = act(b, { name: "fish" });
  expect(r.world.inventory[r.gained!]).toBe(1);
  expect(r.event.cost).toBe(20);
});
