import items from "../../content/items.json";
import {
  distance,
  neighbors,
  key,
  tile,
  stops,
  props,
  labels,
  harbor,
  onPier,
  pierEntry,
  pierSeat,
  mapVersion,
  type Zone,
  type Point,
  type Prop,
} from "./map";
import { zone } from "./areas";
import { advance, clockView, initialClock, random } from "./clock";
import { requireRule, pathTo, walkable } from "./movement";
import {
  plots,
  cropNames,
  tend,
  rainGarden,
  type Garden,
  type GardenAction,
} from "./garden";
export const names: Record<string, string> = {
  ...items.names,
  ...cropNames,
  mailbox: "门口信箱",
  pier: "潮汐码头坐点",
};
export const spots = Object.entries(items.spots)
  .flatMap(([kind, points]) =>
    points.map(([x, y]) => ({ id: `${kind}-${x}-${y}`, x, y, kind })),
  )
  .filter((p) => walkable(p, new Set()));
import {
  comfort,
  exposure,
  initialShelter,
  fixtures,
  indoorPath,
  type HomeGoal,
} from "./cottage";
import type { Appearance } from "./encounters";
export type Entry = {
  encounter?: Appearance;
  unseen?: boolean;
  encounterStep?: number;
  revision: number;
  minutes: number;
  action: string;
  text: string;
  at: Point;
  cost: number;
  path?: Point[];
};
export const furniture = ["chair", "table", "pot", "lamp"] as const;
export type Furniture = (typeof furniture)[number];
export function fresh() {
  return {
    schemaVersion: 1,
    mapVersion,
    worldId: crypto.randomUUID() as string,
    revision: 0,
    player: { ...stops.home },
    seatId: null as string | null,
    shelter: initialShelter(),
    clock: initialClock(),
    garden: {} as Garden,
    placed: [] as Prop[],
    inventory: { rod: 1, chair: 1, table: 1, lamp: 1, pot: 1 } as Record<
      string,
      number
    >,
    regrow: {} as Record<string, number>,
    log: [] as Entry[],
  };
}
export type World = ReturnType<typeof fresh>;
export type Action =
  | { name: "umbrella"; open: boolean }
  | { name: "indoor_move"; x: number; y: number }
  | { name: HomeGoal | "enter" }
  | GardenAction
  | { name: "place_object"; item: Furniture; x: number; y: number }
  | { name: "remove_object" | "seat"; id: string }
  | { name: "stand" | "sunset" }
  | { name: "move_to"; target: Point | Zone | { id: string } }
  | { name: "wait"; minutes: number }
  | { name: "gather" | "interact"; id: string }
  | { name: "fish" | "pause_world" | "resume_world" };
export const resources = (w: World) => spots.filter((p) => !(p.id in w.regrow));
export const objects = (w: World) => [
  ...props,
  pierSeat,
  ...w.placed,
  ...resources(w),
];
export function validSite(w: World, p: Point) {
  if (
    w.shelter.room ||
    distance(w.player, p) !== 1 ||
    onPier(p) ||
    key(p) === key(pierEntry) ||
    !walkable(p, new Set(w.placed.map(key))) ||
    [...plots, ...spots, ...Object.values(stops)].some((o) => key(o) === key(p))
  )
    return false;
  try {
    // 旧档已占用入口的家具仍可收回。
    if (!w.placed.some((o) => key(o) === key(pierEntry)))
      pathTo(w.player, harbor, [...w.placed, p]);
    for (const goal of Object.values(stops))
      pathTo(w.player, goal, [...w.placed, p]);
    return true;
  } catch {
    return false;
  }
}
export const canFish = (p: Point) =>
  (onPier(p) || zone(p) === "beach") &&
  neighbors(p).some((n) => tile(n) === "~" && !onPier(n));
