import { afterEach, expect, test } from "vitest";
import { createIsland } from "../src/server/api";
import { sandbox } from "./sandbox";

const apps: ReturnType<typeof createIsland>["app"][] = [];
afterEach(async () => {
  for (const app of apps.splice(0)) await app.close();
});
function setup(root = sandbox()) {
  const { app, owner } = createIsland(root, undefined, Date.now, () => 1);
  apps.push(app);
  const call = async (
    method: string,
    payload: object = {},
    control?: string,
    rid: string | null = crypto.randomUUID(),
    token = owner,
  ) =>
    (
      await app.inject({
        method: "POST",
        url: "/api/v1/" + method,
        headers: {
          authorization: `Bearer ${token}`,
          ...(rid && { "x-request-id": rid }),
          ...(control && { "x-island-control": control }),
        },
        payload,
      })
    ).json();
  const enable = async (rid?: string) => {
    const result = await call("set_control", { enabled: true }, undefined, rid);
    expect(result.data.controlId).toEqual(expect.any(String));
    return result.data.controlId as string;
  };
  const snapshot = (control?: string) =>
    call("snapshot", { since: 0 }, control);
  return { call, enable, snapshot };
}
const on = { enabled: true },
  off = { enabled: false };
const wait = { minutes: 1 };
const letter = {
  account: "local",
  to: "owner@island.local",
  subject: "你好",
  text: "回信",
};

test("默认只观测：所有世界行动、日记、代写和实际穿戴均需代控，管理与另存不受影响", async () => {
  const { call, enable } = setup();
  const outfit = {
    name: "松风",
    style: "knit",
    primary: "#123456",
    secondary: "#789abc",
    pattern: "plain",
  };
  const blocked = {
    play: { goal: "mailbox" },
    move_to: { target: "beach" },
    interact: { id: "flower-25-33" },
    gather: { id: "flower-25-33" },
    fish: {},
    wait,
    place_object: { x: 27, y: 33, item: "chair" },
    remove_object: { id: "placed-1" },
    save_diary: { text: "日记" },
    mail_write: letter,
    set_avatar: { id: "moon" },
    save_avatar: { name: "试穿", colors: {}, equip: true },
    draw_avatar: { name: "自绘", pixels: "1".repeat(64), equip: true },
    upload_avatar: {
      name: "导入",
      rgba: Buffer.alloc(3744, 255).toString("base64"),
      equip: true,
    },
    lock_avatar: { id: "traveler", version: 0, confirm: true },
    unlock_avatar: { version: 0, confirm: true },
    wear_outfit: { id: "pine" },
    save_outfit: { ...outfit, equip: true },
  };
  for (const [name, body] of Object.entries(blocked))
    expect((await call(name, body)).error?.code, name).toBe("CONTROL_REQUIRED");
  expect(await call("snapshot")).toMatchObject({
    revision: 0,
    avatarVersion: 0,
    controlling: false,
  });
  const spare = (await call("save_outfit", outfit)).data;
  expect((await call("delete_outfit", { id: spare.id })).ok).toBe(true);
  const current = (await call("save_avatar", { name: "备选", colors: {} }))
    .data;
  expect((await call("pause_world")).ok).toBe(true);
  expect((await call("resume_world")).ok).toBe(true);
  const id = await enable();
  expect((await call("set_avatar", { id: current.id }, id)).ok).toBe(true);
  expect((await call("delete_avatar", { id: current.id })).error.code).toBe(
    "CONTROL_REQUIRED",
  );
  expect((await call("get_avatar")).data.current).toBe(current.id);
  expect((await call("play", blocked.play, id)).ok).toBe(true);
  expect((await call("mail_write", letter)).error.code).toBe(
    "CONTROL_REQUIRED",
  );
  expect((await call("mail_write", letter, id)).data.status).toBe("pending");
});

test("代控凭据只发一次，跨页替换、关闭和重复请求不能借用或恢复代控", async () => {
  const { call, enable, snapshot } = setup();
  expect((await call("set_control", on, undefined, null)).error.code).toBe(
    "INVALID_REQUEST_ID",
  );
  expect((await call("set_control", { enabled: "true" })).error.code).toBe(
    "INVALID_PARAMS",
  );
  const a = await enable("first");
  for (const key of [undefined, "wrong", a]) {
    const result = await snapshot(key);
    expect(result).toMatchObject({ data: null, controlling: key === a });
    expect(JSON.stringify(result)).not.toContain(a);
  }
  const replay = () => call("set_control", on, undefined, "first");
  expect((await replay()).error.code).toBe("REQUEST_CONFLICT");
  expect((await call("set_control", off)).error.code).toBe("CONTROL_REQUIRED");
  expect((await call("wait", wait, a, "step")).ok).toBe(true);
  const b = await enable();
  expect(b).not.toBe(a);
  expect((await snapshot(a)).controlling).toBe(false);
  expect((await call("wait", wait, a, "step")).error.code).toBe(
    "CONTROL_REQUIRED",
  );
  expect((await call("set_control", off, a)).error.code).toBe(
    "CONTROL_REQUIRED",
  );
  expect((await snapshot(b)).controlling).toBe(true);
  expect((await call("set_control", off, b)).ok).toBe(true);
  expect((await replay()).error.code).toBe("REQUEST_CONFLICT");
  expect((await snapshot(b)).controlling).toBe(false);
  expect((await call("wait", wait, b)).error.code).toBe("CONTROL_REQUIRED");
});

for (const auto of [false, true]) {
  test(`${auto ? "自主" : "手动"}上岛撤销代控，活动中不可接管，离岛后不会恢复`, async () => {
    const { call, enable, snapshot } = setup();
    const key = await enable("before");
    const start = auto
      ? await call(
          "arrive",
          {},
          undefined,
          "arrival",
          (await call("configure_permit", { enabled: true, confirm: true }))
            .data.pass,
        )
      : await call("start_activity");
    const agent = start.data.token;
    expect(await snapshot(key)).toMatchObject({
      data: null,
      controlling: false,
      activity: { active: true },
    });
    expect((await call("set_control", on)).error.code).toBe("AGENT_CONTROL");
    expect((await call("wait", wait, key)).error.code).toBe("AGENT_CONTROL");
    const denied = await call("set_control", on, key, "forbidden", agent);
    expect(denied.error.code).toBe("FORBIDDEN");
    expect(denied.activity.calls).toBe(start.activity.calls - 1);
    const step = await call("wait", wait, undefined, "step", agent);
    expect(step.activity.actions).toBe(start.activity.actions - 1);
    expect((await call("end_activity")).ok).toBe(true);
    expect(
      (await call("set_control", on, undefined, "before")).error.code,
    ).toBe("REQUEST_CONFLICT");
    expect((await snapshot(key)).controlling).toBe(false);
    expect((await call("wait", wait, key)).error.code).toBe("CONTROL_REQUIRED");
    expect((await call("wait", wait, await enable())).ok).toBe(true);
  });
}

test("同一世界重新启动不保留代控", async () => {
  const dir = sandbox();
  const key = await setup(dir).enable();
  await apps.pop()!.close();
  const { snapshot, call } = setup(dir);
  expect((await snapshot(key)).controlling).toBe(false);
  expect((await call("wait", wait, key)).error.code).toBe("CONTROL_REQUIRED");
});
