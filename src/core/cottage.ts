import { clockView, type Clock } from "./clock";
import { key, neighbors, type Point } from "./map";
import { requireRule, RuleError } from "./movement";

// 衣柜贴左下角，右侧留出更衣区。
export const cabinet = { x: 1, y: 8 };
export const closet = {
  x: cabinet.x + 1,
  y: cabinet.y,
  title: "衣柜",
  minutes: 0,
};
export function atCloset(room: Point | null) {
  return !!room && room.x === closet.x && room.y === closet.y;
}
export const fixtures = {
  warm: { x: 9, y: 2, title: "壁炉", minutes: 15 },
  window: { x: 6, y: 1, title: "窗边", minutes: 10 },
  sit: { x: 7, y: 2, title: "窗边椅", minutes: 20 },
  nap: { x: 3, y: 3, title: "床", minutes: 60 },
  exit: { x: 6, y: 8, title: "门口", minutes: 0 },
};
export type HomeGoal = keyof typeof fixtures;
export const blocked = [
  "1,1",
  "2,1",
  "3,1",
  "1,2",
  "2,2",
  "3,2",
  "9,1",
  "10,1",
  "4,4",
  "5,4",
  "6,4",
  "7,1",
  key(cabinet),
];
export function inside(p: Point) {
  return (
    Number.isInteger(p.x) &&
    Number.isInteger(p.y) &&
    p.x >= 1 &&
    p.x <= 11 &&
    p.y >= 1 &&
    p.y <= 8 &&
    !blocked.includes(key(p))
  );
}
export function indoorPath(from: Point, to: Point) {
  requireRule(inside(to), "PATH_NOT_FOUND", "墙壁或家具挡住了这里");
  const queue = [{ p: from, path: [] as Point[] }],
    seen = new Set([key(from)]);
  for (const { p, path } of queue) {
    if (key(p) === key(to)) return path;
    for (const n of neighbors(p))
      if (inside(n) && !seen.has(key(n))) {
        seen.add(key(n));
        queue.push({ p: n, path: [...path, n] });
      }
  }
  throw new RuleError("PATH_NOT_FOUND", "屋内无法到达");
}
export function initialShelter() {
  return { room: null as Point | null, umbrella: false, damp: 0, warmUntil: 0 };
}
export type Shelter = ReturnType<typeof initialShelter>;
export function exposure(
  s: Shelter,
  weather: Clock["weather"],
  minutes: number,
  byFire = false,
) {
  // damp 为自然晾干所需的分钟数；只按经过的时段结算，不重新抽天气。
  if (s.room) s.damp = Math.max(0, s.damp - minutes * (byFire ? 4 : 2));
  else if (weather === "小雨") {
    if (!s.umbrella) s.damp = Math.min(60, s.damp + minutes * 3);
  } else s.damp = Math.max(0, s.damp - minutes);
}
export function comfort(s: Shelter, c: Clock) {
  const wet = s.damp === 0 ? "干爽" : s.damp < 30 ? "微湿" : "湿透";
  const cold = c.weather === "小雨" || clockView(c.minutes).phase === "夜晚";
  const feel =
    s.damp > 0
      ? cold && !s.room
        ? "有点冷"
        : "微凉"
      : s.warmUntil > c.minutes
        ? "暖和"
        : cold && !s.room
          ? "微凉"
          : "舒适";
  return { wet, feel, umbrella: s.umbrella, room: s.room };
}
