import { expect, test } from "vitest";
import { act, fresh, spots, validSite } from "../src/core/game";
import { gardenView, plots, type Crop } from "../src/core/garden";
import { distance, key, stops, tile } from "../src/core/map";
import { walkable } from "../src/core/movement";
import { drawPlot, drawProduce } from "../src/client/gardenArt";

const { id: plot, x, y } = plots[0];
const plant = (crop: Crop) => ({ name: "plant", crop, plot }) as const;
const water = { name: "water", plot } as const;
const harvest = { name: "harvest", plot } as const;
const atGarden = () =>
  act(fresh(), { name: "move_to", target: { x, y } }).world;

test("菜地在可通行的草地上，不占资源、地标和现有摆放示例", () => {
  const w = fresh();
  const reserved = new Set([
    ...spots.map(key),
    ...Object.values(stops).map(key),
    "29,30",
    "27,33",
    "26,34",
  ]);
  expect(new Set(plots.map(key)).size).toBe(plots.length);
  expect(new Set(plots.map((p) => p.id)).size).toBe(plots.length);
  for (const p of plots) {
    expect(tile(p)).toBe("g");
    expect(walkable(p, new Set())).toBe(true);
    expect(reserved.has(key(p))).toBe(false);
    w.player = plots.find((q) => distance(p, q) === 1)!;
    expect(validSite(w, p)).toBe(false);
  }
});

test("旧家具保留原位并隐藏该格，收回后可从相邻格播种", () => {
  const w = fresh();
  w.player = { x: x + 1, y };
  w.inventory.chair--;
  w.placed.push({ id: "placed-1", kind: "chair", x, y });
  expect(gardenView(w).map((p) => p.id)).not.toContain(plot);
  expect(() => act(w, plant("tomato"))).toThrow("可用的菜地");
  expect(w.placed[0]).toMatchObject({ x, y });
  const next = act(w, { name: "remove_object", id: "placed-1" }).world;
  expect(gardenView(next)[0]).toMatchObject({ id: plot, stage: "empty" });
  expect(act(next, plant("tomato")).world.garden[plot].crop).toBe("tomato");
});

test("不能远程操作、覆盖作物或提前收获；暂停和只读查询不推进生长", () => {
  expect(() => act(fresh(), plant("flower"))).toThrow("走到菜地旁");
  const w = atGarden();
  expect(() => act(w, { ...water, plot: "other" })).toThrow("可用的菜地");
  expect(() => act(w, water)).toThrow("还没有播种");
  expect(() => act(w, plant("berry" as Crop))).toThrow("没有这种种子");
  const next = act(w, plant("radish")).world;
  expect(w.garden).toEqual({});
  expect(next.inventory).toEqual(w.inventory);
  expect(next.garden[plot].plantedAt).toBe(next.clock.minutes);
  expect(() => act(next, plant("flower"))).toThrow("已经种过了");
  expect(() => act(next, harvest)).toThrow("还没成熟");
  const paused = act(next, { name: "pause_world" }).world;
  expect(() => act(paused, water)).toThrow("世界已暂停");
  const before = structuredClone(paused);
  expect(gardenView(paused)[0]).toMatchObject({
    stage: "seed",
    remaining: 120,
  });
  expect(paused).toEqual(before);
  const resumed = act(paused, { name: "resume_world" }).world;
  expect(gardenView(resumed)).toEqual(gardenView(next));
});

test.each(["radish", "tomato", "flower"] as const)(
  "%s 不浇水也会发芽成熟，不枯萎，仅收获一次后可复种",
  (crop) => {
    const w = atGarden();
    w.clock.nextWeather = w.clock.minutes + 300;
    const start = act(w, plant(crop)).world;
    const duration = gardenView(start)[0].remaining!;
    const sprout = act(start, { name: "wait", minutes: duration / 3 }).world;
    expect(gardenView(sprout)[0].stage).toBe("sprout");
    const ripe = act(sprout, {
      name: "wait",
      minutes: (duration * 2) / 3,
    }).world;
    expect(gardenView(ripe)[0]).toMatchObject({
      stage: "ripe",
      remaining: 0,
      watered: false,
    });
    expect(() => act(ripe, water)).toThrow("已成熟");
    const later = act(ripe, { name: "wait", minutes: 1440 }).world;
    expect(gardenView(later)).toEqual(gardenView(ripe));
    const { gained, world } = act(later, harvest);
    expect(gained).toBe(crop);
    expect(world.inventory).toEqual({ ...w.inventory, [crop]: 1 });
    expect(gardenView(world)[0].stage).toBe("empty");
    expect(() => act(world, harvest)).toThrow("还没有播种");
    const replanted = act(world, plant(crop)).world;
    expect(replanted.garden[plot].plantedAt).toBe(replanted.clock.minutes);
    expect(gardenView(replanted)[0].stage).toBe("seed");
  },
);

