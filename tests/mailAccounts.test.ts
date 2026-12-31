import { test, expect } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { sandbox } from "./sandbox";
import { createIsland } from "../src/server/api";
import { accountSettings } from "../src/server/mail/accounts";
import { createTransport } from "../src/server/mail/transport";
import { parseAddresses } from "../src/core/mailAddresses";
import { windowsVault, type Vault } from "../src/server/mail/vault";

// Only synthetic inputs and an offline transport. Never use actual environment accounts.
const vault: Vault = {
  available: true,
  seal: (s) => Buffer.from(s).toString("base64"),
  open: (s) => Buffer.from(s, "base64").toString(),
};
const tag = crypto.randomUUID().replaceAll("-", "");
const appPassword = crypto.randomUUID(),
  refreshToken = crypto.randomUUID(),
  overridePassword = crypto.randomUUID();
const gmail = {
  op: "save",
  provider: "gmail",
  version: 0,
  address: tag + "@gmail.com",
  auth: "app",
  enabled: true,
  secret: appPassword.slice(0, 6) + " " + appPassword.slice(6),
};
const netease = {
  op: "save",
  provider: "163",
  version: 0,
  address: tag + "@163.com",
  auth: "code",
  enabled: true,
  secret: crypto.randomUUID(),
};
test("地址名单：换行、空格、中英文标点混用，去重并定位错误", () => {
  expect(
    parseAddresses(
      "A@example.org，b@example.org; c@example.org；d@example.org,\ne@example.org a@example.org",
    ),
  ).toEqual({
    values: ["a", "b", "c", "d", "e"].map((k) => k + "@example.org"),
    error: "",
  });
  expect(parseAddresses("a@example.org；abc@").error).toContain("abc@");
  expect(parseAddresses("  ,；").values).toEqual([]);
  expect(
    parseAddresses(
      Array.from({ length: 101 }, (_, i) => i + "@example.org").join(";"),
    ).error,
  ).toContain("100");
});
test("保存两家、重启加载、同址留空、换址校验、换授权、停用与移除", () => {
  const dir = sandbox(),
    open = () => accountSettings(dir, false, {}, vault),
    a = open();
  a.update(gmail);
  expect(a.startup).toEqual({});
  expect(a.info([]).accounts[1].pending).toBe(true);
  expect(() => a.update(netease)).toThrow("已更改");
  a.update({ ...netease, version: 1 });
  const b = open();
  expect(b.startup.WHALE_MAIL_GMAIL_APP_PASSWORD).toBe(appPassword);
  expect(createTransport(b.startup).accounts.map((o) => o.id)).toEqual([
    "163",
    "gmail",
  ]);
  expect(b.info([]).accounts.every((x) => !x.pending)).toBe(true);
  for (const invalid of [
    { ...gmail, auth: "code" },
    { ...gmail, address: netease.address },
    { ...gmail, address: "new" + gmail.address, secret: "" },
    { ...gmail, refreshToken: "mock" },
    { ...gmail, secret: "", auth: "oauth", clientId: "abc" },
  ])
    expect(() => b.update({ ...invalid, version: 2 })).toThrow();
  b.update({ ...gmail, version: 2, enabled: false, secret: "" });
  expect(b.startup.WHALE_MAIL_GMAIL_APP_PASSWORD).toBeTruthy();
  expect(open().startup.WHALE_MAIL_GMAIL_ADDRESS).toBeUndefined();
  b.update({
    ...gmail,
    version: 3,
    secret: "",
    auth: "oauth",
    clientId: crypto.randomUUID(),
    clientSecret: crypto.randomUUID(),
    refreshToken: refreshToken,
  });
  const c = open();
  expect(c.startup.WHALE_MAIL_GMAIL_REFRESH_TOKEN).toBe(refreshToken);
  expect(c.startup.WHALE_MAIL_GMAIL_APP_PASSWORD).toBeUndefined();
  expect(JSON.stringify(c.info([]))).not.toContain(refreshToken);
  expect(JSON.stringify(c.info([]))).not.toMatch(/clientSecret|refreshToken/);
  c.update({ op: "remove", provider: "gmail", version: 4 });
  expect(open().startup.WHALE_MAIL_GMAIL_ADDRESS).toBeUndefined();
});
test("预览不读取真实配置、环境变量隔离、损坏或加密不可用时拒绝保存", () => {
  const d = sandbox();
  accountSettings(d, false, {}, vault).update(gmail);
  const env = {
    WHALE_MAIL_ENABLE: "1",
    WHALE_MAIL_GMAIL_ADDRESS: gmail.address,
    WHALE_MAIL_GMAIL_APP_PASSWORD: overridePassword,
  };
  const preview = accountSettings(d, true, env, vault);
  expect(preview.startup).toEqual({});
  expect(preview.info([]).accounts[1].address).toBeNull();
  expect(() => preview.update(gmail)).toThrow();
  const override = accountSettings(d, false, env, vault);
  expect(override.startup.WHALE_MAIL_GMAIL_APP_PASSWORD).toBe(overridePassword);
  expect(() => override.update({ ...gmail, version: 1 })).toThrow("启动环境");
  expect(
    accountSettings(d, false, { WHALE_MAIL_ENABLE: "0" }, vault).startup,
  ).toEqual({});
  const file = join(d, "private", "mail.dpapi.json");
  writeFileSync(file, "bad");
  for (const v of [vault, { ...vault, available: false }]) {
    const c = accountSettings(d, false, {}, v);
    expect(c.startup).toEqual({});
    expect(() => c.update(gmail)).toThrow();
    expect(readFileSync(file, "utf8")).toBe("bad");
  }
});
test("仅岛主写配置；不回显凭证、不复用缓存、不连接邮箱", async () => {
  const dir = sandbox(),
    cfg = accountSettings(dir, false, {}, vault),
    { app, owner } = createIsland(
      dir,
      undefined,
      Date.now,
      () => 1,
      undefined,
      true,
      cfg,
    );
  try {
    const send = async (method: string, payload: object, token = owner) =>
      (
        await app.inject({
          method: "POST",
          url: "/api/v1/" + method,
          payload,
          headers: {
            authorization: "Bearer " + token,
            "x-request-id": "same-id",
          },
        })
      ).json();
    const token = (await send("start_activity", {})).data.token;
    for (const method of ["mail_accounts", "mail_configure"])
      expect((await send(method, {}, token)).error.code).toBe("FORBIDDEN");
    const save = await send("mail_configure", netease);
    expect(save.ok).toBe(true);
    expect(save.data.accounts[0]).toMatchObject({
      pending: true,
      active: null,
      enabled: true,
    });
    const query = await send("mail_accounts", {});
    expect(query.data).toEqual(save.data);
    expect((await send("mail_configure", netease)).error.code).toBe(
      "MAIL_CONFIG_CHANGED",
    );
    const bad = await send("mail_configure", {
      ...netease,
      version: 1,
      secret: "fake-" + crypto.randomUUID() + " invalid",
    });
    expect(bad.ok).toBe(false);
    expect(JSON.stringify([save, bad, query])).not.toMatch(
      /fake-|clientSecret|refreshToken/,
    );
  } finally {
    await app.close();
  }
});
test.skipIf(process.platform !== "win32")(
  "Windows 加密账户重新加载，磁盘不含明文",
  () => {
    const v = windowsVault(),
      d = sandbox();
    expect(v.available).toBe(true);
    accountSettings(d, false, {}, v).update(netease);
    const raw = readFileSync(join(d, "private", "mail.dpapi.json"), "utf8");
    expect(raw).not.toContain(netease.secret);
    expect(raw).not.toContain(netease.address);
    expect(
      accountSettings(d, false, {}, v).startup.WHALE_MAIL_163_AUTH_CODE,
    ).toBe(netease.secret);
  },
  30000,
);
