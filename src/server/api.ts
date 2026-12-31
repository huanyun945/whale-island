import Fastify from "fastify";
import serve from "@fastify/static";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";
import { createPermit, permitConfig } from "./permit";
import { z } from "zod";
import { storage, xy } from "./store";
import {
  act,
  view,
  nearby,
  names,
  resources,
  furniture,
  validSite,
  type Action,
} from "../core/game";
import {
  W,
  H,
  neighbors,
  labels,
  stops,
  rows,
  solid,
  props,
  mapVersion,
  harbor,
  pierEntry,
  pierSeat,
} from "../core/map";
import { areas } from "../core/areas";
import { RuleError, requireRule } from "../core/movement";
const empty = z.strictObject({}),
  id = z.strictObject({ id: z.string().min(1).max(80) });
import { glance, outing, type Intent } from "../core/outing";
import {
  travel,
  stationary,
  visibleEvent,
  decide,
  options,
  type Sight,
  type Journey,
} from "../core/scenery";
import items from "../../content/items.json";
const area = z.enum(["home", "tower", "forest", "meadow", "beach"]);
const count = z.int().min(1).max(5).default(1);
import { gardenView } from "../core/garden";
const plot = z.string().max(50).optional();
import { createProfile } from "./profile";
import { createWardrobe, avatarWrites } from "./avatars";
const reads = {
  inspect: z.strictObject({
    topic: z.enum([
      "inventory",
      "garden",
      "nearby",
      "furniture",
      "places",
      "sites",
    ]),
    offset: z.int().min(0).max(1000000).default(0),
  }),
  get_permit: empty,
  get_avatar: empty,
  get_profile: empty,
  get_garden: empty,
  glance: empty,
  get_world_state: empty,
  get_inventory: empty,
  get_map: empty,
  get_activity_status: empty,
  get_nearby_objects: z.strictObject({
    radius: z.int().min(1).max(30).default(6),
  }),
  get_diary_context: z.strictObject({
    limit: z.int().min(1).max(100).default(15),
  }),
  snapshot: z.strictObject({ since: z.int().optional() }),
};
import { atCloset, blocked, closet, fixtures } from "../core/cottage";
const roomFixtures = { ...fixtures, closet };
const characterWrites = {
  play: z.discriminatedUnion("goal", [
    z.strictObject({
      goal: z.enum(["mailbox", "stand", "sunset", "closet", "harbor"]),
    }),
    z.strictObject({
      goal: z.enum(["examine", "pick", "retrieve", "seat"]),
      ...id.shape,
    }),
    z
      .strictObject({
        goal: z.literal("approach"),
        id: id.shape.id.optional(),
        x: xy.x.optional(),
        y: xy.y.optional(),
      })
      .refine(
        (p) =>
          p.id !== undefined
            ? p.x === undefined && p.y === undefined
            : p.x !== undefined && p.y !== undefined,
        "请选择一个物件或一对坐标",
      ),
    z.strictObject({
      goal: z.literal("place_at"),
      item: z.enum(furniture),
      ...xy,
    }),
    z.strictObject({
      goal: z.enum(["enter", "exit", "warm", "window", "sit", "nap"]),
    }),
    z.strictObject({
      goal: z.literal("indoor_move"),
      x: z.int().min(1).max(11),
      y: z.int().min(1).max(8),
    }),
    z.strictObject({ goal: z.literal("umbrella"), open: z.boolean() }),
    z.strictObject({
      goal: z.literal("plant"),
      plot,
      crop: z.enum(["radish", "tomato", "flower"]),
    }),
    z.strictObject({ goal: z.literal("water"), plot }),
    z.strictObject({ goal: z.literal("harvest"), plot }),
    z.strictObject({ goal: z.literal("watch") }),
    z.strictObject({ goal: z.literal("continue") }),
    z.strictObject({ goal: z.literal("fish_here") }),
    z.strictObject({ goal: z.literal("fish"), count }),
    z.strictObject({
      goal: z.literal("gather"),
      count,
      area: area.optional(),
      item: z.enum(Object.keys(items.spots)).optional(),
    }),
    z.strictObject({ goal: z.literal("walk"), area }),
    z.strictObject({
      goal: z.literal("rest"),
      minutes: z.int().min(1).max(1440),
      area: area.optional(),
    }),
    z.strictObject({
      goal: z.literal("place"),
      item: z.enum(furniture),
      area: area.optional(),
    }),
  ]),
  move_to: z.strictObject({
    target: z.union([
      z.enum(["home", "tower", "forest", "meadow", "beach"]),
      z.strictObject(xy),
      id,
    ]),
  }),
  interact: id,
  gather: id,
  fish: empty,
  wait: z.strictObject({ minutes: z.int().min(1).max(1440) }),
  place_object: z.strictObject({ ...xy, item: z.enum(furniture) }),
  remove_object: id,
  save_diary: z.strictObject({
    text: z
      .string()
      .max(5000)
      .refine((s) => !!s.trim()),
  }),
};
const params = {
  ...avatarWrites,
  ...reads,
  ...characterWrites,
  sign_profile: z.strictObject({ name: z.string().max(64) }),
  rename_profile: z.strictObject({
    name: z.string().max(64),
    version: z.int().positive(),
  }),
  pause_world: empty,
  resume_world: empty,
  set_control: z.strictObject({ enabled: z.boolean() }),
  start_activity: z.strictObject({
    actions: z.int().min(1).max(30).default(30),
    calls: z.int().min(1).max(100).default(100),
    seconds: z.int().min(1).max(900).default(900),
  }),
  end_activity: empty,
  configure_permit: permitConfig,
};
import { createMailbox } from "./mail/box";
import type { Transport } from "./mail/transport";
import { distance } from "../core/map";
const postbox = props.find((p) => p.kind === "mailbox")!;
const mailMethods = [
  "mail_status",
  "mail_read",
  "mail_list",
  "mail_policy",
  "mail_review",
  "mail_edit",
  "mail_post",
  "mail_write",
];
const mailManagement = ["mail_policy", "mail_review", "mail_edit", "mail_post"];
const offline: Transport = {
  accounts: [],
  async fetch() {
    throw Error("offline");
  },
  async send() {
    throw Error("offline");
  },
};
type Method = keyof typeof params;
const token = () => randomBytes(24).toString("hex");
import type { accountSettings } from "./mail/accounts";
export function createIsland(
  root: string,
  owner = token(),
  now = Date.now,
  roll = Math.random,
  transport: Transport = offline,
  allowPermits = true,
  mailSettings?: ReturnType<typeof accountSettings>,
  // 由未来的本机通信模块提供已核验、未处理的请求标识；绝不向外发送标识或邀请内容。
  towerSignal: Readonly<{ pendingId: string | null }> = { pendingId: null },
) {
  let pending: Sight | undefined;
  const app = Fastify({ bodyLimit: 32768, logger: false }),
    store = storage(root);
  let w = store.load();
  const wardrobe = createWardrobe(root, w.worldId);
  const profile = createProfile(root, w.worldId);
  let offerName = false;
  let observedRequest: string | null = null;
  const permit = createPermit(root, w.worldId, now, allowPermits);
  let autonomous = false;
  let mailAccess = false;
  const mail = createMailbox(root, w.worldId, transport);
  if (transport.accounts.length) {
    let timer: ReturnType<typeof setInterval>;
    app.addHook("onListen", async () => {
      void mail.sync();
      timer = setInterval(() => void mail.sync(), 180000);
      timer.unref();
    });
    app.addHook("onClose", async () => clearInterval(timer));
  }
  let mailBusy = false;
  function pushNotice() {
    try {
      return mail.notify();
    } catch {
      return undefined;
    }
  }
  let session = {
    token: "",
    actions: 0,
    calls: 0,
    expires: 0,
    failed: 0,
    reason: "INACTIVE",
  };
  const expire = () => {
    if (!session.reason && now() >= session.expires) session.reason = "EXPIRED";
  };
  function status() {
    const { token: _, ...s } = session;
    return {
      ...s,
      active: !s.reason,
      ...(!s.reason && pending
        ? {
            sight: pending.watched ? pending.detail : pending.title,
            choices: options(pending),
          }
        : {}),
    };
  }
  // 仅本次服务内有效。单独记住已使用的开关请求号，普通回执淘汰后也不能重放开启。
  let controlId: string | undefined;
  const controlRequests = new Set<string>();
  const history = new Map<string, { body: string; data: unknown }>();
  function needsControl(method: string, body: unknown) {
    if (Object.hasOwn(characterWrites, method) || method === "mail_write")
      return true;
    if (!Object.hasOwn(avatarWrites, method)) return false;
    const p = body as { id?: string; equip?: boolean } | null;
    switch (method) {
      case "save_avatar":
      case "upload_avatar":
      case "draw_avatar":
      case "save_outfit":
        return p?.equip === true;
      case "delete_avatar":
        return p?.id === wardrobe.list(true).current;
      case "delete_outfit":
        return p?.id === wardrobe.list(true).outfit;
      default:
        return true;
    }
  }
  const state = () => ({
    ...view(w),
    sites: neighbors(w.player).filter((p) => validSite(w, p)),
  });
  function start(
    p: { actions: number; calls: number; seconds: number },
    auto: boolean,
    needsSignature: boolean,
  ) {
    controlId = undefined;
    pending = undefined;
    autonomous = auto;
    mailAccess = !auto || permit.view(true).mailbox;
    offerName = needsSignature;
    observedRequest = null;
    session = {
      token: token(),
      actions: p.actions,
      calls: p.calls,
      failed: 0,
      reason: "",
      expires: now() + p.seconds * 1000,
    };
    return { token: session.token };
  }
  function inspect({ topic, offset }: z.infer<typeof reads.inspect>) {
    const position = w.shelter.room ?? w.player;
    const title = `${w.shelter.room ? "屋内" : "岛上"}(${position.x},${position.y})`;
    let lines: string[];
    switch (topic) {
      case "inventory":
        lines = Object.entries(w.inventory)
          .filter(([, n]) => n > 0)
          .map(([k, n]) => `${names[k]}(${k})×${n}`);
        break;
      case "furniture":
        lines = w.placed.map(
          (o) =>
            `${names[o.kind]} ${o.id} @${o.x},${o.y}${o.id === view(w).seat?.id ? " 坐着" : ""}`,
        );
        break;
      case "sites":
        lines = state().sites.map((p) => `${p.x},${p.y}`);
        break;
      case "places":
        lines = Object.entries(stops).map(
          ([k, p]) => `${labels[k as keyof typeof stops]}(${k}) ${p.x},${p.y}`,
        );
        lines.push(`灯塔东侧·潮汐码头(harbor) ${harbor.x},${harbor.y}`);
        break;
      case "garden":
        lines = gardenView(w).map(
          (p) =>
            `${p.id} ${p.crop ? names[p.crop] + (p.stage === "ripe" ? " 可收获" : ` 还需${p.remaining}分钟${p.watered ? " 已浇水" : ""}`) : "空地"}`,
        );
        break;
      case "nearby":
        lines = w.shelter.room
          ? Object.entries(roomFixtures).map(
              ([k, p]) => `${p.title}(${k}) ${p.x},${p.y}`,
            )
          : nearby(w, 6).map(
              (p) =>
                `${p.label} ${p.id} 距${p.distance}格${p.gatherable ? " 可采集" : ""}`,
            );
        break;
    }
    const page = lines.slice(offset, offset + 8);
    return `${title} · ${page.join("；") || "暂无条目"}${offset + 8 < lines.length ? ` · 续查 offset=${offset + 8}` : ""}`;
  }
  function execute(name: Method, p: Record<string, any>, admin: boolean) {
    if (name === "get_permit")
      return permit.view(autonomous && !session.reason);
    if (name === "configure_permit")
      throw new RuleError("FORBIDDEN", "请从授权面板操作");
    switch (name) {
      case "inspect":
        return inspect(reads.inspect.parse(p));
      case "get_avatar":
        return wardrobe.list(admin);
      case "wear_outfit":
      case "save_outfit":
        if (name === "wear_outfit" || p.equip)
          requireRule(!w.clock.paused, "WORLD_PAUSED", "世界已暂停");
        return wardrobe.change(
          name,
          p,
          admin,
          !session.reason,
          atCloset(w.shelter.room),
        );
      case "lock_avatar":
      case "unlock_avatar":
      case "delete_outfit":
      case "set_avatar":
      case "save_avatar":
      case "upload_avatar":
      case "draw_avatar":
      case "delete_avatar":
        return wardrobe.change(name, p, admin, !session.reason);
      case "get_profile":
        return profile.get(admin);
      case "sign_profile":
        return profile.sign(p.name, admin);
      case "rename_profile":
        return profile.rename(p.name, p.version, admin);
      case "get_garden":
        return gardenView(w);
      case "glance":
        return glance(w);
      case "get_world_state":
        return state();
      case "get_map":
        if (w.shelter.room)
          return {
            indoors: true,
            width: 13,
            height: 10,
            solid: blocked,
            fixtures: roomFixtures,
            bounds: { x: [1, 11], y: [1, 8] },
          };
        return {
          mapVersion,
          width: W,
          height: H,
          rows,
          areas,
          solid: [...solid],
          pier: { entry: pierEntry, end: harbor, seat: pierSeat },
          stops,
          labels,
          placed: w.placed,
          landmarks: props.filter((o) =>
            ["sign", "tower", "house", "mailbox"].includes(o.kind),
          ),
        };
      case "get_nearby_objects":
        return nearby(w, p.radius);
      case "get_inventory":
        return { items: w.inventory, names, furniture };
      case "get_diary_context":
        return {
          state: view(w),
          events: w.log
            .slice(-p.limit)
            .map(visibleEvent)
            .map(({ path, ...e }) => e),
        };
      case "get_activity_status":
        return status();
      case "snapshot":
        return p.since === w.revision
          ? null
          : {
              ...state(),
              garden: gardenView(w),
              inventory: w.inventory,
              resources: resources(w),
              placed: w.placed,
              nearby: nearby(w, 6),
              log: w.log.slice(-20),
              recovery: store.recovery,
            };
      case "start_activity":
        requireRule(session.reason, "ACTIVITY_BUSY", "已有活动在进行");
        return start(
          params.start_activity.parse(p),
          false,
          profile.get(false).needsSignature,
        );
      case "end_activity":
        session.reason = "STOPPED";
        return status();
      case "save_diary":
        return store.diary(w, p.text);
      default: {
        const result = act(w, { ...p, name } as Action);
        const plan = stationary(
          w,
          { world: result.world, steps: 1, summary: "" },
          roll,
          !session.reason && session.actions > 1 && session.calls > 0,
        );
        store.commit(result.world);
        w = result.world;
        if (name !== "pause_world" && name !== "resume_world")
          pending = plan.sight;
        return {
          event: visibleEvent(result.event),
          gained: result.gained,
          state: state(),
        };
      }
    }
  }
  app.setErrorHandler((err: any, _, reply) => {
    const code = err.statusCode ?? 500;
    reply.code(code).send({
      ok: false,
      error: { code: "BAD_REQUEST", message: "请求格式或大小不符合要求" },
    });
  });
  // 凭据绝不能走普通操作的请求缓存、日志或 Agent 错误回包。
  for (const action of ["mail_accounts", "mail_configure"]) {
    app.post("/api/v1/" + action, (req, reply) => {
      reply.header("Cache-Control", "no-store");
      const fail = (status: number, code: string, message: string) =>
        reply.code(status).send({ ok: false, error: { code, message } });
      if (req.headers.authorization !== `Bearer ${owner}`)
        return fail(403, "FORBIDDEN", "仅岛主可管理邮箱配置");
      if (!mailSettings)
        return fail(403, "MAIL_CONFIG_UNAVAILABLE", "当前服务未开启邮箱配置");
      try {
        if (action === "mail_configure") {
          const rid = req.headers["x-request-id"];
          if (!allowPermits)
            return fail(403, "MAIL_CONFIG_UNAVAILABLE", "预览不能保存邮箱配置");
          if (typeof rid !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(rid))
            return fail(400, "INVALID_REQUEST_ID", "需要请求标识");
          mailSettings.update(req.body);
        } else if (!empty.safeParse(req.body).success)
          return fail(400, "INVALID_PARAMS", "请勿携带额外参数");
        return { ok: true, data: mailSettings.info(transport.accounts) };
      } catch (e) {
        if (e instanceof RuleError)
          return fail(
            e.code === "INVALID_PARAMS" ? 400 : 409,
            e.code,
            e.message,
          );
        return fail(500, "MAIL_CONFIG_FAILED", "无法处理邮箱配置");
      }
    });
  }
  app.post("/api/v1/arrive", (req, reply) => {
    reply.header("Cache-Control", "no-store");
    expire();
    try {
      permit.authorize(req.headers.authorization);
      const rid = req.headers["x-request-id"];
      requireRule(
        typeof rid === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(rid),
        "INVALID_REQUEST_ID",
        "请提供请求标识",
      );
      requireRule(
        empty.safeParse(req.body).success,
        "INVALID_PARAMS",
        "自主活动的预算由岛主决定",
      );
      requireRule(!w.clock.paused, "WORLD_PAUSED", "世界暂停中");
      requireRule(session.reason, "ACTIVITY_BUSY", "已有住客在活动");
      const needsSignature = profile.get(false).needsSignature;
      const limits = permit.reserve(rid);
      const data = start(limits, true, needsSignature);
      return { ok: true, data, activity: status(), revision: w.revision };
    } catch (e) {
      if (e instanceof RuleError)
        return reply
          .code(e.code === "PERMIT_INVALID" ? 401 : 409)
          .send({ ok: false, error: { code: e.code, message: e.message } });
      return reply.code(500).send({
        ok: false,
        error: { code: "PERMIT_FAILED", message: "暂不能申请活动" },
      });
    }
  });
  app.post<{ Params: { method: string } }>(
    "/api/v1/:method",
    async (req, reply) => {
      reply.header("Cache-Control", "no-store");
      expire();
      const name = req.params.method as Method,
        admin = req.headers.authorization === `Bearer ${owner}`;
      const agent =
        !!session.token &&
        req.headers.authorization === `Bearer ${session.token}`;
      const fail = (code: string, message: string, http = 409) =>
        reply.code(http).send({
          ok: false,
          error: { code, message },
          ...(admin || agent
            ? { activity: status(), revision: w.revision }
            : {}),
        });
      if (!admin && !agent)
        return fail("UNAUTHORIZED", "需要有效的本地访问令牌", 401);
      if (
        !admin &&
        [
          "get_permit",
          "configure_permit",
          "unlock_avatar",
          "delete_outfit",
          "delete_avatar",
          "upload_avatar",
          "rename_profile",
          "snapshot",
          "set_control",
          "start_activity",
          "pause_world",
          "resume_world",
        ].includes(name)
      ) {
        if (!session.reason) {
          session.calls--;
          session.failed++;
          if (session.calls <= 0 || session.failed >= 5)
            session.reason =
              session.calls <= 0 ? "BUDGET_EXHAUSTED" : "TOO_MANY_ERRORS";
        }
        return fail("FORBIDDEN", "此操作需要岛主管理权限", 403);
      }
      const method = req.params.method,
        isMail = mailMethods.includes(method);
      const write =
          !Object.hasOwn(reads, name) &&
          !["mail_list", "mail_read", "mail_status"].includes(method),
        rid = req.headers["x-request-id"],
        cacheKey = `${admin ? "owner" : session.token}:${rid}`;
      const body = JSON.stringify([name, req.body]);
      const controlling =
        admin &&
        !!session.reason &&
        !!controlId &&
        req.headers["x-island-control"] === controlId;
      // 先校验当前页面，再查写操作的回执，避免旧页面用原请求号继续操作。
      if (admin && needsControl(method, req.body) && !controlling)
        return !session.reason
          ? fail("AGENT_CONTROL", "请先结束当前住客的活动")
          : fail("CONTROL_REQUIRED", "请先在本页开启代控", 403);
      if (admin && write && controlRequests.has(cacheKey))
        return fail("REQUEST_CONFLICT", "代控请求已处理，请勿重复使用请求标识");
      if (name === "configure_permit" && admin) {
        if (typeof rid !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(rid))
          return fail("INVALID_REQUEST_ID", "请提供请求标识", 400);
        const input = permitConfig.safeParse(req.body);
        if (!input.success)
          return fail("INVALID_PARAMS", "请确认自主上岛范围和额度", 400);
        if (history.has(cacheKey))
          return fail("REQUEST_CONFLICT", "请求已处理，不重复显示密钥");
        try {
          const data = permit.configure(input.data, rid);
          if (autonomous) {
            session.reason = "REVOKED";
            session.token = "";
            pending = undefined;
            autonomous = false;
          }
          history.set(cacheKey, { body: "permit", data: null });
          if (history.size > 512) history.delete(history.keys().next().value!);
          return { ok: true, data, activity: status(), revision: w.revision };
        } catch (e) {
          if (e instanceof RuleError) return fail(e.code, e.message);
          return fail("PERMIT_FAILED", "许可未能保存", 500);
        }
      }
      if (agent && autonomous && session.reason)
        return fail("ACTIVITY_STOPPED", "本次自主活动已结束");
      if (!isMail && write && rid) {
        const previous = history.get(cacheKey);
        if (previous)
          return previous.body === body
            ? previous.data
            : fail("REQUEST_CONFLICT", "请求标识已被其他操作使用");
      }
      if (agent && session.reason)
        return fail(
          session.reason === "BUDGET_EXHAUSTED"
            ? session.reason
            : "ACTIVITY_STOPPED",
          "这次活动已结束",
        );
      if (
        admin &&
        !session.reason &&
        write &&
        !mailManagement.includes(method) &&
        !Object.hasOwn(avatarWrites, name) &&
        ![
          "pause_world",
          "resume_world",
          "end_activity",
          "start_activity",
        ].includes(name)
      )
        return fail("AGENT_CONTROL", "请先结束当前住客的活动");
      if (mailBusy && agent && write && name !== "end_activity")
        return fail("MAIL_BUSY", "寄件正在处理");
      const caller = session;
      if (agent) session.calls--;
      let spent = 1;
      const settle = (ok: boolean) => {
        if (!agent || caller !== session) return;
        if (ok && write) session.actions -= spent;
        if (!ok) session.failed++;
        else if (write) session.failed = 0;
        if (!session.reason) {
          if (session.failed >= 5) session.reason = "TOO_MANY_ERRORS";
          else if (session.actions <= 0 || session.calls <= 0)
            session.reason = "BUDGET_EXHAUSTED";
        }
      };
      try {
        if (isMail) {
          if (agent && !mailAccess)
            throw new RuleError("FORBIDDEN", "岛主未为自主活动开放信箱");
          if (!admin && mailManagement.includes(method))
            throw new RuleError("FORBIDDEN", "仅岛主可管理信箱");
          if ((agent && method !== "mail_status") || method === "mail_write") {
            requireRule(
              !w.shelter.room && distance(w.player, postbox) <= 1,
              "OUT_OF_RANGE",
              "请先走到门口信箱旁",
            );
            requireRule(!w.clock.paused, "WORLD_PAUSED", "世界已暂停");
          }
          const locked = agent && write;
          if (locked) mailBusy = true;
          try {
            const data = await mail.handle(
              method,
              req.body,
              admin,
              typeof rid === "string" ? rid : "",
            );
            if (agent && caller !== session)
              return reply.code(409).send({
                ok: false,
                error: { code: "ACTIVITY_STOPPED", message: "活动已切换" },
              });
            settle(true);
            expire();
            return { ok: true, data, revision: w.revision, activity: status() };
          } finally {
            if (locked) mailBusy = false;
          }
        }
        requireRule(
          Object.hasOwn(params, name),
          "UNKNOWN_METHOD",
          "没有这个接口",
        );
        if (write)
          requireRule(
            typeof rid === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(rid),
            "INVALID_REQUEST_ID",
            "写操作需要 X-Request-Id",
          );
        const input = params[name].safeParse(req.body);
        if (!input.success) {
          settle(false);
          return fail(
            "INVALID_PARAMS",
            input.error.issues
              .map((i) => `${i.path.join(".")}: ${i.message}`)
              .join("; "),
            400,
          );
        }
        if (name === "set_control") {
          const { enabled } = input.data as z.infer<typeof params.set_control>;
          if (!enabled && !controlling)
            return fail("CONTROL_REQUIRED", "只能关闭本页开启的代控", 403);
          controlId = enabled ? token() : undefined;
          controlRequests.add(cacheKey);
          // 不缓存或重发 controlId；再次显式开启会使上一页的凭据失效。
          return {
            ok: true,
            data: { enabled, controlId },
            revision: w.revision,
            activity: status(),
          };
        }
        let data: unknown;
        if (name === "play") {
          const intent = input.data as
            Intent | { goal: "watch" | "continue" | "fish_here" };
          if (agent && !mailAccess && intent.goal === "mailbox")
            throw new RuleError("FORBIDDEN", "岛主未为自主活动开放信箱");
          let plan: Journey;
          if (
            intent.goal === "watch" ||
            intent.goal === "continue" ||
            intent.goal === "fish_here"
          ) {
            requireRule(
              agent && pending && !session.reason,
              "NO_SIGHT",
              "当前没有等待选择的途中见闻",
            );
            plan = decide(w, pending, intent.goal, session.actions);
          } else {
            plan = agent
              ? travel(
                  w,
                  intent as Intent,
                  session.actions,
                  session.calls,
                  roll,
                )
              : stationary(w, outing(w, intent as Intent, 10), roll, false);
          }
          spent = plan.steps;
          expire();
          requireRule(
            !agent || !session.reason,
            "ACTIVITY_STOPPED",
            "活动已到期，未提交行程",
          );
          if (spent) {
            store.commit(plan.world, w.revision);
            w = plan.world;
          }
          if (agent) pending = plan.sight;
          data = plan.summary;
        } else {
          data = execute(name, input.data, admin);
          if (Object.hasOwn(avatarWrites, name)) spent = 0;
          if (name === "sign_profile") {
            spent = 0;
            offerName = false;
          }
        }
        // 不轮询模型。只在正常观察或行动后，且灯塔在附近时提示一次。
        const signal = towerSignal.pendingId;
        if (agent && (name === "glance" || name === "play")) {
          if (!signal) observedRequest = null;
          else if (
            signal !== observedRequest &&
            typeof data === "string" &&
            !w.shelter.room &&
            !w.clock.paused &&
            view(w).area === "tower" &&
            distance(w.player, stops.tower) <= 14
          ) {
            data += " · 灯塔上层的窗在闪，有新的连接请求。";
            observedRequest = signal;
          }
        }
        const invite =
          agent &&
          offerName &&
          ["glance", "get_world_state", "play"].includes(name);
        if (invite) offerName = false;
        settle(true);
        if (session.reason) pending = undefined;
        const result = {
          ok: true,
          data: name === "get_activity_status" ? status() : data,
          ...(admin && name === "snapshot"
            ? {
                controlling,
                unread: mail.unread(),
                requestPending: !!signal,
                profile: profile.get(true),
                avatarVersion: wardrobe.version,
              }
            : {}),
          ...(name === "sign_profile" && !wardrobe.locked && !wardrobe.warning
            ? {
                avatarNotice:
                  "可用 avatar list 查看形象，满意再 lock 定型，以后只换衣。也可以跳过。",
              }
            : {}),
          ...(invite
            ? { profileNotice: "门牌尚未署名，可用 sign 写下自己的名字。" }
            : {}),
          ...(agent &&
          mailAccess &&
          ["glance", "play", "get_world_state"].includes(name) &&
          !w.clock.paused
            ? { mailNotice: pushNotice() }
            : {}),
          revision: w.revision,
          activity: status(),
        };
        if (write) {
          const { mailNotice: _, ...receipt } = result;
          history.set(cacheKey, { body, data: receipt });
          if (history.size > 512) history.delete(history.keys().next().value!);
        }
        return result;
      } catch (e) {
        settle(false);
        if (e instanceof RuleError)
          return fail(
            e.code,
            e.message,
            e.code === "FORBIDDEN"
              ? 403
              : e.code === "INVALID_PARAMS"
                ? 400
                : 409,
          );
        if (isMail)
          return fail(
            "MAIL_FAILED",
            "信箱操作未确认，请查看记录，勿重复寄送",
            500,
          );
        console.error(e);
        return fail("SAVE_FAILED", "访问存档失败，行动未提交", 500);
      }
    },
  );
  app.register(serve, { root: resolve("dist"), wildcard: true });
  return { app, owner };
}
