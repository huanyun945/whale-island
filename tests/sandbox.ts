import { mkdtempSync, rmSync, mkdirSync } from "node:fs";
import { afterEach } from "vitest";
const dirs: string[] = [];
export function sandbox() {
  mkdirSync(".cache", { recursive: true });
  const dir = mkdtempSync(".cache/test-");
  dirs.push(dir);
  return dir;
}
// 用真实岛主请求开启代控，和普通岛主、住客客户端分开。
export async function takeControl(owner: string, port: number) {
  const headers: Record<string, string> = {
    authorization: `Bearer ${owner}`,
    "content-type": "application/json",
  };
  async function call(method: string, payload: object) {
    const response = await fetch(`http://127.0.0.1:${port}/api/v1/${method}`, {
      method: "POST",
      headers: { ...headers, "x-request-id": crypto.randomUUID() },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!result.ok) throw result.error;
    return result;
  }
  headers["x-island-control"] = (
    await call("set_control", { enabled: true })
  ).data.controlId;
  return call;
}

afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});
