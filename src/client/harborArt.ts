import { pierEntry, pierSeat, stops } from "../core/map";

const ink = "#553844",
  timber = "#aa6241",
  honey = "#edac62",
  flax = "#ffdf9d";
// 末板中心为原点。灯和风铃立在远侧，甲板前沿给悬腿留空。
const span = (pierSeat.x - pierEntry.x) * 16;
const lanterns = [
  [-span + 8, -21],
  [-40, -21],
  [-span + 8, 4],
];

// 沿灯塔到港口的小路适度偏移镜头。窄屏只保留前后视野，不缩小角色。
export function harborFraming(
  w: number,
  h: number,
  zoom: number,
  dx: number,
  dy: number,
) {
  const reach = (pierSeat.x - stops.tower.x) * 16;
  const near = Math.max(
    0,
    Math.min(
      1,
      (dx + 64) / 64,
      (reach + 80 - dx) / 80,
      (112 - Math.abs(dy)) / 64,
    ),
  );
  const pan = Math.min(w * 0.245, reach * 0.42);
  const offset = Math.max(-1, Math.min(1, 1 - (2 * dx) / reach));
  const x = Math.floor(w / 2) + Math.round(near * offset * pan);
  const mid = Math.floor(h * 0.52);
  // 窄屏无法将塔顶与栈桥同时收入画面，别为塔顶把人物压进底部菜单区。
  if (w * zoom <= 660 && h * zoom > 520) return { x, y: mid };
  const safe = Math.min(
    h - Math.ceil(128 / zoom) - 23,
    Math.max(mid, 134 + Math.ceil(96 / zoom) - dy),
  );
  const y =
    mid + Math.round(near * (Math.max(Math.ceil(80 / zoom) + 30, safe) - mid));
  return { x, y };
}

export function drawHarbor(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  ms: number,
) {
  const r = (u: number, v: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x + u, y + v, w, h);
  };
  c.save();
  // 深水桩影、木梁投影与反光。半格压在浅滩上。
  r(-span + 6, -6, span + 15, 23, "#23556855");
  r(-24, -14, 41, 29, "#23556866");
  for (let i = 0; i < 8; i++) {
    const drift = Math.round(2 * Math.sin(ms / 550 + 1.7 * i));
    r(-span + 10 + drift + 3 * i, 17 + 2 * i, span - 6 * i, 1, "#39556b40");
    for (const u of [-span + 8, -40, 14]) {
      r(u - 4 + drift, 15 + 2 * i, 8 - (i % 4), 1, "#384c6380");
      if (i % 3 !== 1)
        r(
          u - 2 + drift,
          16 + 2 * i,
          4,
          1,
          u === 14 ? "#fa886783" : "#ffe4a399",
        );
    }
  }
  // 横向桥面：竖排短板、错开的木节和两排铆钉，末端展开成平台。
  r(-span, -12, span + 14, 25, ink);
  r(-26, -19, 41, 33, ink);
  r(-span + 1, 8, span + 14, 4, "#91483a");
  r(-26, 4, 41, 7, timber);
  for (let u = -span, i = 0; u < 14; u += 5, i++) {
    const end = u >= -25,
      top = end ? -18 : -11,
      bottom = end ? 4 : 8;
    const n = (i * 7) % 13;
    r(u, top, 5, bottom - top, "#874934");
    r(
      u + 1,
      top + (n % 2),
      4,
      bottom - top - (n % 2),
      ["#d4874d", "#dd9957", "#e3a664", "#cc804d"][n % 4],
    );
    r(u + 1, top + 1, 1, bottom - top - 2, n % 3 ? "#f8c781" : honey);
    r(u + 3, top + 2 + (n % 8), 1, 3 + (n % 4), "#b26c44");
    for (const v of [top + 2, bottom - 3]) r(u + 2, v, 1, 1, "#754337");
  }
  r(-span, 7, span - 25, 1, flax);
  r(-25, 3, 39, 1, flax);
  r(-25, 8, 38, 2, "#804035");
  r(-25, 11, 39, 2, "#613943");
  r(-12, 5, 25, 9, "#305263");
  r(-12, 5, 25, 2, "#7b4234");
  const posts = [-span + 8, -40, -21, 14];
  // 后栏绳下垂，前栏只保留贴地的系缆桩，站立与坐下都不遮脸。
  for (let j = 1; j < posts.length; j++) {
    const a = posts[j - 1],
      b = posts[j];
    for (let u = a; u < b; u++) {
      const v = -19 + Math.round(5 * Math.sin(((u - a) * Math.PI) / (b - a)));
      r(u, v, 1, 3, "#81503c");
      r(u, v, 1, 1, u % 4 ? flax : honey);
    }
  }
  for (const u of posts)
    for (const v of [-10, 14]) {
      r(u - 3, v - 13, 7, 17, ink);
      r(u - 2, v - 12, 5, 15, timber);
      r(u - 2, v - 10, 1, 10, honey);
      r(u + 1, v - 9, 1, 12, "#814436");
      r(u - 4, v - 14, 9, 4, ink);
      r(u - 3, v - 13, 7, 2, flax);
      r(u - 1, v - 13, 3, 1, timber);
      for (const j of [-10, -8]) r(u - 3, v + j, 7, 1, flax);
      if (v > 0) r(u - 4, v + 4, 10, 1, "#d6f5da");
    }
  // 青瓷风铃和朱砂短笺。
  r(-23, -43, 4, 24, ink);
  r(-22, -42, 2, 22, timber);
  r(-22, -42, 1, 22, honey);
  r(-37, -42, 19, 4, ink);
  r(-36, -41, 17, 2, timber);
  r(-36, -41, 17, 1, honey);
  for (let i = 0; i < 5; i++) r(-28 + i, -38 + i, 2, 2, timber);
  const wind = Math.round(Math.sin(ms / 470) + 0.45 * Math.sin(ms / 170)),
    bell = -33 + wind;
  r(-33, -38, 1, 3, ink);
  r(bell, -36, 1, 4, ink);
  r(bell - 2, -33, 5, 6, ink);
  r(bell - 3, -31, 7, 5, ink);
  r(bell - 2, -31, 5, 4, "#429b9c");
  r(bell - 1, -32, 3, 3, "#9de6cf");
  r(bell - 1, -31, 1, 2, "#fffddd");
  r(bell - 3, -27, 7, 1, flax);
  r(bell, -26, 1, 4, ink);
  r(bell + wind - 1, -23, 3, 6, "#c14b40");
  r(bell + wind, -22, 1, 3, "#ffd896");
  // 最外侧桩上的红色白杠为未通航标志，与灯塔窗口互不影响。
  r(14, -42, 5, 25, ink);
  r(15, -41, 3, 24, "#47616a");
  r(15, -40, 1, 20, "#9ec4b8");
  r(11, -42, 11, 12, ink);
  r(13, -44, 7, 3, ink);
  r(10, -41, 13, 2, ink);
  r(12, -40, 9, 1, "#86a7a3");
  r(13, -37, 7, 5, "#bf393d");
  r(14, -38, 5, 7, "#f66046");
  r(13, -35, 7, 2, "#fff3c2");
  // 前沿的红白救生圈。
  for (let j = -6; j <= 6; j++)
    for (let i = -6; i <= 6; i++) {
      const d = i * i + j * j;
      if (d < 8 || d > 41) continue;
      r(
        -56 + i,
        10 + j,
        1,
        1,
        d < 13 || d > 32
          ? ink
          : Math.min(Math.abs(i), Math.abs(j)) < 2
            ? "#fff2cc"
            : j < 0
              ? "#ff895b"
              : "#c64b41",
      );
    }
  for (const [u, v] of lanterns) {
    r(u - 3, v - 7, 7, 7, ink);
    r(u - 2, v - 8, 5, 1, ink);
    r(u - 4, v - 6, 9, 1, ink);
    r(u - 2, v - 7, 5, 1, "#6f9991");
    r(u - 2, v - 5, 5, 4, "#ffad46");
    r(u - 1, v - 5, 3, 3, "#fff4ae");
  }
  c.restore();
}

