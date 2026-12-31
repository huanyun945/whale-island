import { test, expect } from "vitest";
import { sandbox } from "./sandbox";
import { createIsland } from "../src/server/api";
import { connect } from "../examples/agent";
import { readFileSync, readdirSync } from "node:fs";
async function launch(dir: string) {
  const { app, owner } = createIsland(dir);
  const url = await app.listen({ host: "127.0.0.1", port: 0 }),
    port = Number(new URL(url).port);
  return { app, url, port, admin: connect(owner, port) };
}
test("构建产物 → HTTP 会话 → 岛上生活 → 关闭重启 → 恢复同一世界", async () => {
  const dir = sandbox(),
    first = await launch(dir);
  let snapshot, token;
  try {
    const page = await (await fetch(first.url)).text();
    expect(page).toContain("鲸落岛游戏地图");
    const js = page.match(/src="(\/assets\/[^" ]+\.js)"/)![1];
    const bundle = await fetch(first.url + js);
    expect(bundle.status).toBe(200);
    expect((await bundle.arrayBuffer()).byteLength).toBeGreaterThan(10000);
    expect((await fetch(first.url + "/data/owner.json")).status).toBe(404);
    token = (await first.admin("start_activity")).data.token;
    const call = connect(token, first.port);
    await call("move_to", { target: "beach" });
    await call("gather", { id: "shell-43-56" });
    await call("fish");
    await call("place_object", { item: "chair", x: 44, y: 57 });
    await call("save_diary", { text: "独立写入测试" });
    snapshot = (await first.admin("snapshot")).data;
    expect(snapshot.inventory.shell).toBe(1);
    expect(snapshot.placed[0].kind).toBe("chair");
    expect(snapshot.resources.some((r: any) => r.id === "shell-43-56")).toBe(
      false,
    );
  } finally {
    await first.app.close();
  }
  const second = await launch(dir);
  try {
    const result = await second.admin("snapshot");
    expect(result.data).toEqual(snapshot);
    expect(result.activity.active).toBe(false);
    await expect(
      connect(token, second.port)("get_world_state"),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    const notes = readdirSync(dir + "/diaries");
    expect(notes).toHaveLength(1);
    expect(
      JSON.parse(readFileSync(dir + "/diaries/" + notes[0], "utf8")).text,
    ).toBe("独立写入测试");
  } finally {
    await second.app.close();
  }
});
