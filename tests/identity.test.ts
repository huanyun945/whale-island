import { test, expect } from "vitest";
import { createIsland } from "../src/server/api";
import { sandbox } from "./sandbox";
import { connect } from "../examples/agent";

test("一座岛一位署名住客：客户端切换、重启和主人改名都不重开存档", async () => {
  const root = sandbox();
  let saved,
    firstToken = "";
  for (const initial of [true, false]) {
    const { app, owner } = createIsland(root, undefined, Date.now, () => 1);
    try {
      const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      );
      const admin = connect(owner, port);
      await expect(
        admin("sign_profile", { name: "代签" }),
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
      const token = (await admin("start_activity")).data.token,
        fish = connect(token, port);
      if (initial) {
        firstToken = token;
        expect((await fish("glance")).profileNotice).toBeTruthy();
        expect((await fish("glance")).profileNotice).toBeUndefined();
        const sign = () => fish("sign_profile", { name: "小潮" }, "once");
        const result = await sign();
        expect(await sign()).toEqual(result);
        expect(result.revision).toBe(0);
        expect(result.activity.actions).toBe(30);
        expect(
          (await admin("snapshot", { since: 0 })).profile.displayName,
        ).toBe("小潮");
        await fish("play", { goal: "plant", crop: "tomato" });
        await fish("play", { goal: "enter" });
        await fish("play", { goal: "warm" });
        saved = (await admin("snapshot")).data;
        expect(saved.room).toEqual({ x: 9, y: 2 });
        expect(saved.garden[0].crop).toBe("tomato");
        await fish("end_activity");
        await admin("rename_profile", { name: "足迹", version: 1 });
      } else {
        expect(token).not.toBe(firstToken);
        expect((await fish("get_profile")).data).toEqual({
          displayName: "足迹",
          needsSignature: false,
          version: 2,
        });
        expect((await fish("glance")).profileNotice).toBeUndefined();
        expect((await admin("snapshot")).data).toEqual(saved);
        expect((await admin("get_profile")).data.firstName).toBe("小潮");
        await expect(
          fish("sign_profile", { name: "替代" }),
        ).rejects.toMatchObject({ code: "PROFILE_SIGNED" });
        await expect(
          fish("rename_profile", { name: "替代", version: 2 }),
        ).rejects.toMatchObject({ code: "FORBIDDEN" });
        await expect(fish("play", { goal: "fish" })).rejects.toMatchObject({
          code: "INDOORS",
        });
        expect((await fish("play", { goal: "exit" })).data).toContain(
          "走出小屋",
        );
      }
    } finally {
      await app.close();
    }
  }
});
