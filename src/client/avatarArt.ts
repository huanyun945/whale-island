import type { Skin } from "../core/avatars";
import { sprite } from "./art";
import * as explorer from "./traveler";
import * as classic from "./classic";
const { portrait } = explorer;
export function faceTop(skin: Skin, frame: number) {
  return (skin.model === "blue" ? classic : explorer).portraitTop(frame);
}

const width = 26,
  height = 36;
const anchorX = 13,
  anchorY = 29;

type Run = { x: number; y: number; w: number; color: string };

// 缓存最近绘制的原图，不按 id 缓存：衣橱试穿时同一个 id 可以换图。
function decode(rgba: string) {
  const bytes = atob(rgba);
  const runs: Run[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (!bytes.charCodeAt(i + 3)) continue;
      let color = "#";
      for (let j = i; j < i + 4; j++)
        color += bytes.charCodeAt(j).toString(16).padStart(2, "0");
      const prev = runs.at(-1);
      if (prev && prev.y === y && prev.x + prev.w === x && prev.color === color)
        prev.w++;
      else runs.push({ x, y, w: 1, color });
    }
  }
  return { rgba, runs, lift: runs[0]?.y === 0 ? 1 : -1 };
}
let custom: ReturnType<typeof decode> | undefined;

export function drawAvatar(
  c: CanvasRenderingContext2D,
  skin: Skin,
  x: number,
  y: number,
  frame: number,
): void {
  if (skin.kind === "traveler")
    return (
      skin.model === "blue" ? classic.drawClassic : explorer.drawTraveler
    )(c, x, y, frame, skin.colors, skin.body, skin.outfit);
  if (skin.kind === "strawHat") return sprite(c, "strawHat", x, y, frame % 3);

  if (!custom || custom.rgba !== skin.rgba) custom = decode(skin.rgba!);
  const old = c.fillStyle;
  // 场景连续行走时只在第 1、2 步间交替。第 1 步在脚踝处增减一行，
  // 满高图向下蹲，避免裁掉头顶；第 2 步和静止帧均逐像素照描。
  const dy = frame % 3 === 1 ? custom.lift : 0;
  for (const run of custom.runs) {
    const ankle = run.y === 31;
    if (ankle && dy === 1) continue;
    c.fillStyle = run.color;
    c.fillRect(
      x - anchorX + run.x,
      y - anchorY + run.y + (run.y <= 31 ? dy : 0),
      run.w,
      ankle ? 1 - dy : 1,
    );
  }
  c.fillStyle = old;
}

export function drawAvatarFace(
  c: CanvasRenderingContext2D,
  skin: Skin,
  frame: number,
): void {
  if (skin.kind === "traveler" && !(frame >= 3 && frame <= 5))
    (skin.model === "blue" ? classic : explorer).drawPortrait(
      c,
      frame,
      skin.colors,
    );
}

export function drawPreview(
  c: CanvasRenderingContext2D,
  skin: Skin,
  frame: number,
): void {
  const { width: w, height: h } = c.canvas;
  const scale = Math.min(w / width, h / height);
  c.save();
  c.resetTransform();
  c.clearRect(0, 0, w, h);
  c.translate((w - width * scale) / 2, (h - height * scale) / 2);
  c.scale(scale, scale);
  drawAvatar(c, skin, anchorX, anchorY, frame);
  c.translate(anchorX + portrait.x, anchorY + faceTop(skin, frame));
  c.scale(1 / portrait.scale, 1 / portrait.scale);
  drawAvatarFace(c, skin, frame);
  c.restore();
}
