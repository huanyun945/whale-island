import { expect, test } from "vitest";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { connect } from "../examples/agent";
import {
  atCloset,
  cabinet,
  closet,
  indoorPath,
  inside,
} from "../src/core/cottage";
import { fresh } from "../src/core/game";
import { outing } from "../src/core/outing";
import { createIsland } from "../src/server/api";
import { createWardrobe } from "../src/server/avatars";
import { storage } from "../src/server/store";
import { sandbox, takeControl } from "./sandbox";

const design = {
  name: "栀子",
  style: "apron",
  primary: "#285b58",
  secondary: "#ffe9c6",
  pattern: "check",
  pixels: "00011000".repeat(8),
};

test("旧档站在新柜位时移到柜旁，保留进度且不触发备份回滚", () => {
  const root = sandbox(),
    store = storage(root);
  const old = outing(store.load(), { goal: "enter" }, 1).world;
  old.shelter.room = { x: 1, y: 8 };
  const file = join(root, "saves", "world.json");
  writeFileSync(file, JSON.stringify(old));
  const loaded = store.load();
  expect(loaded).toEqual({
    ...old,
    shelter: { ...old.shelter, room: { x: 2, y: 8 } },
  });
  expect(store.recovery).toBe("");
  expect(JSON.parse(readFileSync(file, "utf8"))).toEqual(old);
  const moved = outing(loaded, { goal: "indoor_move", x: 8, y: 8 }, 1).world;
  store.commit(moved);
  expect(store.load()).toEqual(moved);
});

test("左下角衣柜从全部室内落点可达；预算不足整程不提交", () => {
  expect(cabinet).toEqual({ x: 1, y: 8 });
  expect(atCloset({ x: 2, y: 8 })).toBe(true);
  expect(atCloset({ x: 9, y: 8 })).toBe(false);
  expect(inside(cabinet)).toBe(false);
  let count = 0;
  for (let y = 1; y <= 8; y++)
    for (let x = 1; x <= 11; x++) {
      const p = { x, y };
      if (!inside(p)) continue;
      count++;
      const path = indoorPath(p, closet);
      expect(atCloset(path.at(-1) ?? p)).toBe(true);
      expect(path.every(inside)).toBe(true);
    }
  expect(count).toBe(75);
  const w = outing(fresh(), { goal: "walk", area: "beach" }, 1).world;
  const before = structuredClone(w);
  expect(() => outing(w, { goal: "closet" }, 2)).toThrow(/行动数/);
  expect(w).toEqual(before);
  const result = outing(w, { goal: "closet" }, 3);
  expect(result.steps).toBe(3);
  expect(atCloset(result.world.shelter.room)).toBe(true);
  expect(outing(result.world, { goal: "closet" }, 0).steps).toBe(0);
});

test("旧版自定义身体按需迁移：不擅自定型，不因查看而写入，锁后不能删除母版", () => {
  const root = sandbox(),
    worldId = crypto.randomUUID();
  const box = createWardrobe(root, worldId);
  const first = box.change(
    "save_avatar",
    { name: "蓝莓", colors: { eyes: "#242244" }, equip: true },
    false,
    true,
  );
  const dir = join(root, "avatars"),
    file = join(dir, readdirSync(dir)[0]);
  const { custom, current, version } = JSON.parse(readFileSync(file, "utf8"));
  const legacy = JSON.stringify({
    schemaVersion: 1,
    worldId,
    custom,
    current,
    version,
  });
  writeFileSync(file, legacy);
  const old = createWardrobe(root, worldId);
  expect(old.list(true)).toMatchObject({
    locked: false,
    current: first.id,
    version: 1,
    outfit: "original",
  });
  expect(readFileSync(file, "utf8")).toBe(legacy);
  const lock = { version: 1, id: first.id, body: "petite", confirm: true };
  for (const change of [{ confirm: false }, { id: "moon" }, { version: 0 }])
    expect(() =>
      old.change("lock_avatar", { ...lock, ...change }, false, true),
    ).toThrow();
  old.change("lock_avatar", lock, false, true);
  expect(() =>
    old.change("delete_avatar", { id: first.id }, true, false),
  ).toThrow(/定型/);
  expect(() =>
    old.change("unlock_avatar", { version: 2, confirm: true }, true, true),
  ).toThrow(/观测/);
  expect(() =>
    old.change("unlock_avatar", { version: 2, confirm: true }, false, true),
  ).toThrow(/岛主/);
  expect(createWardrobe(root, worldId).list(true)).toMatchObject({
    locked: true,
    current: first.id,
    body: "petite",
    version: 2,
  });
  expect(createWardrobe(root, crypto.randomUUID()).list(true)).toMatchObject({
    locked: false,
    current: "traveler",
  });
  expect(JSON.parse(readFileSync(file, "utf8")).custom).toEqual(custom);
});

