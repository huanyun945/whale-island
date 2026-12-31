import { test, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { sandbox } from "./sandbox";
import { accountSettings } from "../src/server/mail/accounts";
import { createIsland } from "../src/server/api";
import { connect } from "../examples/agent";
import type { Vault } from "../src/server/mail/vault";
const vault: Vault = {
  available: true,
  seal: (s) => Buffer.from(s).toString("base64"),
  open: (s) => Buffer.from(s, "base64").toString(),
};
const address = crypto.randomUUID() + "@gmail.com",
  secret = crypto.randomUUID();
test("页面账号保存仅本地加密，重启后加载；不得泄密或联网测试", async () => {
  const d = sandbox(),
    settings = accountSettings(d, false, {}, vault),
    { app, owner } = createIsland(
      d,
      undefined,
      Date.now,
      Math.random,
      undefined,
      true,
      settings,
    );
  try {
    const port = Number(
        new URL(await app.listen({ host: "127.0.0.1", port: 0 })).port,
      ),
      admin = connect(owner, port),
      agent = connect((await admin("start_activity")).data.token, port);
    await expect(agent("mail_accounts")).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    const before = (await admin("mail_accounts")).data;
    expect(
      before.accounts.find((a: any) => a.provider === "gmail").pending,
    ).toBe(false);
    const save = {
      op: "save",
      provider: "gmail",
      version: before.version,
      address,
      auth: "app",
      enabled: true,
      secret,
    };
    const changed = await admin("mail_configure", save);
    expect(
      changed.data.accounts.find((a: any) => a.provider === "gmail"),
    ).toMatchObject({ pending: true, enabled: true, address });
    expect(JSON.stringify(changed)).not.toContain(secret);
    await expect(admin("mail_configure", save)).rejects.toMatchObject({
      code: "MAIL_CONFIG_CHANGED",
    });
    const root = readdirSync(join(d, "private"));
    expect(root).toEqual(["mail.dpapi.json"]);
    expect(readFileSync(join(d, "private", root[0]), "utf8")).not.toContain(
      secret,
    );
    expect(readFileSync(join(d, "private", root[0]), "utf8")).not.toContain(
      address,
    );
  } finally {
    await app.close();
  }
  const fresh = accountSettings(d, false, {}, vault);
  expect(
    fresh.info([]).accounts.find((a) => a.provider === "gmail"),
  ).toMatchObject({ enabled: true, address, pending: false });
  expect(fresh.startup.WHALE_MAIL_GMAIL_APP_PASSWORD).toBe(secret);
  const mocked = {
    ...vault,
    seal: () => {
      throw Error("simulated protector failure");
    },
  };
  expect(() =>
    accountSettings(sandbox(), false, {}, mocked).update(saveForTest()),
  ).toThrow("无法使用当前 Windows 用户加密保存");
});
function saveForTest() {
  return {
    op: "save",
    provider: "163",
    version: 0,
    address: crypto.randomUUID() + "@163.com",
    auth: "code",
    enabled: true,
    secret: crypto.randomUUID(),
  };
}
