import { expect, test } from "vitest";
import { builtins, type Skin } from "../src/core/avatars";
import { drawAvatar } from "../src/client/avatarArt";
import {
  drawSeated,
  drawWater,
  seaLight,
  seatLift,
} from "../src/client/leisureArt";

// 只模拟像素画所需的矩形裁剪，测试不依赖浏览器或游戏存档。
function raster(skin: Skin, ms?: number, pose = 0) {
  type Rect = [number, number, number, number];
  const stack: [string, Rect][] = [];
  const pixels = Array.from({ length: 40 }, () => Array<string>(28).fill(""));
  let bounds: Rect = [0, 0, 28, 40],
    path: Rect;
  const pen = {
    fillStyle: "original",
    save() {
      stack.push([this.fillStyle, bounds]);
    },
    restore() {
      [this.fillStyle, bounds] = stack.pop()!;
    },
    beginPath() {},
    rect(...r: Rect) {
      path = r;
    },
    clip() {
      bounds = path;
    },
    fillRect(x: number, y: number, w: number, h: number) {
      const [l, t, width, height] = bounds;
      for (let j = Math.max(t, y); j < Math.min(t + height, y + h); j++)
        for (let i = Math.max(l, x); i < Math.min(l + width, x + w); i++)
          pixels[j][i] = this.fillStyle;
    },
  };
  const c = pen as unknown as CanvasRenderingContext2D;
  if (ms === undefined) drawAvatar(c, skin, 14, 32 - seatLift, pose);
  else drawSeated(c, skin, 14, 32, pose, ms);
  expect(stack).toHaveLength(0);
  expect(pen.fillStyle).toBe("original");
  return pixels;
}

test("原版、改色和草帽坐下保留头脸，眨眼仍对齐，只有双脚随游戏时间交替摆动", () => {
  for (const skin of builtins) {
    for (const pose of [0, 6]) {
      const left = raster(skin, 1900, pose),
        right = raster(skin, 640, pose);
      expect(left.slice(0, 23)).toEqual(
        raster(skin, undefined, pose).slice(0, 23),
      );
      expect(left.slice(0, 32)).toEqual(right.slice(0, 32));
      expect(left.slice(32)).not.toEqual(right.slice(32));
      expect(left).toEqual(raster(skin, 1900, pose));
    }
  }
});

test("自定义图保留半透明头顶和脚色，脚底不穿过椅腿", () => {
  const bytes = Buffer.alloc(26 * 36 * 4);
  for (const at of [0, 35 * 26 + 9, 35 * 26 + 16])
    bytes.set([1, 2, 3, 127], 4 * at);
  const pixels = raster(
    { id: "p", name: "自绘", kind: "pixels", rgba: bytes.toString("base64") },
    640,
  );
  expect(pixels[0][1]).toBe("#0102037f");
  expect(pixels[35][10]).toBe("#0102037f");
  expect(pixels[34][18]).toBe("#0102037f");
  expect(pixels.flat().filter((p) => p === "#0102037f")).toHaveLength(3);
});

const dusk = { minutes: 1100, phase: "黄昏", weather: "晴天" } as const;
test("日落依照快照：多云淡粉、雨天和入夜冷色，观看过渡不篡改时间天气", () => {
  const base = seaLight(dusk, 0, 0);
  const peak = seaLight(dusk, 0, 3200);
  expect(peak.strength).toBeGreaterThan(base.strength);
  expect(peak.tint).not.toBe(base.tint);
  expect(seaLight(dusk, 0, 8000)).toEqual(base);
  expect(seaLight({ ...dusk, minutes: 2540 }, 0, 0)).toEqual(base);
  expect(seaLight({ ...dusk, minutes: 1199 }, 0, 0).tint).not.toBe(base.tint);
  const cloud = seaLight({ ...dusk, weather: "多云" }, 0, 3200);
  const rain = seaLight({ ...dusk, weather: "小雨" }, 0, 3200);
  const night = seaLight({ ...dusk, phase: "夜晚", minutes: 1200 }, 0, 3200);
  expect(new Set([peak.tint, cloud.tint, rain.tint, night.tint]).size).toBe(4);
  expect(new Set([peak.glow, cloud.glow, rain.glow]).size).toBe(3);
  expect(night.glow).toBe(rain.glow);
  expect(
    seaLight({ ...dusk, phase: "白天", minutes: 800 }, 0, 3200).reflective,
  ).toBe(false);
});

test("海面光带不越格，暂停时波纹可复现，绘完恢复透明度", () => {
  const water = (ms: number) => {
    const marks: number[][] = [];
    const c = {
      globalAlpha: 0.8,
      fillRect(x: number, y: number, w: number, h: number) {
        if (
          x < 0 ||
          y < 0 ||
          x + w > 16 ||
          y + h > 16 ||
          this.globalAlpha > 1 ||
          this.globalAlpha < 0
        )
          throw Error("反光越界");
        marks.push([x, y, w, h, this.globalAlpha]);
      },
    };
    const light = seaLight(dusk, ms, Infinity);
    for (let i = -8; i <= 60; i++)
      drawWater(
        c as unknown as CanvasRenderingContext2D,
        light,
        i,
        58,
        0,
        0,
        ms,
      );
    expect(c.globalAlpha).toBe(0.8);
    return marks;
  };
  expect(water(600)).toEqual(water(600));
  expect(water(600)).not.toEqual(water(1000));
});
