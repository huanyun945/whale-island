import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";
import { requireRule, RuleError } from "../../core/movement";
import { atomic } from "../store";
import { windowsVault, type Vault } from "./vault";

const providers = ["163", "gmail"] as const;
const provider = z.enum(providers),
  version = z.int().nonnegative();
const address = z
  .email()
  .max(254)
  .toLowerCase()
  .refine((a) => a.indexOf("@") <= 64);
const value = z
  .string()
  .min(1)
  .max(4096)
  .regex(/^[!-~]+$/);
const credentials = z.discriminatedUnion("auth", [
  z.strictObject({ auth: z.literal("code"), secret: value }),
  z.strictObject({ auth: z.literal("app"), secret: value }),
  z.strictObject({
    auth: z.literal("oauth"),
    clientId: value,
    clientSecret: value,
    refreshToken: value,
  }),
]);
const account = z.strictObject({ address, enabled: z.boolean(), credentials });
const stateSchema = z.strictObject({
  schemaVersion: z.literal(1),
  version,
  accounts: z.strictObject({
    "163": account.optional(),
    gmail: account.optional(),
  }),
});
const change = z.discriminatedUnion("op", [
  z.strictObject({ op: z.literal("remove"), provider, version }),
  z.strictObject({
    op: z.literal("save"),
    provider,
    version,
    address: z.string().trim().pipe(address),
    auth: z.enum(["app", "code", "oauth"]),
    enabled: z.boolean(),
    secret: z.string().max(4096).optional(),
    clientId: z.string().max(4096).optional(),
    clientSecret: z.string().max(4096).optional(),
    refreshToken: z.string().max(4096).optional(),
  }),
]);
function matches(id: string, email: string, auth: string) {
  return (
    email.endsWith("@" + id + ".com") &&
    (id === "163" ? auth === "code" : auth === "app" || auth === "oauth")
  );
}
function envValues(a: z.infer<typeof account>): NodeJS.ProcessEnv {
  const c = a.credentials;
  if (c.auth === "oauth") {
    const { clientId, clientSecret: key, refreshToken: token } = c;
    return {
      WHALE_MAIL_GMAIL_ADDRESS: a.address,
      WHALE_MAIL_GMAIL_CLIENT_ID: clientId,
      WHALE_MAIL_GMAIL_CLIENT_SECRET: key,
      WHALE_MAIL_GMAIL_REFRESH_TOKEN: token,
    };
  }
  const { secret } = c;
  return c.auth === "code"
    ? { WHALE_MAIL_163_ADDRESS: a.address, WHALE_MAIL_163_AUTH_CODE: secret }
    : {
        WHALE_MAIL_GMAIL_ADDRESS: a.address,
        WHALE_MAIL_GMAIL_APP_PASSWORD: secret,
      };
}

