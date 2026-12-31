import type { World } from "./game";
import { distance, type Point } from "./map";
import { requireRule } from "./movement";

export const plots: (Point & { id: string })[] = [
  { x: 23, y: 32, id: "plot-23-32" },
  { x: 24, y: 32, id: "plot-24-32" },
  { x: 23, y: 33, id: "plot-23-33" },
  { x: 24, y: 33, id: "plot-24-33" },
];
export const cropNames = { radish: "萝卜", tomato: "番茄", flower: "野花" };
export type Crop = keyof typeof cropNames;
export type Garden = Record<
  string,
  { crop: Crop; plantedAt: number; readyAt: number; watered: boolean }
>;
export type GardenAction =
  | { name: "plant"; plot: string; crop: Crop }
  | { name: "water" | "harvest"; plot: string };

type PlotView = Point & {
  id: string;
  crop?: Crop;
  stage: "empty" | "seed" | "sprout" | "ripe";
  watered?: boolean;
  remaining?: number;
};
const growth: Record<Crop, number> = { radish: 120, tomato: 240, flower: 180 };

// 旧存档中的家具优先；收回后原地显露菜畦。
function visiblePlots(w: World) {
  return plots.filter((p) => !w.placed.some((o) => distance(o, p) === 0));
}

export function gardenView(w: World): PlotView[] {
  const now = w.clock.minutes;
  return visiblePlots(w).map((p) => {
    const plant = w.garden[p.id];
    if (!plant) return { ...p, stage: "empty" };
    const { crop, plantedAt, readyAt, watered } = plant;
    const remaining = Math.max(0, readyAt - now);
    const stage = !remaining
      ? "ripe"
      : (now - plantedAt) * 3 >= readyAt - plantedAt
        ? "sprout"
        : "seed";
    return { ...p, crop, stage, watered, remaining };
  });
}

// 雨水和手动浇水共用一次加速；临近成熟时，最多提前至当前世界时刻。
function water(plant: Garden[string], now: number) {
  plant.readyAt = Math.max(now, plant.readyAt - growth[plant.crop] / 3);
  plant.watered = true;
}

export function rainGarden(w: World): void {
  for (const p of visiblePlots(w)) {
    const plant = w.garden[p.id];
    if (plant && !plant.watered && plant.readyAt > w.clock.minutes)
      water(plant, w.clock.minutes);
  }
}

export function tend(
  w: World,
  a: GardenAction,
): { text: string; cost: number; gained: string | null } {
  const plot = visiblePlots(w).find((p) => p.id === a.plot);
  requireRule(plot, "PLOT_NOT_FOUND", "没有这块可用的菜地");
  requireRule(distance(w.player, plot) <= 1, "OUT_OF_RANGE", "请先走到菜地旁");
  const plant = w.garden[plot.id],
    now = w.clock.minutes,
    cost = 5;
  if (a.name === "plant") {
    requireRule(
      Object.hasOwn(cropNames, a.crop),
      "INVALID_CROP",
      "没有这种种子",
    );
    requireRule(!plant, "PLOT_OCCUPIED", "这块菜地已经种过了");
    const plantedAt = now + cost;
    w.garden[plot.id] = {
      crop: a.crop,
      plantedAt,
      readyAt: plantedAt + growth[a.crop],
      watered: false,
    };
    return { text: `播下了${cropNames[a.crop]}种子`, cost, gained: null };
  }
  requireRule(plant, "PLOT_EMPTY", "这块菜地还没有播种");
  const name = cropNames[plant.crop];
  if (a.name === "water") {
    requireRule(
      now < plant.readyAt,
      "ALREADY_RIPE",
      `${name}已成熟，可以收获了`,
    );
    requireRule(!plant.watered, "ALREADY_WATERED", "这块菜地已经浇过水了");
    water(plant, now);
    return { text: `给${name}浇了水`, cost, gained: null };
  }
  requireRule(now >= plant.readyAt, "NOT_RIPE", `${name}还没成熟`);
  delete w.garden[plot.id];
  return { text: `收获了${name}`, cost, gained: plant.crop };
}
