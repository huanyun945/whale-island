import { test, expect } from "vitest";
import { advance, initialClock, clockView } from "../src/core/clock";
test("昼夜与跨天、天气按行动可复现", () => {
  expect([6, 10, 17, 20, 0].map((n) => clockView(n * 60).phase)).toEqual([
    "清晨",
    "白天",
    "黄昏",
    "夜晚",
    "夜晚",
  ]);
  const a = initialClock(),
    b = initialClock();
  advance(a, 240);
  expect(a.weather).not.toBe("晴天");
  advance(a, 1200);
  advance(b, 1440);
  expect(a).toEqual(b);
  expect(clockView(a.minutes).day).toBe(2);
});
test("暂停拒绝时间变化，查询不推进", () => {
  const a = initialClock();
  a.paused = true;
  expect(() => advance(a, 1)).toThrow();
  clockView(a.minutes);
  expect(a.minutes).toBe(360);
});