// 启动时冻结生效的配置；保存和移除不影响正在运行的收发队列。
export function accountSettings(
  root: string,
  preview: boolean,
  env: NodeJS.ProcessEnv = {},
  vault?: Vault,
) {
  const dir = join(root, "private"),
    file = join(dir, "mail.dpapi.json");
  const protector = preview ? undefined : (vault ?? windowsVault());
  let state: z.infer<typeof stateSchema> = {
    schemaVersion: 1,
    version: 0,
    accounts: {},
  };
  let reason: "preview" | "unsupported" | "ready" | "locked" = preview
    ? "preview"
    : protector?.available
      ? "ready"
      : "unsupported";
  if (reason === "ready" && protector && existsSync(file))
    try {
      const sealed = z.string().parse(JSON.parse(readFileSync(file, "utf8")));
      const decoded = stateSchema.parse(JSON.parse(protector.open(sealed)));
      for (const id of providers) {
        const a = decoded.accounts[id];
        if (a && !matches(id, a.address, a.credentials.auth)) throw Error();
      }
      state = decoded;
    } catch {
      reason = "locked";
    }
  const initial = state.accounts;
  const overrides = new Set<string>();
  const startup: NodeJS.ProcessEnv = {};
  if (!preview)
    for (const id of providers) {
      const prefix = `WHALE_MAIL_${id.toUpperCase()}_`;
      const entries = Object.entries(env).filter(
        ([key, v]) => key.startsWith(prefix) && v,
      );
      if (env.WHALE_MAIL_ENABLE === "1" && entries.length) {
        overrides.add(id);
        Object.assign(startup, Object.fromEntries(entries));
        continue;
      }
      const saved = initial[id];
      if (saved?.enabled && env.WHALE_MAIL_ENABLE !== "0")
        Object.assign(startup, envValues(saved));
    }
  function info(active: { id: string; address: string }[]) {
    return {
      available: reason === "ready",
      reason,
      version: state.version,
      disabledByEnv: env.WHALE_MAIL_ENABLE === "0",
      accounts: providers.map((provider) => {
        const a = state.accounts[provider],
          before = initial[provider],
          env = overrides.has(provider);
        return {
          provider,
          env,
          active: active.find((t) => t.id === provider)?.address ?? null,
          address: a?.address ?? null,
          auth: a?.credentials.auth ?? null,
          enabled: a?.enabled ?? false,
          pending: !env && !isDeepStrictEqual(a, before),
        };
      }),
    };
  }
  function update(raw: unknown) {
    requireRule(
      reason === "ready" && protector,
      "MAIL_CONFIG_UNAVAILABLE",
      "当前环境不能安全保存邮箱配置",
    );
    const parsed = change.safeParse(raw);
    requireRule(parsed.success, "INVALID_PARAMS", "请检查邮箱地址和必填项");
    const p = parsed.data,
      id = p.provider,
      previous = state.accounts[id];
    requireRule(
      !overrides.has(id),
      "MAIL_ENV_MANAGED",
      "该服务商由启动环境管理，请先移除对应环境配置并重启",
    );
    requireRule(
      p.version === state.version,
      "MAIL_CONFIG_CHANGED",
      "配置已更改，请重新打开后再试",
    );
    const next = {
      ...state,
      version: state.version + 1,
      accounts: { ...state.accounts },
    };
    if (p.op === "remove") {
      requireRule(previous, "MAIL_ACCOUNT", "没有可移除的本机配置");
      delete next.accounts[id];
    } else {
      requireRule(
        matches(id, p.address, p.auth),
        "INVALID_PARAMS",
        "地址后缀或授权方式与服务商不匹配",
      );
      const secret =
        p.auth === "app" ? p.secret?.replaceAll(" ", "") : p.secret;
      const oauth = [p.clientId, p.clientSecret, p.refreshToken];
      requireRule(
        p.auth === "oauth" ? !secret : !oauth.some(Boolean),
        "INVALID_PARAMS",
        "请只使用一种授权方式",
      );
      const retain =
        previous &&
        previous.address === p.address &&
        previous.credentials.auth === p.auth &&
        !secret &&
        !oauth.some(Boolean);
      const auth = credentials.safeParse(
        retain
          ? previous.credentials
          : p.auth === "oauth"
            ? {
                auth: p.auth,
                clientId: p.clientId,
                clientSecret: p.clientSecret,
                refreshToken: p.refreshToken,
              }
            : { auth: p.auth, secret },
      );
      requireRule(
        auth.success,
        "INVALID_PARAMS",
        "请填写完整授权资料。更换邮箱或授权方式需重新填写。",
      );
      next.accounts[id] = {
        address: p.address,
        enabled: p.enabled,
        credentials: auth.data,
      };
    }
    try {
      const sealed = protector.seal(JSON.stringify(next));
      if (
        !sealed ||
        !isDeepStrictEqual(
          stateSchema.parse(JSON.parse(protector.open(sealed))),
          next,
        )
      )
        throw Error();
      mkdirSync(dir, { recursive: true });
      atomic(file, sealed, (text) => {
        if (JSON.parse(text) !== sealed) throw Error();
      });
      state = next;
    } catch {
      throw new RuleError(
        "MAIL_CONFIG_SAVE",
        "无法使用当前 Windows 用户加密保存，原配置未更改",
      );
    }
  }
  return { info, update, startup };
}