test("定型后所有整身通道受保护，服装只能穿在衣柜旁，损坏记录不接受住客写入", () => {
  const root = sandbox(),
    id = crypto.randomUUID(),
    box = createWardrobe(root, id);
  box.change(
    "lock_avatar",
    { version: 0, id: "traveler", confirm: true },
    false,
    true,
  );
  const before = box.list(true);
  for (const [method, args] of [
    ["set_avatar", { id: "moon" }],
    ["save_avatar", { name: "重画", colors: { eyes: "#111111" }, equip: true }],
    ["draw_avatar", { name: "团子", pixels: "1".repeat(64), equip: false }],
    [
      "upload_avatar",
      {
        name: "整身",
        rgba: Buffer.alloc(3744, 255).toString("base64"),
        equip: true,
      },
    ],
    ["lock_avatar", { version: 1, id: "traveler", confirm: true }],
  ] as const)
    expect(() =>
      box.change(method, args, method === "upload_avatar", false, true),
    ).toThrow(/定型/);
  for (const args of [
    { ...design, equip: true },
    { ...design, body: "petite" },
    { ...design, pixels: "9".repeat(64) },
    { ...design, primary: "red" },
  ])
    expect(() => box.change("save_outfit", args, false, true)).toThrow();
  expect(box.list(true)).toEqual(before);
  const shirt = box.change("save_outfit", design, false, true);
  expect(box.list(false).outfits.at(-1)).not.toHaveProperty("pixels");
  expect(() =>
    box.change("wear_outfit", { id: shirt.id }, true, true, true),
  ).toThrow(/观测/);
  box.change("wear_outfit", { id: shirt.id }, false, true, true);
  expect(() =>
    box.change("delete_outfit", { id: shirt.id }, true, false),
  ).toThrow(/换下/);
  box.change("wear_outfit", { id: "original" }, false, true, true);
  box.change("delete_outfit", { id: shirt.id }, true, false);
  expect(box.list(true).outfits).toEqual(before.outfits);
  const dir = join(root, "avatars"),
    file = join(dir, readdirSync(dir)[0]);
  const corrupt = JSON.parse(readFileSync(file, "utf8"));
  delete corrupt.locked;
  writeFileSync(file, JSON.stringify(corrupt));
  const damaged = createWardrobe(root, id);
  expect(damaged.warning).toBeTruthy();
  expect(() =>
    damaged.change("set_avatar", { id: "moon" }, false, true),
  ).toThrow(/恢复/);
  expect(readFileSync(file, "utf8")).toBe(JSON.stringify(corrupt));
});

test("真实本机调用：署名只邀请一次，行动预算、暂停、换装与重启相互独立", async () => {
  const dir = sandbox();
  let shirt = "";
  for (const first of [true, false]) {
    const { app, owner } = createIsland(dir);
    try {
      const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      );
      const admin = connect(owner, port),
        agent = connect((await admin("start_activity")).data.token, port);
      if (first) {
        expect(
          (await agent("sign_profile", { name: "松子" })).avatarNotice,
        ).toContain("跳过");
        expect((await agent("glance")).avatarNotice).toBeUndefined();
        await agent("lock_avatar", {
          version: 0,
          id: "traveler",
          confirm: true,
          body: "petite",
        });
        await expect(
          agent("wear_outfit", { id: "pine" }),
        ).rejects.toMatchObject({ code: "OUT_OF_RANGE" });
        const move = await agent("play", { goal: "closet" });
        expect(move.activity.actions).toBe(28);
        const before = await admin("snapshot");
        expect(atCloset(before.data.room)).toBe(true);
        await admin("pause_world");
        await expect(
          agent("wear_outfit", { id: "pine" }),
        ).rejects.toMatchObject({ code: "WORLD_PAUSED" });
        await admin("resume_world");
        const result = await agent("save_outfit", { ...design, equip: true });
        shirt = result.data.id;
        expect(result.activity.actions).toBe(move.activity.actions);
        const after = await admin("snapshot");
        for (const key of ["minutes", "room", "wet", "feel", "umbrella"])
          expect(after.data[key]).toEqual(before.data[key]);
      }
      const list = (await agent("get_avatar")).data;
      expect(list).toMatchObject({
        current: "traveler",
        locked: true,
        body: "petite",
        outfit: shirt,
      });
      expect((await admin("get_avatar")).data.outfits.at(-1)).toMatchObject(
        design,
      );
      await expect(
        agent("unlock_avatar", { version: list.version, confirm: true }),
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
      await agent("end_activity");
      if (!first) {
        const control = await takeControl(owner, port);
        await control("unlock_avatar", {
          version: list.version,
          confirm: true,
        });
        await control("set_avatar", { id: "strawHat" });
        expect((await admin("get_avatar")).data).toMatchObject({
          locked: false,
          body: "classic",
          outfit: "original",
        });
        await expect(
          control("wear_outfit", { id: "tide" }),
        ).rejects.toMatchObject({ code: "OUTFIT_UNSUPPORTED" });
      }
    } finally {
      await app.close();
    }
  }
});
