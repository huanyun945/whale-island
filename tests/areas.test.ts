import { test, expect } from "vitest";
import { zone, areas } from "../src/core/areas";
import { stops, rows, onPier } from "../src/core/map";
test("五个目的地对应正确区域，所有陆地均有归属", () => {
  for (const [name, p] of Object.entries(stops)) expect(zone(p)).toBe(name);
  expect(
    areas.every((r, y) =>
      [...r].every(
        (c, x) => (c === "~") === (rows[y][x] === "~" && !onPier({ x, y })),
      ),
    ),
  ).toBe(true);
});
