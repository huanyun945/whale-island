import { expect, test } from "vitest";
import {
  beaconAngle,
  drawRequestWindow,
  drawHarbor,
  drawHarborLights,
  harborFraming,
} from "../src/client/harborArt";
import { drawPierSeated, pierLift } from "../src/client/leisureArt";
import { drawAvatar } from "../src/client/avatarArt";
import { builtins } from "../src/core/avatars";

// 记录在局部裁剪框内实际落笔的像素，不依赖 DOM 或 Phaser。
function raster(draw: (c: CanvasRenderingContext2D) => void) {
  type Box = [number, number, number, number];
  const stack: [string, Box][] = [];
  const pixels = Array.from({ length: 96 }, () => Array<string>(144).fill(""));
  let bounds: Box = [-104, -68, 144, 96],
    path: Box;
  const pen = {
    fillStyle: "original",
    save() {
      stack.push([this.fillStyle, bounds]);
    },
    restore() {
      [this.fillStyle, bounds] = stack.pop()!;
    },
    beginPath() {},
    rect(...r: Box) {
      path = r;
    },
    clip() {
      bounds = path;
    },
    createRadialGradient() {
      return { addColorStop() {} };
    },
    fillRect(x: number, y: number, w: number, h: number) {
      if (![x, y, w, h].every(Number.isInteger)) throw Error("非整像素");
      const [l, t, width, height] = bounds;
      for (let j = Math.max(t, y); j < Math.min(t + height, y + h); j++)
        for (let i = Math.max(l, x); i < Math.min(l + width, x + w); i++)
          pixels[j + 68][i + 104] = this.fillStyle;
    },
  };
  draw(pen as unknown as CanvasRenderingContext2D);
  expect(stack).toHaveLength(0);
  expect(pen.fillStyle).toBe("original");
  return pixels;
}

test("岸到末板连续，风铃和倒影随游戏时间变化，夜间仍为红灯白杠", () => {
  const frame = (ms: number) => raster((c) => drawHarbor(c, 0, 0, ms));
  const day = frame(0),
    later = frame(800);
  expect(day).toEqual(frame(0));
  expect(day[68].slice(24, 118).every(Boolean)).toBe(true);
  expect(day.slice(40, 58)).not.toEqual(later.slice(40, 58));
  expect(day.slice(78)).not.toEqual(later.slice(78));
  const night = raster((c) => drawHarborLights(c, 0, 0, 800));
  expect(night[30][120]).toBe("#ff5a49");
  expect(night[33][120]).toBe("#fff1bd");
});

test("末板坐姿没有椅背和椅腿，除鞋尖外与原皮肤逐像素对齐", () => {
  for (const skin of builtins) {
    const seated = (ms: number) =>
      raster((c) => drawPierSeated(c, skin, 0, 0, 6, ms));
    const still = raster((c) => drawAvatar(c, skin, 0, -pierLift, 6));
    expect(seated(0)).toEqual(still);
    const a = seated(640),
      b = seated(1900);
    expect(a.slice(0, 74)).toEqual(b.slice(0, 74));
    expect(a.slice(74)).not.toEqual(b.slice(74));
    expect(a[77].some(Boolean)).toBe(true);
  }
});

test("横向栈桥两端都能看见灯塔和末板；小屏人物不进底栏", () => {
  for (const [w, h, zoom] of [
    [427, 240, 3],
    [500, 300, 2],
    [640, 360, 2],
    [180, 320, 2],
    [160, 284, 2],
  ]) {
    for (let dx = 0; dx <= 224; dx++) {
      const { x, y } = harborFraming(w, h, zoom, dx, 0);
      expect(x).toBeGreaterThan(32);
      expect(x).toBeLessThan(w - 32);
      expect((y + 10) * zoom).toBeLessThanOrEqual(h * zoom - 128);
      if (w * zoom <= 660) expect(y).toBe(Math.floor(h * 0.52));
      if (w >= 427) {
        expect(x + dx - 224).toBeGreaterThan(24);
        expect(x + dx).toBeLessThan(w - 24);
      }
    }
    expect(harborFraming(w, h, zoom, 500, 0)).toEqual({
      x: Math.floor(w / 2),
      y: Math.floor(h * 0.52),
    });
  }
});

test("主灯往返扫过东侧甲板，不转回岛内；窗灯只响应待处理请求", () => {
  const angles = Array.from({ length: 261 }, (_, i) => beaconAngle(i * 50));
  expect(Math.min(...angles)).toBeLessThan(0);
  expect(Math.max(...angles)).toBeGreaterThan(Math.atan2(111, 224));
  for (const angle of angles)
    expect(Math.abs(angle) + Math.atan2(33, 300)).toBeLessThan(Math.PI / 2);
  expect(beaconAngle(3250)).toBeGreaterThan(beaconAngle(6500));
  expect(beaconAngle(9750)).toBeLessThan(beaconAngle(13000));
  const frame = (active: boolean) =>
    raster((c) => drawRequestWindow(c, 0, 0, 1600, active));
  expect(frame(false).flat().some(Boolean)).toBe(false);
  expect(frame(true)[26][104]).toBe("#fff4a6");
});
