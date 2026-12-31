import type { Skin } from "../core/avatars";
import type { Clock } from "../core/clock";
import { drawAvatar } from "./avatarArt";

// 椅面在地面锚点上方三像素。脸、伞和衣服共用这个偏移；只动脚踝以下。
export const seatLift = 3;
export function drawSeated(
  c: CanvasRenderingContext2D,
  skin: Skin,
  x: number,
  y: number,
  pose: number,
  ms: number,
) {
  c.save();
  // 地图上的木椅已经在身后画过，补出衣裙两侧露出的座板和前腿。
  c.fillStyle = "#533443";
  c.fillRect(x - 9, y - 2, 18, 4);
  for (const side of [-1, 1]) {
    const leg = x + side * 7 - 1;
    c.fillStyle = "#533443";
    c.fillRect(leg, y + 1, 3, 5);
    c.fillStyle = "#c57844";
    c.fillRect(leg + 1, y + 1, 1, 4);
  }
  c.fillStyle = "#e7a559";
  c.fillRect(x - 8, y - 1, 16, 2);
  // 靠背两端露在衣袖外，避免正面视角下整把木椅被长发盖住。
  for (const side of [-1, 1]) {
    const post = x + side * 11 - 1;
    const rail = side < 0 ? post : x + 5;
    c.fillStyle = "#533443";
    c.fillRect(post, y - 9, 3, 11);
    c.fillRect(rail, y - 9, 8, 4);
    c.fillRect(rail, y - 2, 8, 4);
    c.fillStyle = "#c57844";
    c.fillRect(post + 1, y - 8, 1, 9);
    c.fillRect(rail + 1, y - 7, 6, 1);
    c.fillStyle = "#ffd489";
    c.fillRect(rail + 1, y - 8, 6, 1);
    c.fillRect(rail + 1, y - 1, 6, 1);
  }

  drawResting(c, skin, x, y, pose, ms, seatLift);
  c.restore();
}

// 末板低于站立锚点，裙摆落在亮边上，鞋尖垂过横梁。脸与伞也使用这个偏移。
export const pierLift = -3;
export function drawPierSeated(
  c: CanvasRenderingContext2D,
  skin: Skin,
  x: number,
  y: number,
  pose: number,
  ms: number,
) {
  drawResting(c, skin, x, y, pose, ms, pierLift);
}

function drawResting(
  c: CanvasRenderingContext2D,
  skin: Skin,
  x: number,
  y: number,
  pose: number,
  ms: number,
  lift: number,
) {
  const ankle = y - lift + 3;
  // 保留原皮肤的轮廓、透明度和配色，不给上传的像素图另画一双鞋。
  const part = (
    left: number,
    top: number,
    w: number,
    h: number,
    dx = 0,
    dy = 0,
  ) => {
    c.save();
    c.beginPath();
    c.rect(x + left, ankle + top, w, h);
    c.clip();
    drawAvatar(c, skin, x + dx, y - lift + dy, pose);
    c.restore();
  };
  part(-13, -32, 26, 32);
  const arc = lift === pierLift ? 2 : 1;
  const swing = Math.round(arc * Math.sin(ms / 410));
  for (const side of [-1, 1]) {
    const kick = Math.max(0, swing * side);
    const reach = 13 + arc;
    part(side < 0 ? -reach : kick, 0, reach - kick, 4, side * kick, -kick);
  }
}

// 光色取自本次快照。看晚霞只让反光在几秒内渐亮、淡回，不再推进世界时间。
export function seaLight(
  {
    phase,
    minutes,
    weather,
  }: Pick<Clock, "minutes" | "weather"> & { phase: string },
  ms: number,
  watchAge: number,
) {
  const night = phase === "夜晚";
  const dusk = phase === "黄昏";
  const rain = weather === "小雨";
  const cloudy = weather === "多云";
  const surge = Math.sin(Math.PI * Math.min(1, watchAge / 6400));
  const late = dusk ? ((minutes % 1440) - 17 * 60) / 180 : 0;
  const strength = 0.5 + 0.06 * Math.sin(ms / 1750) + 0.34 * surge;
  const sunset = rain
    ? "62,83,122"
    : cloudy
      ? "196,113,148"
      : `234,${Math.round(137 - 60 * late)},66`;
  const tint = night
    ? "#13234f99"
    : dusk
      ? `rgba(${sunset},${0.12 + strength * 0.18 + late * 0.08})`
      : phase === "清晨"
        ? "#ffdf8e12"
        : "#ffedaf08";
  const ripple = night || rain ? "#c3e5ff" : cloudy ? "#ffdfef" : "#fff6b5";
  const glow = night || rain ? "#6391bd" : cloudy ? "#dd98b0" : "#ff9651";
  return { tint, ripple, glow, strength, reflective: dusk || night };
}

// 每道反光只落在一格海水内。以世界坐标固定光带，镜头移动不会拖动波纹。
export function drawWater(
  c: CanvasRenderingContext2D,
  light: ReturnType<typeof seaLight>,
  i: number,
  j: number,
  x: number,
  y: number,
  ms: number,
) {
  const seed = i * 37 + j * 19;
  if (!light.reflective) {
    if (seed % 4 === 0) {
      c.fillStyle = "#dcf5ddaa";
      c.fillRect(
        x + 4 + Math.round(3 * Math.sin(ms / 800 + j)),
        y + 4,
        3 + Math.abs((i + Math.floor(ms / 320)) % 6),
        1,
      );
    }
    return;
  }
  const band = Math.pow(
    Math.cos(i * 0.19 + j * 0.045 + Math.sin(ms / 2100) * 0.08),
    6,
  );
  const alpha = c.globalAlpha;
  c.fillStyle = light.glow;
  c.globalAlpha = alpha * light.strength * (0.25 + 0.55 * band);
  c.fillRect(x, y, 16, 16);
  c.fillStyle = light.ripple;
  for (let k = 0; k < 3; k++) {
    const wave = Math.sin(ms / 570 + seed + k * 4);
    const width = Math.round((2 + 7 * band) * (0.7 + wave * 0.3));
    const offset = Math.round(
      (15 - width) * (0.5 + 0.48 * Math.cos(seed + k * 9 + ms / 1250)),
    );
    c.globalAlpha =
      alpha * light.strength * (0.33 + 0.65 * band) * (0.75 + 0.25 * wave);
    c.fillRect(x + offset, y + 2 + k * 5 + (seed & 1), width, 1);
  }
  c.globalAlpha = alpha;
}

export function drawSunsetIcon(c: CanvasRenderingContext2D) {
  c.fillStyle = "#934134";
  c.fillRect(5, 10, 14, 5);
  c.fillRect(7, 7, 10, 3);
  c.fillRect(9, 5, 6, 2);
  c.fillStyle = "#f88443";
  c.fillRect(6, 11, 12, 4);
  c.fillRect(8, 8, 8, 4);
  c.fillStyle = "#ffcb56";
  c.fillRect(10, 6, 4, 4);
  c.fillStyle = "#195466";
  c.fillRect(2, 15, 20, 2);
  c.fillRect(5, 19, 13, 1);
  c.fillStyle = "#e7a559";
  c.fillRect(9, 17, 6, 1);
}
