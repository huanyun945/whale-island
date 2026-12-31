import { W, H, noise, tile, neighbors } from "../core/map";
export const size = 16;
export function ground() {
  const canvas = document.createElement("canvas");
  canvas.width = W * size;
  canvas.height = H * size;
  const c = canvas.getContext("2d")!;
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const palette: Record<string, string[]> = {
    g: ["#abc878", "#acc979", "#b0cc7c"],
    f: ["#91b471", "#93b871", "#97ba74"],
    "=": ["#e4bf84", "#e8c58b", "#eaca91"],
    s: ["#f3d799", "#f7dda4", "#f9dfa9"],
    "~": ["#63b1b9", "#72c4bf", "#94d6c8"],
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = tile({ x, y }),
        a = x * 16,
        b = y * 16,
        water = t === "~",
        near = neighbors({ x, y }).some((p) => tile(p) !== "~");
      const green = t === "g" || t === "f";
      for (let i = 0; i < 16; i += 2)
        for (let j = 0; j < 16; j += 2) {
          const u = a + i,
            v = b + j,
            r = noise(u, v),
            sx = i < 8 ? -1 : 1,
            sy = j < 8 ? -1 : 1;
          const ox = Math.min(15 - i, i) < r * 3 ? sx : 0,
            oy = Math.min(15 - j, j) < noise(v, u) * 3 ? sy : 0;
          const alt = tile({ x: x + ox, y: y + oy });
          const colors = palette[!water && alt !== "~" ? alt : t];
          const n =
            Math.sin(u / 23 + v / 19) + Math.cos(v / 11 - u / 32) + r * 0.65;
          rect(
            colors[
              water
                ? near
                  ? 2
                  : n > 1
                    ? 1
                    : 0
                : n > 0.9
                  ? 2
                  : n < -0.4
                    ? 0
                    : 1
            ],
            u,
            v,
            2,
            2,
          );
        }
      for (let k = 0; k < 5; k++) {
        const u = a + Math.floor(noise(a + k, b) * 15),
          v = b + Math.floor(noise(b + k, a) * 15);
        if (green) {
          rect(t === "f" ? "#759b64" : "#93b964", u, v, 2, 1);
          rect("#cbdd88", u + 1, v - 1, 1, 1);
          if (k === 0 && noise(x, y) < 0.19)
            for (const [dx, dy] of [
              [0, 0],
              [5, 3],
              [-3, 5],
            ]) {
              rect("#709761", u + dx, v + dy, 1, 3);
              rect(
                noise(x, y) < 0.07 ? "#ffb695" : "#fff1bb",
                u + dx - 1,
                v + dy,
                3,
                2,
              );
              rect("#d89452", u + dx, v + dy, 1, 1);
            }
        } else if (!water)
          rect(k % 2 ? "#cfab73" : "#ffdfa5", u, v, (k % 3) + 1, 1);
        else if (k === 1) rect("#a1dace", u, v, 5, 1);
      }
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (tile({ x, y }) === "~")
        for (const p of neighbors({ x, y }))
          if (tile(p) !== "~") {
            const dx = p.x - x,
              dy = p.y - y;
            for (let i = 0; i < 16; i++) {
              const j = 2 + Math.round(Math.sin(i * 0.45)),
                u = x * 16 + (dx ? (dx > 0 ? 15 - j : j) : i),
                v = y * 16 + (dy ? (dy > 0 ? 15 - j : j) : i);
              rect("#e3f4d7", u, v, dx ? 2 : 1, dy ? 2 : 1);
            }
          }
  return canvas;
}
