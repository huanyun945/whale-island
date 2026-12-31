import { distance, props, tile, W, H, onPier, type Point } from "./map";
import { resources, view, type World } from "./game";

export const encounters = {
  fish_jump: [
    "跃出浪尖",
    "海面上忽然跳起一尾小鱼。",
    "银色的鱼身闪了一下，落水的地方荡开一圈细纹。",
  ],
  sparrow: [
    "篱笆来客",
    "一只小鸟落在院子里的篱笆上。",
    "它歪头听了听，沿着木栏跳了两步。",
  ],
  gull: [
    "椅旁海鸟",
    "海鸟收起翅膀，落在木椅旁。",
    "它低头梳了梳翅羽，脚边的沙子留下几枚小爪印。",
  ],
  sail: [
    "远帆慢行",
    "灯塔外的海面上，有一片白帆。",
    "风把帆吹得鼓了起来，船尾留下一小段白色的航迹。",
  ],
  butterfly: [
    "花间来客",
    "一只橘色蝴蝶停在野花上。",
    "花茎微微一弯。它合上翅膀，过了一会儿又朝花丛深处飞去。",
  ],
  whale: [
    "远海鲸影",
    "海面鼓起一道弧线，鲸背露出了水面。",
    "一束水雾散开，尾鳍翻过浪尖。等海面静下来，只剩两道长长的波纹。",
  ],
  rainbow: [
    "雨后的虹",
    "雨刚停，天边浮起一道浅浅的虹。",
    "最先亮起来的是外沿的红色。云缝慢慢合上，虹的一端也跟着淡了。",
  ],
  fireflies: [
    "林间微光",
    "树下有几粒黄绿色的小光点，忽明忽暗。",
    "一只萤火虫慢慢升过草尖，另一只隔着树干闪了两下。",
  ],
  meteor: [
    "一瞬星光",
    "晴朗的夜空划过一道银光。",
    "流星的尾迹细得像一根线，亮了一瞬，就隐进夜色里。",
  ],
  rare_shell: [
    "晨光彩贝",
    "沙滩上一枚贝壳泛着粉色的光。",
    "壳面一层层细纹映着晨光，边缘从浅粉变成了青蓝。",
  ],
  leaf: [
    "落叶发饰",
    "一片叶子打着旋，落在了头顶。",
    "叶尖在发梢颤了颤，下一阵风又把它轻轻托了起来。",
  ],
} as const;
export type EncounterKind = keyof typeof encounters;
export type Appearance = Point & { kind: EncounterKind };

// 寻找真正的开阔水面，避免鲸背穿过岸边。优先避开画面下方的工具栏。
function openWater(p: Point) {
  return tile(p) === "~" && !onPier(p);
}
function offshore(p: Point) {
  for (const [dx, dy] of [
    [0, -4],
    [-4, 0],
    [4, 0],
    [-3, 3],
    [3, 3],
    [0, 3],
    [0, 4],
  ]) {
    const x = p.x + dx,
      y = p.y + dy;
    if (x < 1 || x >= W - 1 || y < 1 || y >= H - 1) continue;
    if (
      [-1, 0, 1].every((i) =>
        [-1, 0, 1].every((j) => openWater({ x: x + i, y: y + j })),
      )
    )
      return { x, y };
  }
}

// 使用一次见闻抽签内的余数，互斥筛选，未命中回到普通风景。
export function appearance(
  w: World,
  sample: number,
  still = false,
): Appearance | undefined {
  const v = view(w),
    p = w.player,
    night = v.phase === "夜晚",
    clear = v.weather === "晴天";
  const nearby = resources(w).filter(
    (o) => distance(o, p) > 0 && distance(o, p) <= 3,
  );
  const options: { kind: EncounterKind; weight: number; at: Point }[] = [];
  const add = (kind: EncounterKind, weight: number, at: Point = p) =>
    options.push({ kind, weight, at });
  if (
    clear &&
    !night &&
    w.clock.clearedAt !== undefined &&
    w.clock.minutes >= w.clock.clearedAt &&
    w.clock.minutes - w.clock.clearedAt <= 60
  )
    add("rainbow", 0.42);
  if (v.area === "beach") {
    const sea = offshore(p);
    if (sea) add("whale", 0.04, sea);
    const shell = nearby.find((o) => o.kind === "shell");
    if (shell && v.phase === "清晨") add("rare_shell", 0.32, shell);
  }
  if (v.area === "forest") {
    if (night && v.weather !== "小雨") add("fireflies", 0.54);
    if (
      props.some(
        (o) => distance(o, p) <= 4 && (o.kind === "pine" || o.kind === "tree"),
      )
    )
      add("leaf", 0.23);
  }
  if (clear && night) add("meteor", 0.12);
  if (clear && !night && v.area === "meadow") {
    const flower = nearby.find((o) => o.kind === "flower");
    if (flower) add("butterfly", 0.46, flower);
  }
  if (still) {
    const chair = w.placed.find(
      (o) => o.kind === "chair" && distance(o, p) <= 3,
    );
    if (v.area === "beach" && chair && !night) add("gull", 0.25, chair);
    const fence = props.find((o) => o.kind === "fence" && distance(o, p) <= 4);
    if (v.area === "home" && fence && !night && v.weather !== "小雨")
      add("sparrow", 0.45, fence);
    if (v.area === "beach" || v.area === "tower") {
      const sea =
        offshore(p) ??
        (v.area === "tower"
          ? [6, 7, 8, 9, 10, 11, 12]
              .map((dx) => ({ x: p.x + dx, y: p.y }))
              .find(
                (q) =>
                  q.x < W - 1 &&
                  [-1, 0, 1].every((dx) => openWater({ x: q.x + dx, y: q.y })),
              )
          : undefined);
      if (sea && v.area === "tower" && !night) add("sail", 0.45, sea);
      if (sea && v.area === "beach") add("fish_jump", 0.22, sea);
    }
  }
  for (const { kind, weight, at } of options) {
    if (sample < weight) return { kind, x: at.x, y: at.y };
    sample -= weight;
  }
}
