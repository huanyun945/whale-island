import { test, expect } from "vitest";
import { sandbox } from "./sandbox";
import { createIsland } from "../src/server/api";
import { fresh } from "../src/core/game";
import { travel, decide } from "../src/core/scenery";
import { outing } from "../src/core/outing";
import { stops } from "../src/core/map";
import { connect } from "../examples/agent";
const trip = { goal: "fish", count: 3 } as const;
test("未留意的鲸影只给观测者，行程正常完成，日记和返回值不可见", async () => {
  const draws = [0.025, 0.99];
  const { app, owner } = createIsland(
    sandbox(),
    undefined,
    Date.now,
    () => draws.shift() ?? 1,
  );
  try {
    const port = Number(
      new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
    );
    const admin = connect(owner, port),
      agent = connect((await admin("start_activity")).data.token, port);
    const result = await agent("play", trip);
    expect(result.activity.choices).toBeUndefined();
    expect(result.revision).toBe(4);
    const e = (await admin("snapshot")).data.log[0];
    expect(e.encounter.kind).toBe("whale");
    expect(e.unseen).toBe(true);
    expect(
      JSON.stringify([
        result,
        await agent("get_diary_context"),
        await agent("get_activity_status"),
      ]),
    ).not.toMatch(/鲸|whale|unseen|encounter/);
  } finally {
    await app.close();
  }
});
test("原地抛竿只结算一次，注意到后仅可观看；同一概率下休息比钓鱼容易看到", () => {
  const w = { ...fresh(), player: stops.beach };
  const direct = outing(w, trip, 10);
  const roll = () => {
    const d = [0, 0.6];
    return () => d.shift() ?? 1;
  };
  const r = travel(w, trip, 10, 10, roll());
  expect(r.sight).toBeUndefined();
  expect(r.world.log.at(-1)?.unseen).toBe(true);
  expect(r.world.clock).toEqual(direct.world.clock);
  expect(r.world.inventory).toEqual(direct.world.inventory);
  expect(r.steps).toBe(3);
  const rest = travel(w, { goal: "rest", minutes: 60 }, 10, 10, roll());
  expect(rest.sight?.title).toContain("鲸");
  expect(() => decide(rest.world, rest.sight!, "continue", 9)).toThrow(
    "不会重复",
  );
  const watched = decide(rest.world, rest.sight!, "watch", 9);
  expect(watched.world.clock.minutes).toBe(425);
  expect(watched.sight).toBeUndefined();
});
