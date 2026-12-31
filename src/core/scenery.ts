import {
  act,
  canFish,
  currentSeat,
  resources,
  view,
  names,
  type World,
} from "./game";
import { zone } from "./areas";
import { distance, labels, neighbors, props, tile, type Point } from "./map";
import { outing, type Intent } from "./outing";
import { requireRule } from "./movement";

import { appearance, encounters } from "./encounters";
export const sightChance = 0.15;
export const attention = {
  travel: 0.78,
  fish: 0.4,
  rest: 0.9,
  stillChance: 0.24,
  cooldown: 120,
};

// 只给岛主保存未被注意到的画面。原动作文字、物品和耗时始终保持不变。
export function visibleEvent(event: World["log"][number]) {
  const { unseen, encounterStep, encounter, ...facts } = event;
  return !unseen && encounter ? { ...facts, encounter } : facts;
}
function cooling(w: World) {
  const recent = w.log.findLast((e) => e.action === "sight" || e.encounter);
  return !!recent && w.clock.minutes - recent.minutes < attention.cooldown;
}
export function stationary(
  initial: World,
  plan: Journey,
  roll: () => number,
  allowWatch: boolean,
) {
  const e = plan.world.log.at(-1);
  if (
    plan.world.shelter.room ||
    !plan.steps ||
    !e ||
    e.encounter ||
    !(
      e.action === "fish" ||
      e.action === "sunset" ||
      (e.action === "wait" && e.cost >= 15)
    ) ||
    cooling(initial)
  )
    return plan;
  const draw = roll();
  if (draw >= attention.stillChance) return plan;
  // 跨区坐在海滩椅上时按椅边景物抽取，不改变存档站点或钓点。
  const seat = currentSeat(plan.world);
  const scene =
    seat && zone(seat) === "beach" && zone(plan.world.player) !== "beach"
      ? { ...plan.world, player: { x: seat.x, y: seat.y } }
      : plan.world;
  const special = appearance(scene, draw / attention.stillChance, true);
  if (!special) return plan;
  e.encounter = special;
  if (roll() >= (e.action === "fish" ? attention.fish : attention.rest)) {
    e.unseen = true;
    return plan;
  }
  const [, title, detail] = encounters[special.kind];
  e.text += ` · ${title}`;
  plan.summary += ` · ${title}`;
  if (allowWatch) {
    plan.sight = { title, detail, watched: false };
    plan.summary += " 可停下看(watch)，也可另作打算。";
  }
  return plan;
}
const minWalk = 12;
export type Sight = {
  intent?: Intent;
  title: string;
  detail: string;
  watched: boolean;
  localCatch?: number;
};
export function options(sight: Sight) {
  return [
    ...(sight.watched ? [] : ["watch"]),
    ...(sight.localCatch ? ["fish_here"] : []),
    ...(sight.intent ? ["continue"] : []),
  ];
}
function prompt(sight: Sight) {
  if (!sight.intent) return "";
  const watch = sight.watched ? "" : "看一看(watch) / ";
  const fish = sight.localCatch
    ? `就地钓${sight.localCatch}次(fish_here) / `
    : "";
  return (
    watch +
    fish +
    (sight.intent.goal === "fish" ? "去原钓点" : "继续走") +
    "(continue)"
  );
}
export type Journey = ReturnType<typeof outing> & { sight?: Sight };

// 景物取自停步时的世界，不调用模型，也不消耗天气、鱼获的随机序列。
function scenery(w: World, intent: Intent): Sight {
  const v = view(w),
    p = w.player;
  const rain = v.weather === "小雨",
    night = v.phase === "夜晚",
    sun = v.weather === "晴天" && !night;
  const near = (o: Point) => distance(p, o) <= 4;
  const object = resources(w)
    .filter(near)
    .sort((a, b) => distance(p, a) - distance(p, b))[0];
  const trees = props.filter(
    (o) => near(o) && ["pine", "tree"].includes(o.kind),
  );
  const tower = props.find((o) => o.kind === "tower");
  const water = neighbors(p).some(
    (o) => tile(o) === "~" || neighbors(o).some((q) => tile(q) === "~"),
  );
  let title: string, detail: string;
  if (tower && distance(p, tower) <= 7) {
    title = night ? "灯塔的光扫过海岸。" : "树梢上方露出了灯塔的红顶。";
    detail = night
      ? "光束掠过岩石，又缓缓转回海面。"
      : "白色塔身上有一道红色的横纹，塔脚旁散着几块礁石。";
  } else if (water) {
    title = rain
      ? "雨点在浅海里敲出一圈圈细纹。"
      : night
        ? "暗蓝的海面上浮着一线白浪。"
        : "浅滩上的浪花正一层层退下去。";
    detail = rain
      ? "前一圈波纹还没散开，下一滴雨又落在了里面。"
      : "水退回去，沙面留下了一道弯弯的湿痕。";
  } else if (object) {
    const dir =
      Math.abs(object.x - p.x) > Math.abs(object.y - p.y)
        ? object.x > p.x
          ? "东"
          : "西"
        : object.y > p.y
          ? "南"
          : "北";
    title = `${distance(p, object) === 0 ? "脚边" : dir + "边不远处"}有${names[object.kind]}。`;
    const details: Record<string, string> = {
      flower: "一阵风拂过，花瓣轻轻碰在一起。",
      mushroom: "低头能看见菌盖的边沿，下面藏着一截短短的柄。",
      berry: "叶子底下露出几颗圆润的果子。",
      shell: "细细的纹路从壳尖一直散到边缘。",
      glass: "边角已经磨圆了，薄的地方微微透亮。",
      wood: "木头上的纹路打了个旋，凹处还嵌着沙。",
      stone: "石头一侧有一道浅色的纹路。",
      branch: "枝条末端分出两个细小的叉。",
    };
    detail =
      details[object.kind] ?? `靠近地面能看清${names[object.kind]}的轮廓。`;
  } else if (trees.length) {
    title = rain
      ? "雨水正从树梢一滴滴落下。"
      : sun
        ? "几块日光从树叶的缝隙漏了下来。"
        : "树冠在风里轻轻晃动。";
    detail = rain
      ? "一滴水顺着枝头滑下，落在下面的叶片上。"
      : sun
        ? "风一吹，地上的光斑就挪了位置。"
        : "近处的枝叶先动，接着是更远一些的树梢。";
  } else if (tile(p) === "s") {
    title = "一阵风把细沙吹成浅浅的波纹。";
    detail = "沙纹一条挨着一条，在低洼处慢慢消失。";
  } else if (tile(p) === "=") {
    title = "小径边缘长着一圈细草。";
    detail = "几片草叶长过了路沿，叶尖几乎贴到地面。";
  } else {
    title = rain
      ? "草叶上挂着细小的雨珠。"
      : sun && v.phase === "黄昏"
        ? "夕阳把草地染成了浅金色。"
        : night
          ? "夜风在草地上推开一道暗纹。"
          : "风从草地上掠过，草尖起了一阵小浪。";
    detail = rain
      ? "两滴水慢慢并成一滴，沿着叶脉滑了下去。"
      : "先是脚边的草弯下去，随后那道波纹越过了远处的草丛。";
  }
  return {
    intent,
    title: `${labels[v.area]} · ${v.time}　${title}`,
    detail,
    watched: false,
  };
}

