import {
  act,
  canFish,
  canSeeSea,
  currentSeat,
  findObject,
  names,
  resources,
  view,
  validSite,
  type Action,
  type World,
  type Furniture,
} from "./game";
import {
  distance,
  harbor,
  onPier,
  pierEntry,
  pierSeat,
  labels,
  neighbors,
  props,
  stops,
  W,
  H,
  type Zone,
} from "./map";
import { zone } from "./areas";
import { requireRule } from "./movement";

import { gardenView, type Crop } from "./garden";
import { atCloset, closet, type HomeGoal } from "./cottage";
export type Intent =
  | { goal: "mailbox" | "stand" | "sunset" | "closet" | "harbor" }
  | { goal: "approach" | "examine" | "pick" | "retrieve" | "seat"; id: string }
  | { goal: "approach"; x: number; y: number }
  | { goal: "place_at"; item: Furniture; x: number; y: number }
  | { goal: "umbrella"; open: boolean }
  | { goal: "enter" | HomeGoal }
  | { goal: "indoor_move"; x: number; y: number }
  | { goal: "plant"; crop: Crop; plot?: string }
  | { goal: "water" | "harvest"; plot?: string }
  | { goal: "fish"; count: number }
  | { goal: "gather"; count: number; item?: string; area?: Zone }
  | { goal: "walk"; area: Zone }
  | { goal: "rest"; minutes: number; area?: Zone }
  | { goal: "place"; item: Furniture; area?: Zone };

export function glance(w: World) {
  const v = view(w);
  const condition = `${v.wet} · ${v.feel}`;
  if (v.room)
    return `第${v.day}天 ${v.time} 屋内(${v.room.x},${v.room.y}) 窗外${v.weather} · ${condition}${v.paused ? " · 已暂停" : ""}`;
  const nearby = new Set(
    resources(w)
      .filter((o) => distance(o, w.player) <= 6)
      .map((o) => names[o.kind]),
  );
  const chair = w.placed.find(
    (o) => o.kind === "chair" && distance(o, w.player) <= 6,
  );
  const posture = v.seat
    ? v.seat.id === pierSeat.id
      ? " · 坐在码头边"
      : " · 坐在木椅上"
    : chair
      ? ` · 木椅(${chair.id})可坐`
      : "";
  const pier =
    !v.seat && distance(w.player, pierSeat) <= 5
      ? ` · 码头尽头(${pierSeat.id})可坐`
      : "";
  const sunset =
    !v.paused && v.phase !== "夜晚" && canSeeSea(w) ? " · 可等晚霞" : "";
  return `第${v.day}天 ${v.time} ${onPier(w.player) ? "潮汐码头" : labels[v.area]} ${v.weather}${posture}${pier}${sunset}${v.umbrella ? " · 撑伞" : ""}${w.shelter.damp || v.feel !== "舒适" ? " · " + condition : ""}${v.paused ? " · 已暂停" : ""}${v.canFish ? " · 可钓鱼" : ""}${nearby.size ? " · 附近有" + [...nearby].join("、") : ""}`;
}

