import { test, expect } from "vitest";
import { createServer } from "vite";
test("启动本机前端服务并编译入口", async () => {
  const server = await createServer({
    server: { host: "127.0.0.1", port: 0, open: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    await server.listen();
    expect(server.httpServer?.listening).toBe(true);
    expect(
      (await server.transformRequest("/src/client/main.ts"))?.code,
    ).toBeTruthy();
  } finally {
    await server.close();
  }
});
