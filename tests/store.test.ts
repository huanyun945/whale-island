import { test, expect } from "vitest";
import { readFileSync, readdirSync, writeFileSync, unlinkSync } from "node:fs";
import { act } from "../src/core/game";
import { storage, atomic } from "../src/server/store";
import { sandbox } from "./sandbox";
test("世界重载、五份滚动备份、损坏跳过、日记独立", () => {
  const root = sandbox(),
    s = storage(root);
  let w = s.load();
  w = act(w, { name: "place_object", item: "chair", x: 27, y: 33 }).world;
  s.commit(w);
  for (let i = 0; i < 7; i++) {
    w = act(w, { name: "wait", minutes: 50 }).world;
    s.commit(w);
  }
  s.diary(w, "自己写的文字");
  expect(storage(root).load()).toEqual(w);
  const backups = readdirSync(root + "/backups");
  expect(backups).toHaveLength(5);
  writeFileSync(root + "/saves/world.json", "{");
  writeFileSync(root + "/backups/" + backups.at(-1), "{}");
  expect(storage(root).load().revision).toBe(6);
  expect(readdirSync(root + "/diaries")).toHaveLength(1);
  expect(readdirSync(root + "/saves")).toHaveLength(2);
});
test("损坏无备份、缺失主档、未知版本、写入验证失败不静默重置", () => {
  const root = sandbox(),
    s = storage(root),
    file = root + "/saves/world.json",
    w = s.load();
  expect(() =>
    atomic(file, {}, () => {
      throw Error();
    }),
  ).toThrow();
  expect(s.load()).toEqual(w);
  writeFileSync(file, "bad");
  expect(s.load).toThrow();
  expect(readFileSync(file, "utf8")).toBe("bad");
  atomic(file, w);
  s.commit(act(w, { name: "wait", minutes: 2 }).world);
  atomic(file, { ...w, schemaVersion: 9 });
  expect(s.load).toThrow(/版本/);
  unlinkSync(file);
  expect(s.load()).toEqual(w);
});