export function drawHarborLights(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  ms: number,
) {
  c.save();
  for (const [u, v] of lanterns) {
    const a = x + u,
      b = y + v - 3;
    const glow = c.createRadialGradient(a, b, 0, a, b, 17);
    glow.addColorStop(0, "#ffbe59ca");
    glow.addColorStop(1, "#ff9b3600");
    c.fillStyle = glow;
    c.fillRect(a - 17, b - 17, 34, 34);
    c.fillStyle = "#fff5af";
    c.fillRect(a - 1, b - 2, 3, 3);
  }
  c.fillStyle = "#ff5a49";
  c.fillRect(x + 14, y - 38, 5, 7);
  c.fillStyle = "#fff1bd";
  c.fillRect(x + 13, y - 35, 7, 2);
  for (let i = 0; i < 7; i++) {
    const drift = Math.round(2 * Math.sin(ms / 550 + i * 1.7));
    c.fillStyle = "#ffd883ac";
    c.fillRect(x - span + 6 + drift, y + 20 + i * 2, 5 - (i % 4), 1);
    c.fillStyle = "#ff746391";
    c.fillRect(x + 13 + drift, y + 20 + i * 2, 3 - (i % 3), 1);
  }
  c.restore();
}

// 朝东侧海面平滑往返，角度以画布正右方为 0。光束经过港口，不转向岛内。
export const beaconAngle = (ms: number) =>
  0.33 + 0.43 * Math.sin((ms * Math.PI) / 6500);

// 灯室下方第一扇窗，独立于航线和昼夜。只响应本机提供的待处理标记。
export function drawRequestWindow(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  ms: number,
  pending: boolean,
) {
  if (!pending) return;
  const alpha = 0.55 - 0.4 * Math.cos((ms * Math.PI) / 1600);
  c.save();
  c.globalAlpha = alpha;
  const halo = c.createRadialGradient(x, y - 41, 1, x, y - 41, 11);
  halo.addColorStop(0, "#ffca54ef");
  halo.addColorStop(1, "#ffae3300");
  c.fillStyle = halo;
  c.fillRect(x - 11, y - 52, 22, 22);
  c.fillStyle = "#fff4a6";
  c.fillRect(x - 2, y - 43, 4, 4);
  c.restore();
}
