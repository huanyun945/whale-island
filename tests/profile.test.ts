import { expect, test } from "vitest";
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { RuleError } from "../src/core/movement";
import { createProfile } from "../src/server/profile";
import { sandbox } from "./sandbox";

const initial = { displayName: null, needsSignature: true, version: 0 };

function rejects(action: () => unknown, code: string) {
  expect(action).toThrowError(expect.objectContaining({ code }));
}

test("仅 Agent 可首次署名；岛主改名保留原名，公开视图不包含原名字段", () => {
  const root = sandbox(),
    profile = createProfile(root, "island");
  expect(profile.get(false)).toStrictEqual(initial);
  expect(profile.get(true)).toStrictEqual({ ...initial, firstName: null });
  rejects(() => profile.sign("岛主", true), "FORBIDDEN");
  rejects(() => profile.sign("访客", undefined as never), "FORBIDDEN");
  rejects(() => profile.rename("代签", 0, true), "PROFILE_UNSIGNED");
  const signed = profile.sign("  浪 花  ", false);
  expect(signed).toStrictEqual({
    displayName: "浪 花",
    needsSignature: false,
    version: 1,
  });
  rejects(() => profile.sign("再来", false), "PROFILE_SIGNED");
  rejects(() => profile.rename("改名", 1, false), "FORBIDDEN");
  const renamed = profile.rename("溪流", 1, true);
  expect(renamed).toStrictEqual({
    displayName: "溪流",
    firstName: "浪 花",
    needsSignature: false,
    version: 2,
  });
  renamed.firstName = "被改动的返回值";
  const reopened = createProfile(root, "island");
  expect(reopened.get(false)).toStrictEqual({
    displayName: "溪流",
    needsSignature: false,
    version: 2,
  });
  expect(reopened.get(true).firstName).toBe("浪 花");
  rejects(() => reopened.sign("再来", false), "PROFILE_SIGNED");
  expect(reopened.rename("海风", 2, true)).toMatchObject({
    version: 3,
    firstName: "浪 花",
  });
});

test("按世界隔离；旧实例重新读盘，不能重复署名或用过期版本覆盖", () => {
  const root = sandbox(),
    old = createProfile(root, "a"),
    active = createProfile(root, "a");
  const other = createProfile(root, "../a");
  active.sign("初雪", false);
  rejects(() => old.sign("晚霞", false), "PROFILE_SIGNED");
  const before = old.get(true);
  const latest = active.rename("夏雨", 1, true);
  rejects(() => old.rename("晚霞", before.version, true), "PROFILE_CHANGED");
  rejects(() => active.rename("晚霞", 1, true), "PROFILE_CHANGED");
  expect(old.get(true)).toStrictEqual(latest);
  expect(other.get(false)).toStrictEqual(initial);
  other.sign("另一位", false);
  expect(createProfile(root, "a").get(true)).toStrictEqual(latest);
});

test("按 Unicode 码点限制长度，保留多语言、姓名分隔符和内部空格", () => {
  const profile = createProfile(sandbox(), "unicode");
  const sixteen = "𠮷".repeat(16);
  rejects(() => profile.sign(sixteen + "一", false), "INVALID_PARAMS");
  expect(profile.sign(sixteen, false).displayName).toBe(sixteen);
  expect(profile.rename("Jose\u0301  阿·花", 1, true).displayName).toBe(
    "José  阿·花",
  );
  expect(profile.rename("सागर نور O'Neil", 2, true).displayName).toBe(
    "सागर نور O'Neil",
  );
});

test("署名与改名共同拒绝非文本、空白、不可见字符、控制符、双向覆盖与注入", () => {
  const profile = createProfile(sandbox(), "invalid");
  const bad = [
    null as never,
    1 as never,
    "",
    " 　 ",
    "\u0301",
    "\u2800",
    "\u3164",
    "\u200b风",
    "风\ufeff",
    "风\u200d",
    "风\u034f",
    "风\u202e",
    "风\u2066雨",
    "\t风",
    "风\n",
    "风\r雨",
    "风\x00",
    "风\x85",
    "风\u2028雨",
    "风\u2029",
    "\ud800",
    "<script>",
    "&lt;b&gt;",
    "${name}",
    "{{name}}",
    '" onload=x',
    "风".repeat(17),
  ];
  for (const name of bad)
    rejects(() => profile.sign(name, false), "INVALID_PARAMS");
  expect(profile.get(false)).toStrictEqual(initial);
  profile.sign("海星", false);
  const before = profile.get(true);
  for (const name of bad)
    rejects(() => profile.rename(name, 1, true), "INVALID_PARAMS");
  expect(profile.get(true)).toStrictEqual(before);
});

test("损坏、缺失或不属于此世界的资料均不可重新署名，错误不包含原文", () => {
  const root = sandbox(),
    profile = createProfile(root, "one");
  profile.sign("样例名", false);
  const base = join(root, "profiles"),
    dir = join(base, readdirSync(base)[0]);
  const file = join(dir, "profile.json");
  const saved = JSON.parse(readFileSync(file, "utf8"));
  for (const text of [
    "{样例名",
    "{}",
    JSON.stringify({ ...saved, version: 0 }),
    JSON.stringify({ ...saved, needsSignature: true }),
    JSON.stringify({ ...saved, schemaVersion: 2 }),
    JSON.stringify({ ...saved, worldId: "two" }),
    JSON.stringify({ ...saved, firstName: null }),
    JSON.stringify({ ...saved, displayName: "<b>" }),
    JSON.stringify({ ...saved, displayName: "不一致" }),
  ]) {
    writeFileSync(file, text);
    expect(() => profile.get(false)).toThrow(RuleError);
    expect(() => profile.get(false)).not.toThrow(/样例名/);
    rejects(() => profile.rename("改名", 1, true), "PROFILE_UNAVAILABLE");
    rejects(
      () => createProfile(root, "one").sign("重签", false),
      "PROFILE_UNAVAILABLE",
    );
    expect(readFileSync(file, "utf8")).toBe(text);
  }
  unlinkSync(file);
  rejects(
    () => createProfile(root, "one").sign("重签", false),
    "PROFILE_UNAVAILABLE",
  );
  expect(readdirSync(dir)).toEqual([]);
});

test("并行写锁已被占用时不动原文件或其他实例的锁", () => {
  const root = sandbox(),
    profile = createProfile(root, "one");
  profile.sign("星光", false);
  const base = join(root, "profiles"),
    key = readdirSync(base)[0];
  mkdirSync(join(base, `${key}.lock`));
  rejects(() => profile.rename("月光", 1, true), "PROFILE_UNAVAILABLE");
  expect(readdirSync(base)).toContain(`${key}.lock`);
  expect(profile.get(false).displayName).toBe("星光");
});
