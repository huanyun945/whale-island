import { test, expect } from "vitest";
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { sandbox, takeControl } from "./sandbox";
import { createIsland } from "../src/server/api";
import { createWardrobe } from "../src/server/avatars";
import { builtins, defaultColors, maxCustom } from "../src/core/avatars";
import { connect, islandTool } from "../examples/agent";
const picture = Buffer.alloc(3744, 255).toString("base64");

test("重启与重新授权延续造型，活动时只能给住客准备造型；不推进世界或重置署名", async () => {
  const dir = sandbox();
  let skinId = "";
  for (const first of [true, false]) {
    const { app, owner } = createIsland(dir);
    try {
      const port = Number(
          new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
        ),
        admin = connect(owner, port);
      const agent = connect((await admin("start_activity")).data.token, port);
      if (first) {
        expect((await agent("get_avatar")).data.current).toBe("traveler");
        await agent("sign_profile", { name: "小满" });
        const a = await admin("upload_avatar", {
          name: "留给你",
          rgba: picture,
          equip: false,
        });
        expect(a.data.current).toBe("traveler");
        skinId = a.data.id;
        await expect(admin("set_avatar", { id: skinId })).rejects.toMatchObject(
          { code: "AGENT_CONTROL" },
        );
        await expect(
          admin("save_avatar", { name: "干预", colors: {}, equip: true }),
        ).rejects.toMatchObject({ code: "AGENT_CONTROL" });
        await expect(
          agent("upload_avatar", { name: "外部", rgba: picture }),
        ).rejects.toMatchObject({ code: "FORBIDDEN" });
        const change = () => agent("set_avatar", { id: skinId }, "same-action");
        const result = await change();
        expect(result).toEqual(await change());
        expect(result.activity.actions).toBe(30);
        const unchanged = await admin("snapshot", { since: 0 });
        expect(unchanged.data).toBeNull();
        expect(unchanged.avatarVersion).toBe(2);
        await agent("end_activity");
      } else {
        const list = (await agent("get_avatar")).data;
        expect(list.current).toBe(skinId);
        expect(JSON.stringify(list)).not.toContain("rgba");
        expect((await agent("get_profile")).data.displayName).toBe("小满");
        expect((await admin("get_avatar")).data.skins.at(-1).rgba).toEqual(
          picture,
        );
        await expect(
          agent("delete_avatar", { id: skinId }),
        ).rejects.toMatchObject({ code: "FORBIDDEN" });
        await agent("end_activity");
        await expect(
          admin("delete_avatar", { id: "traveler" }),
        ).rejects.toMatchObject({ code: "BUILTIN" });
        const control = await takeControl(owner, port);
        expect(
          (await control("delete_avatar", { id: skinId })).data.current,
        ).toBe("traveler");
      }
      const w = await admin("snapshot");
      expect(w.data.minutes).toBe(360);
      expect(w.data.log).toEqual([]);
      expect(w.revision).toBe(0);
    } finally {
      await app.close();
    }
  }
});

test("分区配色、镜像自绘及输入上限；原版始终不变", () => {
  const box = createWardrobe(sandbox(), crypto.randomUUID());
  const create = (name: string) =>
    box.change(
      "save_avatar",
      { name, colors: { eyes: "#Aa7700" }, equip: true },
      false,
      true,
    );
  const first = create("琥珀");
  expect(first.id).toBe(first.current);
  expect(box.list(true).skins.at(-1)?.colors).toEqual({
    ...defaultColors,
    eyes: "#aa7700",
  });
  expect(() => create("琥珀")).toThrow();
  expect(() => create("旅人 · 原版")).toThrow();
  expect(() => create("<img>")).toThrow();
  expect(() =>
    box.change("set_avatar", { id: "traveler", version: 0 }, true, false),
  ).toThrow();
  for (const rgba of ["bad", Buffer.alloc(3744).toString("base64")])
    expect(() =>
      box.change("upload_avatar", { name: "坏图", rgba }, true, false),
    ).toThrow();
  for (const pixels of ["0".repeat(64), "x".repeat(64), "12"])
    expect(() =>
      box.change("draw_avatar", { name: "坏图", pixels }, false, true),
    ).toThrow();
  box.change(
    "draw_avatar",
    { name: "小星", pixels: "00000123".repeat(8), equip: true },
    false,
    true,
  );
  const image = Buffer.from(box.list(true).skins.at(-1)!.rgba!, "base64");
  for (let y = 0; y < 36; y++)
    for (let x = 0; x < 13; x++)
      expect(image.readUInt32BE((26 * y + x) * 4)).toBe(
        image.readUInt32BE((26 * y + 25 - x) * 4),
      );
  expect(image.readUInt32BE((26 * 35 + 12) * 4)).not.toBe(0);
  for (let i = 2; i < maxCustom; i++) create("备选" + i);
  expect(() => create("多余")).toThrow();
  expect(box.list(true).skins.slice(0, builtins.length)).toEqual(builtins);
});

test("损坏穿搭独立回退，保留坏文件，不影响其他世界", () => {
  const root = sandbox(),
    id = crypto.randomUUID(),
    box = createWardrobe(root, id);
  box.change("set_avatar", { id: "moon" }, true, false);
  expect(createWardrobe(root, crypto.randomUUID()).list(true).current).toBe(
    "traveler",
  );
  const dir = join(root, "avatars");
  writeFileSync(join(dir, readdirSync(dir)[0]), "broken");
  const recovered = createWardrobe(root, id);
  expect(recovered.list(true).current).toBe("traveler");
  expect(recovered.warning).toBeTruthy();
  recovered.change("set_avatar", { id: "peach" }, true, false);
  expect(readdirSync(dir).some((f) => f.startsWith("damaged-"))).toBe(true);
});

test("新岛未署名，经典蓝发可选、局部改色后保留长发，定型后只能换衣", async () => {
  const dir = sandbox();
  const { app, owner } = createIsland(dir);
  try {
    const port = Number(
      new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
    );
    const admin = connect(owner, port),
      agent = connect((await admin("start_activity")).data.token, port),
      use = islandTool(agent);
    expect((await agent("get_profile")).data.needsSignature).toBe(true);
    expect((await agent("get_avatar")).data.current).toBe("traveler");
    await use({ goal: "avatar", action: "wear", id: "blue" });
    await use({
      goal: "avatar",
      action: "tint",
      model: "blue",
      name: "浅湾",
      eyes: "#347762",
    });
    const list = (await agent("get_avatar")).data;
    expect(list.skins.at(-1)).toMatchObject({
      id: list.current,
      model: "blue",
      colors: { hair: "#3e5a9b", eyes: "#347762", accent: "#fffafa" },
    });
    await use({
      goal: "avatar",
      action: "lock",
      id: list.current,
      confirm: true,
      version: list.version,
    });
    await expect(agent("set_avatar", { id: "traveler" })).rejects.toMatchObject(
      { code: "BODY_LOCKED" },
    );
    await use({ goal: "avatar", action: "closet" });
    await use({ goal: "avatar", action: "dress", id: "pine" });
    const restored = createWardrobe(
      dir,
      (await admin("snapshot")).data.worldId,
    ).list(true);
    expect(restored).toMatchObject({
      locked: true,
      current: list.current,
      outfit: "pine",
    });
    expect(restored.skins.at(-1)?.model).toBe("blue");
  } finally {
    await app.close();
  }
});