test("手动浇水和小雨共用一次加速；雨停、雨起所在行动都有效", () => {
  const start = act(atGarden(), plant("radish")).world;
  const wet = act(start, water).world;
  expect(wet.garden[plot].readyAt).toBe(start.garden[plot].readyAt - 40);
  expect(() => act(wet, water)).toThrow("已经浇过水");
  wet.clock.weather = "小雨";
  const rain = act(wet, { name: "wait", minutes: 1 }).world;
  expect(rain.garden).toEqual(wet.garden);
  for (const weather of ["小雨", "多云"] as const) {
    const w = atGarden();
    w.clock.weather = weather;
    w.clock.seed = 1;
    w.clock.nextWeather = w.clock.minutes + 1;
    const r = act(w, plant("radish")).world;
    expect(r.clock.weather).toBe(weather === "小雨" ? "晴天" : "小雨");
    expect(gardenView(r)[0]).toMatchObject({ watered: true, remaining: 80 });
    expect(() => act(r, water)).toThrow("已经浇过水");
  }
});

test("手动浇水只照顾一格，临近成熟的作物不会倒推成熟时间", () => {
  const a = act(atGarden(), plant("radish")).world;
  const neighbor = plots[1].id;
  const b = act(a, { ...plant("tomato"), plot: neighbor }).world;
  const late = act(b, { name: "wait", minutes: 110 }).world;
  const result = act(late, water).world;
  expect(result.garden[plot].readyAt).toBe(late.clock.minutes);
  expect(gardenView(result)[0].stage).toBe("ripe");
  expect(result.garden[neighbor]).toEqual(b.garden[neighbor]);
  result.clock.weather = "小雨";
  const rain = act(result, { name: "wait", minutes: 1 }).world;
  expect(rain.garden[neighbor].watered).toBe(true);
  expect(rain.garden[plot]).toEqual(result.garden[plot]);
});

test("菜圃不同阶段、湿土和收获物有独立画稿，不越格或污染绘图颜色", () => {
  const draw = (paint: (c: CanvasRenderingContext2D) => void) => {
    const pixels: string[] = [];
    const c = {
      fillStyle: "initial",
      fillRect(x: number, y: number, w: number, h: number) {
        if (x < 0 || y < 0 || x + w > 16 || y + h > 16) throw Error("越格");
        pixels.push(`${this.fillStyle}:${x},${y},${w},${h}`);
      },
    };
    paint(c as unknown as CanvasRenderingContext2D);
    expect(c.fillStyle).toBe("initial");
    expect(pixels.length).toBeGreaterThan(0);
    return pixels.join(";");
  };
  const frames: ReturnType<typeof gardenView> = [
    { ...plots[0], stage: "empty" },
    { ...plots[0], stage: "seed", crop: "radish" },
    { ...plots[0], stage: "sprout", crop: "radish" },
    { ...plots[0], stage: "sprout", crop: "radish", watered: true },
    { ...plots[0], stage: "ripe", crop: "radish" },
    { ...plots[0], stage: "ripe", crop: "tomato" },
    { ...plots[0], stage: "ripe", crop: "flower" },
  ];
  const art = frames.map((p) => draw((c) => drawPlot(c, p, 8, 8)));
  expect(new Set(art).size).toBe(frames.length);
  expect(draw((c) => drawProduce(c, "radish", 8, 9))).not.toEqual(
    draw((c) => drawProduce(c, "tomato", 8, 9)),
  );
});
