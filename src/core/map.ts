import config from "../../content/island.json";
export const {
  width: W,
  height: H,
  stops,
  labels,
  version: mapVersion,
} = config;
export type Zone = keyof typeof stops;
export type Point = { x: number; y: number };
export type Prop = Point & { id: string; kind: string };
export const key = ({ x, y }: Point) => `${x},${y}`;
// 栈桥铺在海面上：保留基础地形供海浪、岸线和旧地图使用。
export const pierEntry = { x: 69, y: 24 };
export const harbor = { x: pierEntry.x + 4, y: pierEntry.y };
export const pierSeat = {
  ...harbor,
  x: harbor.x + 1,
  id: "pier-seat",
  kind: "pier",
};
export const onPier = (p: Point) =>
  p.y === pierEntry.y &&
  Number.isInteger(p.x) &&
  p.x > pierEntry.x &&
  p.x <= pierSeat.x;
export const distance = (a: Point, b: Point) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const neighbors = ({ x, y }: Point) => [
  { x: x - 1, y },
  { x: x + 1, y },
  { x, y: y - 1 },
  { x, y: y + 1 },
];
export const noise = (x: number, y: number) => {
  const v = Math.sin(x * 41.47 + y * 137.65) * 10871;
  return v - Math.floor(v);
};
function coast(x: number, y: number) {
  if (y >= 53 && x >= 41 && x <= 45) return y - 57.5;
  return (
    (Math.hypot((x - 39) / 33, (y - 31) / 26) - 1) * 26 +
    1.2 * Math.sin(x * 0.38 + y * 0.2) +
    0.85 * Math.cos(y * 0.49 - x * 0.17) +
    0.48 * Math.sin(x + y * 0.54)
  );
}
function onRoad(x: number, y: number) {
  return config.roads.some((line) =>
    line.some(([a, b], i) => {
      if (!i) return false;
      const dx = line[i - 1][0] - a,
        dy = line[i - 1][1] - b;
      const t = Math.max(
        0,
        Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)),
      );
      return (
        Math.hypot(a + t * dx - x, b + t * dy - y) < 1 + noise(x, y) * 0.38
      );
    }),
  );
}
export const rows = Array.from({ length: H }, (_, y) =>
  Array.from({ length: W }, (_, x) => {
    const d = coast(x, y);
    if (d > 0) return "~";
    if (d > -1.6 || y >= 49 + Math.sin(x * 0.42) * 1.5) return "s";
    if (onRoad(x, y)) return "=";
    return y < 24 + Math.sin(x * 0.37) * 2 && x < 48 ? "f" : "g";
  }).join(""),
);
export const tile = ({ x, y }: Point) => rows[y]?.[x] ?? "~";
export const props: Prop[] = [];
export const solid = new Set<string>();
function add(kind: string, x: number, y: number, w = 1, h = 1) {
  props.push({ x, y, kind, id: `${kind}-${x}-${y}` });
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++)
      solid.add(key({ x: x + i - Math.floor(w / 2), y: y - j }));
}
for (const [kind, x, y, w, h] of config.props)
  add(String(kind), +x, +y, Number(w || 1), Number(h || 1));
for (const [a, b, y] of config.fences)
  for (let x = a; x <= b; x++) add("fence", x, y);
for (let y = 4; y < H; y += 2)
  for (let x = 5 + (y % 4); x < W; x += 3) {
    const p = { x, y },
      t = tile(p),
      n = noise(y, x);
    if (
      !["f", "g"].includes(t) ||
      (x >= 18 && x <= 51 && y >= 26 && y <= 44) ||
      (x >= 54 && y < 27)
    )
      continue;
    if (
      Object.values(stops).some((a) => distance(a, p) < 5) ||
      props.some((a) => distance(a, p) < 2) ||
      neighbors(p).some((a) => tile(a) === "=")
    )
      continue;
    if (n < (t === "f" ? 0.81 : 0.32))
      add(n < 0.07 ? "bush" : noise(x, y) < 0.42 ? "pine" : "tree", x, y);
  }
