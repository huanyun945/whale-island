import { expect, test } from "vitest";
import { appearance, encounters } from "../src/core/encounters";
import { travel, decide, options } from "../src/core/scenery";
import { act, fresh, resources } from "../src/core/game";
import { advance } from "../src/core/clock";
import { stops, tile } from "../src/core/map";
import { storage } from "../src/server/store";
import { createIsland } from "../src/server/api";
import { connect, islandTool } from "../examples/agent";
import { sandbox } from "./sandbox";
import { drawEncounter } from "../src/client/encounterArt";

const trip = { goal: "fish", count: 3 } as const;

test("同一片风景：就地抛竿或去原钓点，不替住客决定", () => {
  const start = fresh(),
    stop = travel(start, trip, 30, 99, () => 0.12);
  const spot = stop.world.player;
  expect(spot).not.toEqual(stops.beach);
  expect(options(stop.sight!)).toEqual(["watch", "fish_here", "continue"]);
  const watched = decide(stop.world, stop.sight!, "watch", 29);
  expect(options(watched.sight!)).toEqual(["fish_here", "continue"]);
  for (const current of [stop, watched]) {
    const here = decide(current.world, current.sight!, "fish_here", 28),
      there = decide(current.world, current.sight!, "continue", 28);
    expect(here.world.player).toEqual(spot);
    expect(there.world.player).toEqual(stops.beach);
    expect(here.steps).toBe(3);
    expect(there.steps).toBe(4);
    expect(here.world.clock.minutes - current.world.clock.minutes).toBe(60);
    expect(here.world.log.slice(-3).every((e) => e.action === "fish")).toBe(
      true,
    );
    expect(here.sight).toBeUndefined();
    expect(there.sight).toBeUndefined();
  }
  const inland = travel(start, trip, 30, 99, () => 0);
  expect(() => decide(inland.world, inland.sight!, "fish_here", 28)).toThrow(
    "不能就地垂钓",
  );
  expect(() => decide(stop.world, stop.sight!, "fish_here", 2)).toThrow(
    "剩余行动数",
  );
});

test("七种见闻遵从实际天气、时间、地形与未采集资源", () => {
  const w = fresh();
  w.player = stops.meadow;
  expect(appearance(w, 0)?.kind).toBe("butterfly");
  w.clock.weather = "多云";
  expect(appearance(w, 0)).toBeUndefined();
  w.clock.weather = "晴天";
  w.player = stops.beach;
  const whale = appearance(w, 0)!;
  expect(whale.kind).toBe("whale");
  expect(tile(whale)).toBe("~");
  expect(appearance(w, 0.1)?.kind).toBe("rare_shell");
  for (const r of resources(w)) if (r.kind === "shell") w.regrow[r.id] = 4000;
  expect(appearance(w, 0.1)).toBeUndefined();
  w.player = { x: 32, y: 21 };
  expect(appearance(w, 0)?.kind).toBe("leaf");
  w.clock.minutes = 1250;
  expect(appearance(w, 0)?.kind).toBe("fireflies");
  w.player = stops.home;
  expect(appearance(w, 0)?.kind).toBe("meteor");
  w.clock.weather = "多云";
  expect(appearance(w, 0)).toBeUndefined();
  const a = fresh();
  a.clock.weather = "小雨";
  a.clock.seed = 1;
  advance(a.clock, 240);
  expect(a.clock.weather).toBe("晴天");
  expect(appearance(a, 0)?.kind).toBe("rainbow");
  advance(a.clock, 61);
  expect(appearance(a, 0)).toBeUndefined();
});

test("所有像素动画均有首帧和动态变化，不改变绘制环境", () => {
  for (const kind of Object.keys(encounters)) {
    const draw = (ms: number) => {
      const pixels: string[] = [];
      let saves = 0;
      const c = {
        fillStyle: "",
        save() {
          saves++;
        },
        restore() {
          saves--;
        },
        fillRect(...args: number[]) {
          expect(args.every(Number.isFinite)).toBe(true);
          pixels.push(`${this.fillStyle}:${args}`);
        },
      };
      drawEncounter(c as unknown as CanvasRenderingContext2D, kind, 75, 75, ms);
      expect(saves).toBe(0);
      return pixels.join(";");
    };
    expect(draw(0).length).toBeGreaterThan(20);
    expect(draw(0)).not.toEqual(draw(2530));
    expect(draw(0)).toEqual(draw(9600));
  }
});

test("HTTP 就地垂钓遵守预算、幂等，鲸影足迹可重载", async () => {
  const dir = sandbox(),
    { app, owner } = createIsland(dir, undefined, Date.now, () => 0.025);
  try {
    const port = Number(
      new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
    );
    const admin = connect(owner, port),
      call = connect((await admin("start_activity")).data.token, port),
      use = islandTool(call);
    const first = await use(trip);
    expect(first.choices).toContain("fish_here");
    expect(first.text).toContain("鲸背");
    const at = storage(dir).load();
    expect(at.log.at(-1)?.encounter?.kind).toBe("whale");
    const watch = await use({ goal: "watch" });
    expect(watch.choices).toContain("fish_here");
    const fish = () => call("play", { goal: "fish_here" }, "here"),
      r = await fish();
    expect(await fish()).toEqual(r);
    expect(r.activity.actions).toBe(25);
    expect(r.activity.choices).toBeUndefined();
    expect(storage(dir).load().player).toEqual(at.player);
    await expect(use({ goal: "continue" })).rejects.toMatchObject({
      code: "NO_SIGHT",
    });
  } finally {
    await app.close();
  }
});

test("旧 v1 存档不需天气历史，新档保留雨停时间且不重复计奖", () => {
  const s = storage(sandbox()),
    w = s.load();
  expect(w.clock.clearedAt).toBeUndefined();
  w.clock.weather = "小雨";
  w.clock.seed = 1;
  const next = act(w, { name: "wait", minutes: 240 }).world;
  s.commit(next);
  expect(s.load().clock.clearedAt).toBe(600);
  expect(s.load().inventory).toEqual(w.inventory);
});
