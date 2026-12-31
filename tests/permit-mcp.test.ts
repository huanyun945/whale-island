import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { test, expect } from "vitest";

import { randomBytes } from "node:crypto";
const pass = "wi_pass_" + randomBytes(24).toString("hex");
const legacyToken = crypto.randomUUID();
const init = [
  {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-06-18", capabilities: {} },
  },
  { jsonrpc: "2.0", method: "notifications/initialized" },
];
function call(id: number, arguments_: object) {
  return {
    jsonrpc: "2.0",
    id,
    method: "tools/call",
    params: { name: "island", arguments: arguments_ },
  };
}
function runMcp(port: number, extra: Record<string, string | undefined> = {}) {
  return new Promise<{ messages: any[]; stderr: string }>(
    (resolveResult, reject) => {
      const env = { ...process.env };
      delete env.WHALE_TOKEN;
      const child = spawn(
        process.execPath,
        ["--import", "tsx", resolve("examples/mcp.ts")],
        {
          env: {
            ...env,
            WHALE_PASS: pass,
            WHALE_PORT: String(port),
            ...extra,
          },
          windowsHide: true,
        },
      );
      let stdout = "";
      let stderr = "";
      child.stdout.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
      child.stderr.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
      child.on("error", reject);
      child.on("close", (code) => {
        if (code !== 0)
          return reject(Error(`MCP exited with ${code}: ${stderr}`));
        try {
          resolveResult({
            messages: stdout
              .trim()
              .split(/\r?\n/)
              .filter(Boolean)
              .map((line) => JSON.parse(line)),
            stderr,
          });
        } catch {
          reject(Error(`MCP did not emit JSON lines: ${stdout}`));
        }
      });
      child.stdin.end(
        [
          ...init,
          { jsonrpc: "2.0", id: 2, method: "tools/list" },
          call(3, { goal: "look" }),
          call(4, { goal: "arrive" }),
          call(5, { goal: "arrive" }),
          call(6, { goal: "look" }),
          call(7, { goal: "leave" }),
          call(8, { goal: "arrive" }),
          call(9, { goal: "look" }),
        ]
          .map((line) => JSON.stringify(line))
          .join("\n") + "\n",
      );
    },
  );
}
function text(message: any) {
  return JSON.parse(message.result.content[0].text);
}

test("显式许可模式只注册 island，连接列工具不扣次数，离岛后可再次 arrive", async () => {
  const seen: {
    path: string;
    auth?: string;
    requestId?: string;
    body: string;
  }[] = [];
  let arrivals = 0;
  const shortTokens = [crypto.randomUUID(), crypto.randomUUID()];
  const server = createServer((req, res) => {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      seen.push({
        path: req.url ?? "",
        auth: req.headers.authorization,
        requestId: req.headers["x-request-id"] as string | undefined,
        body,
      });
      if (req.url === "/api/v1/arrive") {
        const token = shortTokens[arrivals++];
        res.end(
          JSON.stringify({
            ok: true,
            data: { token },
            activity: { active: true, actions: 30, calls: 100 },
          }),
        );
        return;
      }
      const active = req.url !== "/api/v1/end_activity";
      const token = req.headers.authorization?.replace("Bearer ", "");
      res.end(
        JSON.stringify({
          ok: true,
          data: active ? "看到海风" : "已离岛",
          activity: {
            active,
            actions: active ? 29 : 0,
            calls: active ? 99 : 0,
          },
          token,
        }),
      );
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  try {
    const address = server.address();
    if (!address || typeof address === "string")
      throw Error("server did not listen");
    const { messages, stderr } = await runMcp(address.port);
    expect(stderr).toBe("");
    expect(messages[1].result.tools).toHaveLength(1);
    expect(messages[1].result.tools[0].name).toBe("island");
    expect(
      messages[1].result.tools[0].inputSchema.properties.goal.enum,
    ).toContain("arrive");
    expect(text(messages[2])).toMatchObject({
      code: "ARRIVE_REQUIRED",
      active: false,
    });
    expect(text(messages[3])).toMatchObject({
      active: true,
      actions: 30,
      calls: 100,
    });
    expect(text(messages[4])).toMatchObject({
      code: "OCCUPIED",
      active: false,
    });
    expect(text(messages[5])).toMatchObject({ active: true, calls: 99 });
    expect(text(messages[6])).toMatchObject({ active: false });
    expect(text(messages[7])).toMatchObject({
      active: true,
      actions: 30,
      calls: 100,
    });
    expect(text(messages[8])).toMatchObject({ active: true, calls: 99 });
    expect(
      seen.filter((entry) => entry.path === "/api/v1/arrive"),
    ).toHaveLength(2);
    expect(
      seen
        .filter((entry) => entry.path === "/api/v1/arrive")
        .every(
          (entry) => entry.body === "{}" && entry.auth === `Bearer ${pass}`,
        ),
    ).toBe(true);
    const toolAuth = seen
      .filter((entry) => entry.path !== "/api/v1/arrive")
      .map((entry) => entry.auth);
    expect(toolAuth).toContain("Bearer " + shortTokens[0]);
    expect(toolAuth).toContain("Bearer " + shortTokens[1]);
    expect(stdoutContains(messages, pass)).toBe(false);
    expect(stdoutContains(messages, shortTokens[0])).toBe(false);
    expect(stdoutContains(messages, shortTokens[1])).toBe(false);
  } finally {
    await new Promise<void>((done) => server.close(() => done()));
  }
});

function stdoutContains(messages: any[], value: string) {
  return JSON.stringify(messages).includes(value);
}

test("许可拒绝只返回固定脱敏提示；同时配置令牌不降级", async () => {
  let requests = 0;
  const server = createServer((req, res) => {
    requests++;
    req.resume();
    req.on("end", () => {
      res.statusCode = 409;
      res.end(
        JSON.stringify({
          ok: false,
          error: { code: "PAUSED", message: `raw-secret-${pass}` },
          activity: { active: false, actions: 0, calls: 0 },
        }),
      );
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  try {
    const address = server.address();
    if (!address || typeof address === "string")
      throw Error("server did not listen");
    const rejected = await runMcp(address.port);
    const result = text(rejected.messages[3]);
    expect(result).toEqual({
      code: "PAUSED",
      active: false,
      text: "暂时无法获准上岛，请稍后再试",
    });
    expect(JSON.stringify(rejected.messages)).not.toContain(pass);
    expect(JSON.stringify(rejected.messages)).not.toContain("raw-secret");

    const conflict = await runMcp(address.port, {
      WHALE_TOKEN: legacyToken,
    });
    expect(text(conflict.messages[3])).toMatchObject({
      code: "MULTIPLE_AUTH_MODES",
      active: false,
    });
    expect(requests).toBe(3);
    expect(JSON.stringify(conflict.messages)).not.toContain(legacyToken);
  } finally {
    await new Promise<void>((done) => server.close(() => done()));
  }
});
