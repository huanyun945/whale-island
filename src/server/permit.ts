import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { atomic } from "./store";
import { requireRule } from "../core/movement";

const limits = z.strictObject({
  daily: z.int().min(1).max(10),
  cooldown: z.int().min(5).max(1440),
  seconds: z.int().min(60).max(900),
  actions: z.int().min(1).max(30),
  calls: z.int().min(1).max(100),
});
const defaults = {
  daily: 3,
  cooldown: 30,
  seconds: 900,
  actions: 30,
  calls: 100,
};
export const permitConfig = z.discriminatedUnion("enabled", [
  z.strictObject({ enabled: z.literal(false) }),
  limits.partial().extend({
    enabled: z.literal(true),
    confirm: z.literal(true),
    rotate: z.boolean().optional(),
    mailbox: z.boolean().optional(),
  }),
]);
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const schema = limits.extend({
  mailbox: z.boolean().default(false),
  worldId: z.uuid(),
  schemaVersion: z.literal(1),
  passHash: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .nullable(),
  day: z.string(),
  used: z.int().nonnegative(),
  lastAt: z.int().nonnegative().nullable(),
  receipts: z.array(z.string().length(64)).max(100),
  configId: z.string().nullable(),
});
function day(ms: number) {
  const d = new Date(ms);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
export function createPermit(
  root: string,
  worldId: string,
  now: () => number,
  available: boolean,
) {
  const file = join(root, "permits", `${worldId}.json`);
  const decode = (s: string) => schema.parse(JSON.parse(s));
  let state: z.infer<typeof schema> = {
    ...defaults,
    mailbox: false,
    worldId,
    schemaVersion: 1,
    passHash: null,
    day: day(now()),
    used: 0,
    lastAt: null,
    receipts: [],
    configId: null,
  };
  let broken = false;
  if (available && existsSync(file))
    try {
      const saved = decode(readFileSync(file, "utf8"));
      if (saved.worldId !== worldId) throw Error();
      state = saved;
    } catch {
      broken = true;
    }
  function persist(next: typeof state) {
    mkdirSync(join(root, "permits"), { recursive: true });
    atomic(file, next, decode);
    state = next;
  }
  function view(active: boolean) {
    const { daily, cooldown, seconds, actions, calls, lastAt } = state;
    return {
      available: available && !broken,
      broken,
      enabled: !!state.passHash,
      mailbox: !!state.passHash && state.mailbox,
      daily,
      cooldown,
      seconds,
      actions,
      calls,
      used: state.day === day(now()) ? state.used : 0,
      nextAt: lastAt === null ? 0 : lastAt + cooldown * 60000,
      active,
    };
  }
  function configure(input: z.infer<typeof permitConfig>, rid: string) {
    requireRule(
      available && !broken,
      "PERMIT_DISABLED",
      "该世界不支持自主授权，或许可档需要检查",
    );
    const configId = digest(rid);
    requireRule(
      state.configId !== configId,
      "REQUEST_CONFLICT",
      "许可操作已提交，密钥不会再次显示",
    );
    const pass =
      input.enabled && (input.rotate || !state.passHash)
        ? "wi_pass_" + randomBytes(24).toString("hex")
        : undefined;
    const patch = input.enabled
      ? limits.parse({
          ...limits.parse(viewLimits()),
          ...Object.fromEntries(
            Object.entries(input).filter(([k]) => Object.hasOwn(defaults, k)),
          ),
        })
      : {};
    persist({
      ...state,
      ...patch,
      configId,
      mailbox: input.enabled && (input.mailbox ?? state.mailbox),
      passHash: !input.enabled ? null : pass ? digest(pass) : state.passHash,
    });
    return { ...view(false), ...(pass ? { pass } : {}) };
  }
  function viewLimits() {
    const { daily, cooldown, seconds, actions, calls } = state;
    return { daily, cooldown, seconds, actions, calls };
  }
  function authorize(header: string | undefined) {
    const pass = header?.startsWith("Bearer ") ? header.slice(7) : "";
    requireRule(
      available &&
        !broken &&
        state.passHash &&
        /^wi_pass_[0-9a-f]{48}$/.test(pass) &&
        timingSafeEqual(
          Buffer.from(digest(pass), "hex"),
          Buffer.from(state.passHash, "hex"),
        ),
      "PERMIT_INVALID",
      "自主上岛许可未开通或已失效",
    );
  }
  function reserve(rid: string) {
    const t = now(),
      today = day(t),
      receipt = digest(rid),
      { used, nextAt } = view(false);
    requireRule(
      !state.receipts.includes(receipt),
      "ARRIVE_REPLAY",
      "此次上岛请求已经处理",
    );
    requireRule(t >= nextAt, "COOLDOWN", "还没到下次上岛时间");
    requireRule(used < state.daily, "DAILY_LIMIT", "今天的自主上岛次数已用完");
    persist({
      ...state,
      used: used + 1,
      day: today,
      lastAt: t,
      receipts: [...state.receipts.slice(-99), receipt],
    });
    return viewLimits();
  }
  return { view, configure, authorize, reserve };
}