// 只在副本上执行。整次意图通过规则、预算和期限检查后，调用方一次提交。
export function outing(
  initial: World,
  intent: Intent,
  budget: number,
  fishingSpot: "nearest" | "original" = "nearest",
) {
  let w = initial,
    attempts = 0;
  const gained = new Map<string, number>();
  requireRule(!w.clock.paused, "WORLD_PAUSED", "世界已暂停");
  const move = (area: Zone) => {
    if (distance(w.player, stops[area]))
      step({ name: "move_to", target: area });
  };
  function step(action: Action) {
    requireRule(
      w.revision - initial.revision < budget,
      "BUDGET_EXHAUSTED",
      "本次安排超出剩余行动数，请缩短行程",
    );
    const result = act(w, action);
    w = result.world;
    if (result.gained)
      gained.set(result.gained, (gained.get(result.gained) ?? 0) + 1);
  }
  function approach(id: string) {
    const obj = findObject(w, id);
    if (distance(w.player, obj) > 1) step({ name: "move_to", target: { id } });
    return obj;
  }
  let summary = "";
  if (w.shelter.room && (intent.goal === "mailbox" || intent.goal === "harbor"))
    step({ name: "exit" });
  if (w.shelter.room)
    requireRule(
      [
        "indoor_move",
        "exit",
        "sit",
        "warm",
        "window",
        "nap",
        "closet",
      ].includes(intent.goal) ||
        (intent.goal === "rest" && !intent.area),
      "INDOORS",
      "请先出门",
    );
  switch (intent.goal) {
    case "harbor":
      requireRule(
        !w.placed.some((p) => !distance(p, pierEntry)),
        "PATH_NOT_FOUND",
        "旧家具挡住码头入口，请先收回入口的家具",
      );
      if (distance(w.player, harbor)) step({ name: "move_to", target: harbor });
      summary = "抵达灯塔东侧的潮汐码头，木桩间挂着风铃。航线尚未开放";
      break;
    case "closet":
      if (!w.shelter.room) {
        move("home");
        step({ name: "enter" });
      }
      if (!atCloset(w.shelter.room)) {
        step({ name: "indoor_move", x: closet.x, y: closet.y });
        w.log.at(-1)!.text = "走到衣柜旁";
      }
      summary = "已到衣柜旁，可用 avatar dress 换衣";
      break;
    case "mailbox":
      approach(props.find((o) => o.kind === "mailbox")!.id);
      summary = "已到门口信箱旁";
      break;
    case "approach":
      if ("id" in intent) {
        const obj = approach(intent.id);
        summary = `已走近${names[obj.kind]}`;
      } else {
        const { x, y } = intent;
        requireRule(
          Number.isInteger(x) &&
            Number.isInteger(y) &&
            x >= 0 &&
            x < W &&
            y >= 0 &&
            y < H,
          "INVALID_PARAMS",
          "坐标超出岛屿范围",
        );
        if (distance(w.player, intent))
          step({ name: "move_to", target: { x, y } });
        summary = `抵达(${x},${y})`;
      }
      break;
    case "examine":
    case "pick":
    case "retrieve":
    case "seat": {
      approach(intent.id);
      const actions = {
        examine: "interact",
        pick: "gather",
        retrieve: "remove_object",
        seat: "seat",
      } as const;
      step({ name: actions[intent.goal], id: intent.id });
      summary = intent.goal === "pick" ? "采集" : w.log.at(-1)!.text;
      break;
    }
    case "place_at":
      step({
        name: "place_object",
        item: intent.item,
        x: intent.x,
        y: intent.y,
      });
      summary = w.log.at(-1)!.text;
      break;
    case "enter":
      move("home");
      step({ name: "enter" });
      summary = w.log.at(-1)!.text;
      break;
    case "stand":
    case "sunset":
    case "exit":
    case "warm":
    case "window":
    case "sit":
    case "nap":
      step({ name: intent.goal });
      summary = w.log.at(-1)!.text;
      break;
    case "umbrella":
      step({ name: "umbrella", open: intent.open });
      summary = w.log.at(-1)!.text;
      break;
    case "indoor_move":
      step({ name: "indoor_move", x: intent.x, y: intent.y });
      summary = w.log.at(-1)!.text;
      break;
    case "plant":
    case "water":
    case "harvest": {
      const p = gardenView(w).find((p) =>
        intent.plot
          ? p.id === intent.plot
          : intent.goal === "plant"
            ? p.stage === "empty"
            : intent.goal === "harvest"
              ? p.stage === "ripe"
              : p.crop && !p.watered && p.stage !== "ripe",
      );
      requireRule(p, "NO_PLOT", "没有符合条件的菜地");
      if (distance(p, w.player) > 1)
        step({ name: "move_to", target: { x: p.x, y: p.y } });
      step(
        intent.goal === "plant"
          ? { name: "plant", plot: p.id, crop: intent.crop }
          : { name: intent.goal, plot: p.id },
      );
      summary = w.log.at(-1)!.text;
      break;
    }
    case "fish":
      if (fishingSpot === "original" || !canFish(w.player)) move("beach");
      for (let i = 0; i < intent.count; i++) step({ name: "fish" });
      summary = `抛竿${intent.count}次`;
      if (!gained.size) summary += "，没有鱼上钩";
      break;
    case "gather": {
      for (; attempts < intent.count; attempts++) {
        const target = resources(w)
          .filter(
            (o) =>
              (!intent.item || o.kind === intent.item) &&
              (!intent.area || zone(o) === intent.area),
          )
          .sort((a, b) => distance(w.player, a) - distance(w.player, b))[0];
        if (!target) break;
        if (distance(w.player, target) > 1)
          step({ name: "move_to", target: { id: target.id } });
        step({ name: "gather", id: target.id });
      }
      requireRule(attempts > 0, "OBJECT_NOT_FOUND", "没有符合条件的可采集物");
      summary = `采集${attempts}次${attempts < intent.count ? "，该范围内已无目标" : ""}`;
      break;
    }
    case "walk":
      move(intent.area);
      summary = `抵达${labels[intent.area]}`;
      break;
    case "rest": {
      const seat = currentSeat(w);
      if (
        intent.area &&
        !(
          seat &&
          (zone(seat) === intent.area || zone(w.player) === intent.area)
        )
      )
        move(intent.area);
      step({ name: "wait", minutes: intent.minutes });
      summary = `停留${intent.minutes}分钟`;
      break;
    }
    case "place": {
      if (intent.area) move(intent.area);
      const p = neighbors(w.player).find((p) => validSite(w, p));
      requireRule(p, "INVALID_PLACEMENT", "落脚点附近没有空位");
      step({ name: "place_object", item: intent.item, ...p });
      summary = w.log.at(-1)!.text;
      break;
    }
  }
  const loot = [...gained].map(([item, n]) => `${names[item]}×${n}`).join("、");
  return {
    world: w,
    steps: w.revision - initial.revision,
    summary: `${summary}${loot ? "：" + loot : ""}。${glance(w)}`,
  };
}
