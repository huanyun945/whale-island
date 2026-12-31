import { test, expect } from "vitest";
import { W, H, rows, solid, stops, key, props, tile } from "../src/core/map";
test("固定岛屿、五处落脚点和地标", () => {
  expect(rows).toHaveLength(H);
  expect(
    rows.every((row) => row.length === W && /^~[~fg=s]+~$/.test(row)),
  ).toBe(true);
  expect(Object.keys(stops)).toHaveLength(5);
  for (const p of Object.values(stops)) {
    expect(tile(p)).not.toBe("~");
    expect(solid.has(key(p))).toBe(false);
  }
  expect(new Set(props.map(key)).size).toBe(props.length);
  expect(props.filter((p) => tile(p) === "~")).toEqual([]);
  expect(tile({ x: 43, y: 58 })).toBe("~");
});