// 先以副本预验全程，只在首段长途抽一次。余量要能负担分段移动、观看及两次回复。
export function travel(
  w: World,
  intent: Intent,
  actions: number,
  calls: number,
  roll: () => number,
): Journey {
  // 从屋内去码头时，先在副本上出门；只对户外路段抽样，失败不提交出门。
  if (w.shelter.room && intent.goal === "harbor") {
    const exit = outing(w, { goal: "exit" }, actions);
    const trip = travel(exit.world, intent, actions - exit.steps, calls, roll);
    return { ...trip, steps: exit.steps + trip.steps };
  }
  const full = outing(w, intent, actions);
  if (w.shelter.room || full.world.shelter.room || cooling(w)) return full;
  const path = full.steps ? full.world.log.at(-full.steps)?.path : undefined;
  if (!path || path.length < minWalk)
    return stationary(w, full, roll, actions > full.steps && calls >= 1);
  if (
    !full.steps ||
    !path ||
    path.length < minWalk ||
    actions < full.steps + 2 ||
    calls < 2
  )
    return full;
  const draw = roll();
  if (draw >= sightChance) return full;
  // 避开起点、终点；优先选附近有真实物件的路段。
  // 保留临水停步点，让住客决定是否改变原定钓点。
  const middle = path.slice(3, -3),
    candidates = [
      ...resources(w),
      ...props.filter((o) => ["tree", "pine", "tower"].includes(o.kind)),
    ];
  if (!middle.length) return full;
  const scenic = middle.filter(
    (p) => canFish(p) || candidates.some((o) => distance(p, o) <= 3),
  );
  const choices = scenic.length ? scenic : middle;
  const selection = choices.length * (draw / sightChance);
  const target = choices[Math.floor(selection)];
  const { world, event } = act(w, { name: "move_to", target });
  const sight = scenery(world, intent);
  const special = appearance(world, selection % 1);
  if (special) {
    if (roll() >= attention.travel) {
      const move = full.world.log.at(-full.steps)!;
      move.encounter = special;
      move.unseen = true;
      move.encounterStep = path.indexOf(target);
      return full;
    }
    const [, title, detail] = encounters[special.kind],
      v = view(world);
    sight.title = `${labels[v.area]} · ${v.time}　${title}`;
    sight.detail = detail;
    event.encounter = special;
  }
  if (canFish(world.player) && world.inventory.rod > 0)
    sight.localCatch = intent.goal === "fish" ? intent.count : 1;
  event.action = "sight";
  event.text = `途中停步：${sight.title}`;
  return {
    world,
    steps: 1,
    sight,
    summary: sight.title + " " + prompt(sight),
  };
}

export function decide(
  w: World,
  sight: Sight,
  choice: "watch" | "continue" | "fish_here",
  budget: number,
): Journey {
  if (choice === "continue") {
    requireRule(
      sight.intent,
      "ALREADY_FINISHED",
      "这次活动已经完成，不会重复执行",
    );
    return outing(w, sight.intent, budget, "original");
  }
  if (choice === "fish_here") {
    requireRule(
      sight.localCatch && canFish(w.player),
      "NOT_FISHING_SPOT",
      "这里不能就地垂钓",
    );
    const result = outing(w, { goal: "fish", count: sight.localCatch }, budget);
    return { ...result, summary: `就地${result.summary}` };
  }
  requireRule(
    !sight.watched,
    "ALREADY_WATCHED",
    "已经看过了，可以继续走或改变主意",
  );
  requireRule(budget >= 1, "BUDGET_EXHAUSTED", "行动预算不足");
  const { world, event } = act(w, { name: "wait", minutes: 5 });
  event.action = "watch";
  event.text = `停留了 5 分钟。${sight.detail}`;
  return {
    world,
    steps: 1,
    sight: sight.intent ? { ...sight, watched: true } : undefined,
    summary: `${sight.detail} 停留了5分钟。${prompt({ ...sight, watched: true })}`,
  };
}
