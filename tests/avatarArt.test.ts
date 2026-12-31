import { expect, test } from "vitest";
import { drawAvatar, drawAvatarFace } from "../src/client/avatarArt";
import { portrait, portraitTop } from "../src/client/traveler";
import {
  builtins,
  defaultColors,
  readyMade,
  type Skin,
} from "../src/core/avatars";

// 只记录最终可见像素，不约束画笔调用顺序。
function render(skin: Skin, frame = 0, face = false) {
  const width = face ? 48 : 26;
  const height = 36;
  const pixels = Array.from({ length: height }, () =>
    Array<string>(width).fill(""),
  );
  const pen = {
    fillStyle: "original",
    fillRect(x: number, y: number, w: number, h: number) {
      if (
        ![x, y, w, h].every(Number.isInteger) ||
        x < 0 ||
        y < 0 ||
        x + w > width ||
        y + h > height
      )
        throw Error(`像素越界：${x},${y},${w},${h}`);
      for (let row = y; row < y + h; row++)
        pixels[row].fill(this.fillStyle, x, x + w);
    },
  };
  const c = pen as unknown as CanvasRenderingContext2D;
  if (face) drawAvatarFace(c, skin, frame);
  else drawAvatar(c, skin, 13, 29, frame);
  expect(pen.fillStyle).toBe("original");
  return pixels;
}

const explorer = builtins[0];

test("探险家正背行走不越界，帽子随步伐起伏，独立脸层仅在正面出现", () => {
  expect(portrait).toEqual({ x: -8, y: -20, width: 16, height: 12, scale: 3 });
  expect(portraitTop(0)).toBe(-19);
  const poses = new Set<string>();
  for (let frame = 0; frame < 7; frame++) {
    const body = render(explorer, frame);
    const detail = render(explorer, frame, true);
    const back = frame >= 3 && frame <= 5;
    expect(body.findIndex((row) => row.some(Boolean))).toBe(
      29 + portraitTop(frame) - 9,
    );
    expect(body[35].some(Boolean)).toBe(true);
    expect(detail.flat().some(Boolean)).toBe(!back);
    expect(detail.flat().includes(defaultColors.eyes)).toBe(frame < 3);
    expect(body.flat().includes(defaultColors.eyes)).toBe(frame < 3);
    poses.add(JSON.stringify(body));
  }
  expect(poses.size).toBe(7);
  expect(render(explorer, 6).slice(22)).toEqual(render(explorer).slice(22));
  expect(render(explorer, 6, true)).not.toEqual(render(explorer, 0, true));
});

test("四个染色通道分别作用于短发、眼睛、水手服和贝雷帽", () => {
  const colors = {
    hair: "#582608",
    eyes: "#17894f",
    dress: "#413576",
    accent: "#ff7361",
  };
  const dyed = { ...explorer, colors };
  const body = render(dyed);
  const face = render(dyed, 0, true).flat();
  expect(body.slice(0, 10).flat()).toContain(colors.accent);
  expect(body.slice(22).flat()).toContain(colors.dress);
  expect(face).toContain(colors.hair);
  expect(face).toContain(colors.eyes);
  expect(face).not.toContain(colors.dress);
});

test("两种肩宽和三种裁剪保留头脸；四款底纹可单独选择", () => {
  const base = render(explorer);
  const variants = new Set<string>();
  for (const body of ["classic", "petite"] as const) {
    for (const garment of readyMade) {
      const outfit = {
        ...readyMade[0],
        style: garment.style,
        pattern: "plain" as const,
      };
      const dressed = { ...explorer, body, outfit };
      const pixels = render(dressed);
      expect(pixels.slice(0, 22)).toEqual(base.slice(0, 22));
      expect(render(dressed, 0, true)).toEqual(render(explorer, 0, true));
      variants.add(JSON.stringify(pixels));
      const patterns = new Set<string>();
      for (const pattern of ["plain", "wave", "check", "star"] as const) {
        const image = render({ ...dressed, outfit: { ...outfit, pattern } });
        patterns.add(JSON.stringify(image));
      }
      expect(patterns.size).toBe(4);
    }
  }
  expect(variants.size).toBe(6);
});

test("8 × 8 刺绣随衣片移动，透明格保留底纹，边角不被袖子或包遮挡", () => {
  const outfit = readyMade[1];
  const pixels = "12340000" + "0".repeat(55) + "4";
  for (const frame of [0, 1, 2, 3, 4, 5, 6]) {
    const expected = render({ ...explorer, outfit }, frame);
    const y = 29 + portraitTop(frame) + portrait.height;
    expected[y].splice(
      9,
      4,
      outfit.primary,
      outfit.secondary,
      "#24345e",
      "#f38b7a",
    );
    expected[y + 7][16] = "#f38b7a";
    expect(
      render({ ...explorer, outfit: { ...outfit, pixels } }, frame),
    ).toEqual(expected);
  }
});

test("原版和经典蓝发是两个可选模子，七帧独立绘制，换衣不影响头脸", () => {
  const blue = builtins.find((s) => s.id === "blue")!;
  expect(explorer.id).toBe("traveler");
  expect(blue.model).toBe("blue");
  for (let frame = 0; frame < 7; frame++) {
    const dressed = { ...blue, outfit: readyMade[2] };
    expect(render(blue, frame)).not.toEqual(render(explorer, frame));
    expect(render(blue, frame, true)).toEqual(render(dressed, frame, true));
    expect(render(blue, frame).slice(0, 20)).toEqual(
      render(dressed, frame).slice(0, 20),
    );
  }
});