export function findObject(w: World, id: string) {
  const obj = objects(w).find((o) => o.id === id);
  requireRule(obj, "OBJECT_NOT_FOUND", "物件已不在这里");
  return obj;
}
export function nearby(w: World, radius: number) {
  if (w.shelter.room) return [];
  return objects(w)
    .filter((o) => distance(o, w.player) <= radius)
    .map((o) => ({
      ...o,
      label: names[o.kind],
      distance: distance(o, w.player),
      gatherable: o.kind in items.spots,
    }))
    .sort((a, b) => a.distance - b.distance);
}
// 站点始终可通行；椅子只作为坐姿的锚点，不用人物去占家具格。
export function currentSeat(w: World) {
  if (!w.seatId || w.shelter.room) return null;
  const chair =
    w.seatId === pierSeat.id
      ? pierSeat
      : w.placed.find((p) => p.id === w.seatId && p.kind === "chair");
  if (!chair || distance(chair, w.player) !== 1) return null;
  return { id: chair.id, x: chair.x, y: chair.y };
}
export function canSeeSea(w: World) {
  const seat = currentSeat(w);
  return (
    !w.shelter.room &&
    (onPier(w.player) ||
      zone(w.player) === "beach" ||
      (seat !== null && zone(seat) === "beach"))
  );
}
export function view(w: World) {
  return {
    worldId: w.worldId,
    revision: w.revision,
    player: w.player,
    seat: currentSeat(w),
    area: zone(w.player)!,
    ...clockView(w.clock.minutes),
    minutes: w.clock.minutes,
    weather: w.clock.weather,
    paused: w.clock.paused,
    ...comfort(w.shelter, w.clock),
    canFish: !w.shelter.room && canFish(w.player),
  };
}
export function act(current: World, a: Action) {
  const w = structuredClone(current),
    c = w.clock,
    bag = w.inventory;
  let cost = 0,
    text = "",
    path: Point[] | undefined,
    gained: string | null = null;
  if (a.name === "pause_world" || a.name === "resume_world") {
    c.paused = a.name === "pause_world";
    text = c.paused ? "世界暂停" : "世界恢复";
  } else {
    requireRule(!c.paused, "WORLD_PAUSED", "世界已暂停");
    const s = w.shelter;
    if (s.room)
      requireRule(
        a.name === "wait" ||
          a.name === "indoor_move" ||
          Object.hasOwn(fixtures, a.name),
        "INDOORS",
        "请先出门",
      );
    switch (a.name) {
      case "seat": {
        const chair = findObject(w, a.id);
        requireRule(
          chair === pierSeat ||
            (chair.kind === "chair" && w.placed.includes(chair)),
          "NOT_CHAIR",
          "只能坐在木椅或码头尽头",
        );
        requireRule(
          distance(chair, w.player) === 1,
          "OUT_OF_RANGE",
          "请先走到座位旁",
        );
        w.seatId = chair.id;
        text =
          chair === pierSeat
            ? "在潮汐码头尽头坐下，双脚垂在海面上方"
            : "在木椅上坐下";
        break;
      }
      case "stand":
        requireRule(currentSeat(w), "NOT_SEATED", "当前没有坐下");
        text = w.seatId === pierSeat.id ? "从码头边起身" : "从木椅上起身";
        w.seatId = null;
        break;
      case "sunset": {
        requireRule(
          canSeeSea(w),
          "NOT_AT_BEACH",
          "请先到海滩或坐在海滩的木椅上",
        );
        const { phase } = clockView(c.minutes);
        requireRule(phase !== "夜晚", "NIGHT", "已是夜晚，现在看不到晚霞");
        const minute = c.minutes % 1440;
        cost =
          phase === "黄昏"
            ? Math.min(15, 20 * 60 - minute)
            : 18 * 60 + 20 - minute;
        break;
      }
      case "umbrella":
        s.umbrella = a.open;
        text = a.open ? "撑开了雨伞" : "收起了雨伞";
        break;
      case "enter":
        requireRule(
          distance(w.player, stops.home) === 0,
          "OUT_OF_RANGE",
          "请先回到小屋门前",
        );
        s.room = { x: 6, y: 8 };
        text = s.umbrella ? "进屋，收伞放到门边" : "走进了小屋";
        s.umbrella = false;
        break;
      case "indoor_move":
      case "warm":
      case "nap":
      case "window":
      case "sit":
      case "exit": {
        requireRule(s.room, "OUTDOORS", "请先进入小屋");
        const target = a.name === "indoor_move" ? a : fixtures[a.name];
        path = indoorPath(s.room, target);
        s.room = { x: target.x, y: target.y };
        cost = path.length;
        if (a.name === "indoor_move") text = "在屋内走动";
        else {
          cost += fixtures[a.name].minutes;
          if (a.name === "exit") text = "走出小屋";
          if (a.name === "warm") {
            s.warmUntil = c.minutes + cost + 60;
            text = "在壁炉旁烤了 15 分钟火";
          }
          if (a.name === "sit") text = "在窗边的椅子上坐了 20 分钟";
          if (a.name === "window")
            text =
              c.weather === "小雨"
                ? "在窗边看了 10 分钟雨"
                : "在窗边看了 10 分钟风景";
          if (a.name === "nap") text = "在床上小睡了 1 小时";
        }
        break;
      }
      case "plant":
      case "water":
      case "harvest":
        ({ text, cost, gained } = tend(w, a));
        break;
      case "place_object": {
        requireRule(
          furniture.includes(a.item) && bag[a.item] > 0,
          "INSUFFICIENT_ITEM",
          "背包没有这件家具",
        );
        requireRule(
          validSite(w, a),
          "INVALID_PLACEMENT",
          "这里无法摆放，请选相邻的空地",
        );
        bag[a.item]--;
        w.placed.push({
          id: `placed-${w.revision + 1}`,
          kind: a.item,
          x: a.x,
          y: a.y,
        });
        cost = 5;
        text = `在 ${key(a)} 放下${names[a.item]}`;
        break;
      }
      case "remove_object": {
        const p = w.placed.find((o) => o.id === a.id);
        requireRule(p, "OBJECT_NOT_FOUND", "没有这件家具");
        requireRule(
          distance(p, w.player) === 1,
          "OUT_OF_RANGE",
          "请先走到家具旁",
        );
        w.placed = w.placed.filter((o) => o.id !== a.id);
        bag[p.kind]++;
        cost = 5;
        text = `收回了${names[p.kind]}`;
        break;
      }
      case "move_to": {
        const t = a.target,
          near = typeof t !== "string" && "id" in t;
        const goal =
          typeof t === "string" ? stops[t] : near ? findObject(w, t.id) : t;
        path = pathTo(w.player, goal, w.placed, near ? 1 : 0);
        cost = path.length;
        w.player = path.at(-1) ?? w.player;
        text = `走到${onPier(w.player) ? "潮汐码头" : labels[zone(w.player)!]}（${key(w.player)}）`;
        break;
      }
      case "wait":
        requireRule(a.minutes >= 1, "INVALID_TIME", "等待至少 1 分钟");
        cost = a.minutes;
        text = `停留了 ${cost} 分钟`;
        break;
      case "interact":
      case "gather": {
        const obj = findObject(w, a.id);
        requireRule(
          distance(obj, w.player) <= 1,
          "OUT_OF_RANGE",
          "请先走近物件",
        );
        if (a.name === "gather") {
          requireRule(
            obj.kind in items.spots,
            "NOT_RESOURCE",
            "不能采集这种物件",
          );
          gained = obj.kind;
          cost = 5;
          w.regrow[obj.id] =
            c.minutes + cost + (obj.kind === "mushroom" ? 2880 : 1440);
          text = `采集了${names[obj.kind]}`;
        } else {
          text =
            obj.kind === "sign"
              ? "路牌：北往森林，东去灯塔，南至海滩"
              : `查看了${names[obj.kind]}（${key(obj)}）`;
          cost = 1;
        }
        break;
      }
      case "fish": {
        requireRule(bag.rod > 0, "MISSING_ROD", "需要钓鱼竿");
        requireRule(
          canFish(w.player),
          "NOT_FISHING_SPOT",
          "需要站在海滩临水一格",
        );
        cost = 20;
        if (random(c) >= items.missChance)
          gained = items.fish[Math.floor(random(c) * items.fish.length)];
        text = gained ? `钓到了${names[gained]}` : "这次没有鱼上钩";
        break;
      }
    }
    if (
      (a.name === "move_to" && cost > 0) ||
      (a.name === "fish" && w.seatId !== pierSeat.id) ||
      [
        "enter",
        "plant",
        "water",
        "harvest",
        "place_object",
        "remove_object",
        "gather",
      ].includes(a.name)
    )
      w.seatId = null;
    if (gained) bag[gained] = (bag[gained] ?? 0) + 1;
    let rained = false;
    advance(c, cost, (weather, span) => {
      exposure(s, weather, span, a.name === "warm");
      if (weather === "小雨") rained = true;
    });
    if (a.name === "sunset") {
      const sky =
        c.weather === "小雨"
          ? "细雨遮住了晚霞，海面泛起一层灰蓝"
          : clockView(c.minutes).phase === "夜晚"
            ? "暮色沉入海面，天已经黑了"
            : c.weather === "多云"
              ? "云层下的晚霞只剩一抹淡粉"
              : "金红的晚霞映在海面上，波光一路铺到岸边";
      text = `在海边看了 ${cost} 分钟，${sky}`;
    }
    if (cost > 0 && (rained || c.weather === "小雨")) rainGarden(w);
    if (a.name === "exit") s.room = null;
    for (const [id, at] of Object.entries(w.regrow))
      if (at <= c.minutes) delete w.regrow[id];
  }
  const event: Entry = {
    revision: ++w.revision,
    minutes: c.minutes,
    action: a.name,
    text,
    at: w.shelter.room ?? w.player,
    cost,
    path,
  };
  w.log = [...w.log.slice(-99), event];
  return { world: w, event, gained };
}
