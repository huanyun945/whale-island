import { onPier, tile, type Point, type Zone, rows } from "./map";
export function zone(p: Point): Zone | null {
  if (onPier(p)) return "tower";
  const t = tile(p);
  if (t === "~") return null;
  if (p.x >= 53 && p.y <= 28) return "tower";
  if (t === "s") return "beach";
  if (p.x <= 34 && p.x >= 18 && p.y >= 26 && p.y <= 39) return "home";
  if (t === "f" || (p.y <= 23 && p.x < 48)) return "forest";
  return "meadow";
}
export const areas = rows.map((r, y) =>
  [...r].map((_, x) => zone({ x, y })?.[0] ?? "~").join(""),
);
