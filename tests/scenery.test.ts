import { expect, test } from "vitest";
import { sandbox } from "./sandbox";
import { createIsland } from "../src/server/api";
import { storage } from "../src/server/store";
import { connect, islandTool } from "../examples/agent";
import { fresh, act } from "../src/core/game";
import { stops } from "../src/core/map";
import { travel, decide } from "../src/core/scenery";
import { outing, type Intent } from "../src/core/outing";
const trip = { goal: "fish", count: 3 } as const;

test("每趟只判断一次；未触发、短途、调用或行动数紧张时不打断", () => {
  const w = fresh(),
    direct = outing(w, trip, 10);
  let rolls = 0;
  const normal = travel(w, trip, 10, 10, () => {
    rolls++;
    return 0.15;
  });
  expect(rolls).toBe(1);
  expect(normal).toEqual(direct);
  const never = () => {
    throw Error("不应抽取");
  };
  expect(travel(w, trip, 5, 10, never)).toEqual(direct);
  expect(travel(w, trip, 10, 1, never)).toEqual(direct);
  expect(
    travel(w, { goal: "rest", minutes: 5 }, 10, 10, never).sight,
  ).toBeUndefined();
  // 原地钓鱼允许在结算后看到风景，但不会产生未完成的续走行程。
  const still = travel(direct.world, trip, 10, 10, () => 0);
  expect(still.sight?.intent).toBeUndefined();
  expect(still.steps).toBe(3);
  const close = act(w, { name: "move_to", target: { x: 26, y: 34 } }).world;
  expect(
    travel(close, { goal: "walk", area: "home" }, 10, 10, never).sight,
  ).toBeUndefined();
});
test("路上实际停步，不提前抛竿；继续走与原行程的时间、鱼获和随机状态一致", () => {
  const w = fresh(),
    direct = outing(w, trip, 10),
    stop = travel(w, trip, 10, 10, () => 0.149);
  expect(stop.sight).toBeTruthy();
  expect(stop.steps).toBe(1);
  expect(stop.world.player).not.toEqual(stops.beach);
  expect(stop.world.player).not.toEqual(w.player);
  expect(stop.world.inventory).toEqual(w.inventory);
  expect(stop.world.log[0].action).toBe("sight");
  expect(stop.world.log[0].path!.at(-1)).toEqual(stop.world.player);
  const finish = decide(stop.world, stop.sight!, "continue", 9);
  expect(finish.world.clock).toEqual(direct.world.clock);
  expect(finish.world.inventory).toEqual(direct.world.inventory);
  expect(finish.world.player).toEqual(stops.beach);
  expect(
    travel(finish.world, { goal: "walk", area: "tower" }, 10, 10, () => 0)
      .sight,
  ).toBeUndefined();
});
test("沿岸的临水格不会截走原定钓点", () => {
  for (const player of Object.values(stops)) {
    const w = { ...fresh(), player },
      direct = outing(w, trip, 10).world;
    for (let i = 0; i < 15; i++) {
      const r = travel(w, trip, 10, 10, () => i / 100);
      const end = r.sight?.intent
        ? decide(r.world, r.sight, "continue", 9).world
        : r.world;
      expect(end.player).toEqual(direct.player);
      expect(end.clock).toEqual(direct.clock);
    }
  }
});
test("停步观看一次，原地五分钟；走路、停留、放置与采集不重复执行", () => {
  for (const intent of [
    { goal: "walk", area: "forest" },
    { goal: "rest", area: "tower", minutes: 30 },
    { goal: "place", area: "beach", item: "chair" },
    { goal: "gather", item: "shell", count: 2 },
  ] as Intent[]) {
    const w = fresh(),
      stop = travel(w, intent, 20, 10, () => 0);
    expect(stop.sight).toBeTruthy();
    const watched = decide(stop.world, stop.sight!, "watch", 19);
    expect(watched.world.player).toEqual(stop.world.player);
    expect(watched.world.clock.minutes - stop.world.clock.minutes).toBe(5);
    expect(() => decide(watched.world, watched.sight!, "watch", 18)).toThrow();
    const end = decide(watched.world, watched.sight!, "continue", 18),
      direct = outing(w, intent, 20);
    expect(end.world.inventory).toEqual(direct.world.inventory);
    expect(end.world.clock.minutes).toBe(direct.world.clock.minutes + 5);
  }
});
test("重启保留停步事实，不能跨会话续走；改做别的事也取消原行程", async () => {
  const root = sandbox();
  for (const restart of [false, true]) {
    const { app, owner } = createIsland(root, undefined, Date.now, () => 0);
    try {
      const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      );
      const admin = connect(owner, port),
        token = (await admin("start_activity")).data.token,
        call = connect(token, port);
      if (!restart) {
        expect((await call("play", trip)).activity.choices).toContain("watch");
        expect(
          (await call("play", { goal: "rest", minutes: 120 })).activity.choices,
        ).toBeUndefined();
        await expect(call("play", { goal: "continue" })).rejects.toMatchObject({
          code: "NO_SIGHT",
        });
        expect(
          (await call("play", { goal: "walk", area: "tower" })).activity
            .choices,
        ).toContain("watch");
      } else {
        const snapshot = (await admin("snapshot")).data;
        expect(snapshot.log.at(-1).action).toBe("sight");
        expect(
          snapshot.log.some((e: { action: string }) => e.action === "fish"),
        ).toBe(false);
        await expect(call("play", { goal: "continue" })).rejects.toMatchObject({
          code: "NO_SIGHT",
        });
      }
    } finally {
      await app.close();
    }
  }
});
test("本机 HTTP：见闻可重试、暂停与续走；选择不串到新活动", async () => {
  const root = sandbox(),
    { app, owner } = createIsland(root, undefined, Date.now, () => 0);
  try {
    const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      ),
      admin = connect(owner, port),
      token = (await admin("start_activity", { actions: 6 })).data.token,
      call = connect(token, port),
      use = islandTool(call);
    const stop = await call("play", trip, "first");
    expect(await call("play", trip, "first")).toEqual(stop);
    expect(stop.activity.choices).toEqual(["watch", "continue"]);
    expect(stop.activity.actions).toBe(5);
    expect(storage(root).load().player).toEqual(
      (await admin("snapshot")).data.player,
    );
    await admin("pause_world");
    await expect(use({ goal: "continue" })).rejects.toMatchObject({
      code: "WORLD_PAUSED",
    });
    await admin("resume_world");
    const watch = await use({ goal: "watch" });
    expect(watch.choices).toEqual(["continue"]);
    expect(watch.text).toContain("5分钟");
    const finish = await use({ goal: "continue" });
    expect(finish.active).toBe(false);
    expect(finish.text).toContain("抛竿3次");
    expect(finish.choices).toBeUndefined();
    const token2 = (await admin("start_activity")).data.token,
      again = connect(token2, port);
    await expect(again("play", { goal: "continue" })).rejects.toMatchObject({
      code: "NO_SIGHT",
    });
    await again("wait", { minutes: 120 });
    await again("play", { goal: "walk", area: "home" });
    const atStop = storage(root).load();
    expect(atStop.log.at(-1)?.action).toBe("sight");
    await admin("end_activity");
    expect(storage(root).load()).toEqual(atStop);
    const t3 = (await admin("start_activity")).data.token;
    await expect(
      connect(t3, port)("play", { goal: "watch" }),
    ).rejects.toMatchObject({ code: "NO_SIGHT" });
  } finally {
    await app.close();
  }
});
