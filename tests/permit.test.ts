import { test, expect } from "vitest";
import { createIsland } from "../src/server/api";
import { sandbox } from "./sandbox";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
const settings = {
  enabled: true,
  confirm: true,
  daily: 2,
  cooldown: 5,
  actions: 3,
  calls: 7,
  seconds: 60,
};
function start(dir: string, now: () => number, allow = true) {
  const { app, owner } = createIsland(
    dir,
    undefined,
    now,
    () => 1,
    undefined,
    allow,
  );
  const call = async (
    name: string,
    payload: object = {},
    bearer = owner,
    rid: string = crypto.randomUUID(),
  ) =>
    (
      await app.inject({
        method: "POST",
        url: "/api/v1/" + name,
        payload,
        headers: { authorization: `Bearer ${bearer}`, "x-request-id": rid },
      })
    ).json();
  return { app, call };
}
test("仅正式岛主可配置；一次性显示，落盘无明文；自主活动无法获取邮件或管理岛屿", async () => {
  const root = sandbox(),
    { app, call } = start(root, Date.now);
  try {
    expect((await call("get_permit")).data.enabled).toBe(false);
    expect((await call("configure_permit", { enabled: true })).ok).toBe(false);
    const setup = () =>
      call("configure_permit", settings, undefined, "settings-1");
    const { pass } = (await setup()).data;
    expect(pass).toMatch(/^wi_pass_[a-f0-9]{48}$/);
    expect((await setup()).ok).toBe(false);
    const folder = join(root, "permits"),
      s = readFileSync(join(folder, readdirSync(folder)[0]), "utf8");
    expect(s.includes(pass)).toBe(false);
    expect((await call("glance", {}, pass)).ok).toBe(false);
    expect((await call("arrive", { actions: 100 }, pass)).ok).toBe(false);
    await call("mail_post", {
      subject: "模拟",
      from: "owner@island.local",
      text: "不要主动展示",
    });
    const { data, activity } = await call("arrive", {}, pass);
    const t = data.token;
    expect(activity).toMatchObject({ active: true, actions: 3, calls: 7 });
    expect((await call("get_permit")).data.active).toBe(true);
    expect((await call("glance", {}, t)).mailNotice).toBeUndefined();
    for (const method of [
      "mail_list",
      "get_permit",
      "configure_permit",
      "start_activity",
    ])
      expect((await call(method, {}, t)).error.code).toBe("FORBIDDEN");
    const r = await call("configure_permit", { ...settings, rotate: true });
    expect(r.data.pass === pass).toBe(false);
    expect(r.data.used).toBe(1);
    expect((await call("glance", {}, t)).ok).toBe(false);
    expect((await call("arrive", {}, pass)).error.code).toBe("PERMIT_INVALID");
    expect((await call("arrive", {}, r.data.pass)).error.code).toBe("COOLDOWN");
  } finally {
    await app.close();
  }
  const preview = start(root, Date.now, false);
  try {
    expect((await preview.call("get_permit")).data.available).toBe(false);
    expect((await preview.call("configure_permit", settings)).ok).toBe(false);
  } finally {
    await preview.app.close();
  }
});
test("每日限额跨重启、暂停互斥、撤销即停且不接管手动授权、重复请求不扣第二次", async () => {
  let time = new Date(2026, 10, 12, 12).getTime();
  const root = sandbox();
  const now = () => time;
  const a = start(root, now);
  let pass: string;
  try {
    pass = (await a.call("configure_permit", settings)).data.pass;
    await a.call("pause_world");
    expect((await a.call("arrive", {}, pass)).error.code).toBe("WORLD_PAUSED");
    await a.call("resume_world");
    const manual = (await a.call("start_activity")).data.token;
    expect((await a.call("arrive", {}, pass)).error.code).toBe("ACTIVITY_BUSY");
    expect((await a.call("get_permit")).data.used).toBe(0);
    await a.call("configure_permit", { enabled: false });
    expect((await a.call("glance", {}, manual)).ok).toBe(true);
    await a.call("end_activity");
    pass = (await a.call("configure_permit", settings)).data.pass;
    const arrive = () => a.call("arrive", {}, pass, "first");
    const t = (await arrive()).data.token;
    expect((await arrive()).ok).toBe(false);
    expect((await a.call("get_permit")).data.used).toBe(1);
    await a.call("play", { goal: "enter" }, t, "home");
    await a.call("configure_permit", { enabled: false });
    expect((await a.call("play", { goal: "enter" }, t, "home")).ok).toBe(false);
    pass = (await a.call("configure_permit", settings)).data.pass;
  } finally {
    await a.app.close();
  }
  const { app, call } = start(root, now);
  try {
    expect((await call("arrive", {}, pass)).error.code).toBe("COOLDOWN");
    time += 300000;
    expect((await call("arrive", {}, pass, "first")).error.code).toBe(
      "ARRIVE_REPLAY",
    );
    const t = (await call("arrive", {}, pass)).data.token;
    time += 60000;
    expect((await call("glance", {}, t)).ok).toBe(false);
    time += 300000;
    expect((await call("arrive", {}, pass)).error.code).toBe("DAILY_LIMIT");
    time += 86400000;
    expect((await call("arrive", {}, pass)).ok).toBe(true);
  } finally {
    await app.close();
  }
  const folder = join(root, "permits");
  writeFileSync(join(folder, readdirSync(folder)[0]), "bad");
  const bad = start(root, now);
  try {
    expect((await bad.call("get_permit")).data.available).toBe(false);
    expect((await bad.call("arrive", {}, pass)).ok).toBe(false);
  } finally {
    await bad.app.close();
  }
});
test("实际本机 MCP 探测不扣次数，同进程两轮上岛不需要重新填密钥", async () => {
  let time = Date.now();
  const { app, call } = start(sandbox(), () => time);
  const port = new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port;
  const pass = (await call("configure_permit", settings)).data.pass;
  const env={...process.env};delete env.WHALE_TOKEN;
  const proc = spawn(process.execPath, ["--import", "tsx", "examples/mcp.ts"], {
    env: {
      ...env,
      WHALE_PORT: port,
      WHALE_PASS: pass,
    },
    stdio: ["pipe", "pipe", "pipe"],
  });
  const out = createInterface({ input: proc.stdout })[Symbol.asyncIterator]();
  let id = 0;
  const request = async (method: string, params: object) => {
    proc.stdin.write(
      JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }) + "\n",
    );
    const line = String((await out.next()).value);
    expect(line.includes(pass)).toBe(false);
    return JSON.parse(line).result;
  };
  const tool = async (goal: string) =>
    JSON.parse(
      (await request("tools/call", { name: "island", arguments: { goal } }))
        .content[0].text,
    );
  try {
    await request("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
    });
    proc.stdin.write(
      JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) +
        "\n",
    );
    expect((await request("tools/list", {})).tools).toHaveLength(1);
    expect((await call("get_permit")).data.used).toBe(0);
    expect((await tool("arrive")).active).toBe(true);
    expect((await tool("enter")).active).toBe(true);
    expect((await tool("leave")).active).toBe(false);
    expect((await tool("arrive")).code).toBe("COOLDOWN");
    time += 300000;
    expect((await tool("arrive")).active).toBe(true);
    expect((await tool("look")).text).toContain("屋内");
    await call("configure_permit", { enabled: false });
    expect((await tool("look")).active).toBe(false);
  } finally {
    proc.stdin.end();
    proc.kill();
    await app.close();
  }
});
