import { test, expect } from "vitest";
import { sandbox } from "./sandbox";
import { createIsland } from "../src/server/api";
import { visit, connect } from "../examples/agent";
test("独立 HTTP 示例可以只观察，也可按当前环境行动后主动离开", async () => {
  const { app, owner } = createIsland(sandbox());
  try {
    const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      ),
      admin = connect(owner, port);
    for (const look of [true, false]) {
      const { data } = await admin("start_activity");
      await visit(connect(data.token, port), look);
      const result = await admin("get_world_state");
      expect(result.activity.active).toBe(false);
      if (look) expect(result.revision).toBe(0);
      else expect(result.data.canFish).toBe(true);
    }
  } finally {
    await app.close();
  }
});
