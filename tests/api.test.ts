import { test, expect, afterEach } from "vitest";
import { sandbox } from "./sandbox";
import { createIsland } from "../src/server/api";
import { readdirSync } from "node:fs";
let time = 0;
function setup() {
  const dir = sandbox(),
    { app, owner } = createIsland(dir, undefined, () => time);
  apps.push(app);
  let controlId: string | undefined;
  const call = async (
    name: string,
    payload: object = {},
    token = owner,
    rid: string = crypto.randomUUID(),
  ) =>
    (
      await app.inject({
        method: "POST",
        url: `/api/v1/${name}`,
        payload,
        headers: {
          authorization: `Bearer ${token}`,
          "x-request-id": rid,
          ...(token === owner && controlId
            ? { "x-island-control": controlId }
            : {}),
        },
      })
    ).json();
  async function takeControl() {
    controlId = (await call("set_control", { enabled: true })).data.controlId;
  }
  return { call, dir, takeControl };
}
const apps: ReturnType<typeof createIsland>["app"][] = [];
afterEach(async () => {
  for (const app of apps.splice(0)) await app.close();
});
test("令牌、控制权、预算、幂等、停止与超时", async () => {
  const { call } = setup();
  expect((await call("get_map", {}, "no")).error.code).toBe("UNAUTHORIZED");
  const token = (await call("start_activity", { actions: 2 })).data.token;
  expect((await call("start_activity", {}, token)).error.code).toBe(
    "FORBIDDEN",
  );
  expect((await call("fish")).error.code).toBe("AGENT_CONTROL");
  const move = () => call("move_to", { target: "beach" }, token, "move-1");
  const r = await move();
  expect(r.data.state.canFish).toBe(true);
  expect(await move()).toEqual(r);
  expect((await call("fish", {}, token, "move-1")).error.code).toBe(
    "REQUEST_CONFLICT",
  );
  expect((await call("fish", {}, token)).activity.active).toBe(false);
  expect((await call("fish", {}, token)).error.code).toBe("BUDGET_EXHAUSTED");
  const second = (await call("start_activity", { seconds: 1 })).data.token;
  time += 1000;
  expect((await call("fish", {}, second)).ok).toBe(false);
  const third = (await call("start_activity")).data.token;
  await call("end_activity");
  expect((await call("get_map", {}, third)).ok).toBe(false);
});
test("正常 API、参数校验、客观事件、日记与家具", async () => {
  const { call, dir, takeControl } = setup();
  await takeControl();
  for (const name of [
    "get_world_state",
    "get_map",
    "get_nearby_objects",
    "get_inventory",
    "get_diary_context",
    "get_activity_status",
    "move_to",
    "interact",
    "gather",
    "fish",
    "place_object",
    "remove_object",
    "save_diary",
    "wait",
    "pause_world",
    "resume_world",
    "start_activity",
    "end_activity",
  ])
    expect((await call(name, { extra: 1 })).error.code).toBe("INVALID_PARAMS");
  for (const name of [
    "get_world_state",
    "get_map",
    "get_nearby_objects",
    "get_inventory",
    "get_diary_context",
    "snapshot",
  ])
    expect((await call(name)).ok).toBe(true);
  await call("pause_world");
  expect((await call("move_to", { target: "beach" })).error.code).toBe(
    "WORLD_PAUSED",
  );
  await call("resume_world");
  expect((await call("interact", { id: "flower-25-33" })).ok).toBe(true);
  expect((await call("gather", { id: "flower-25-33" })).ok).toBe(true);
  expect((await call("place_object", { x: 27, y: 33, item: "chair" })).ok).toBe(
    true,
  );
  const { placed } = (await call("get_map")).data;
  expect((await call("remove_object", { id: placed[0].id })).ok).toBe(true);
  const note = "自己决定写下的测试日记";
  expect((await call("save_diary", { text: note })).ok).toBe(true);
  expect(readdirSync(dir + "/diaries")).toHaveLength(1);
  expect(JSON.stringify(await call("get_diary_context"))).not.toContain(note);
});
test("五次无效行动、查询上限和主动结束", async () => {
  const { call } = setup();
  const t = (await call("start_activity")).data.token;
  for (let i = 0; i < 5; i++)
    expect((await call("fish", {}, t)).error.code).toBe("NOT_FISHING_SPOT");
  expect((await call("get_activity_status")).data.reason).toBe(
    "TOO_MANY_ERRORS",
  );
  const short = (await call("start_activity", { calls: 1 })).data.token;
  expect((await call("get_map", {}, short)).activity.active).toBe(false);
  const ready = (await call("start_activity")).data.token;
  expect((await call("end_activity", {}, ready)).activity.active).toBe(false);
});
