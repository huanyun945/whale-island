import {
  type Point,
  key,
  neighbors,
  distance,
  solid,
  tile,
  onPier,
  pierSeat,
} from "./map";
export class RuleError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
export function requireRule(
  condition: unknown,
  code: string,
  message: string,
): asserts condition {
  if (!condition) throw new RuleError(code, message);
}
export function walkable(p: Point, blocked: Set<string>) {
  const floor = onPier(p) ? p.x !== pierSeat.x : tile(p) !== "~";
  return floor && !solid.has(key(p)) && !blocked.has(key(p));
}
// A*：四方向等代价，目标是物件时只需到相邻一格。
export function pathTo(
  start: Point,
  goal: Point,
  occupied: Point[] = [],
  range = 0,
) {
  const blocked = new Set(occupied.map(key));
  requireRule(
    range > 0 || walkable(goal, blocked),
    "PATH_NOT_FOUND",
    "这里不能落脚",
  );
  type Step = { p: Point; cost: number; score: number; prev?: Step };
  const open: Step[] = [{ p: { x: start.x, y: start.y }, cost: 0, score: 0 }],
    seen = new Map([[key(start), 0]]);
  while (open.length) {
    let idx = 0;
    for (let i = 1; i < open.length; i++)
      if (open[i].score <= open[idx].score) idx = i;
    const [current] = open.splice(idx, 1);
    if (distance(current.p, goal) <= range) {
      const path: Point[] = [];
      let node = current;
      while (node.prev) {
        path.push(node.p);
        node = node.prev;
      }
      return path.reverse();
    }
    const cost = current.cost + 1;
    for (const p of neighbors(current.p))
      if (walkable(p, blocked) && cost < (seen.get(key(p)) ?? Infinity)) {
        seen.set(key(p), cost);
        open.push({ p, cost, score: cost + distance(p, goal), prev: current });
      }
  }
  throw new RuleError("PATH_NOT_FOUND", "没有可通行的路线");
}
