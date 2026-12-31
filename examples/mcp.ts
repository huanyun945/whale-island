import { createHash, randomUUID } from "node:crypto";
import { request as httpRequest } from "node:http";
import { createInterface } from "node:readline";
import { connect, islandFunction, islandTool } from "./agent";

const versions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const { name } = islandFunction;
const session = randomUUID();
const permitPass = process.env.WHALE_PASS;
const tokenValue = process.env.WHALE_TOKEN;
const portValue = process.env.WHALE_PORT ?? "3721";
const configuredPort = Number(portValue);
const passPattern = /^wi_pass_[0-9a-f]{48}$/;
const configError =
  permitPass !== undefined && tokenValue !== undefined
    ? "MULTIPLE_AUTH_MODES"
    : permitPass !== undefined && !passPattern.test(permitPass)
      ? "INVALID_WHALE_PASS"
      : tokenValue === undefined && permitPass === undefined
        ? "MISSING_AUTH"
        : !Number.isInteger(configuredPort) ||
            configuredPort < 1 ||
            configuredPort > 65535
          ? "INVALID_WHALE_PORT"
          : undefined;
const permitMode = permitPass !== undefined && configError === undefined;

type Activity = {
  active: boolean;
  actions: number;
  calls: number;
  reason?: string;
  expires?: number;
  choices?: string[];
};
type JsonObject = Record<string, unknown>;

type PermitError = Error & { code: string; permit: true };

function object(v: unknown): v is JsonObject {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
function safeCode(value: unknown, fallback: string) {
  return typeof value === "string" && /^[A-Z_]{1,64}$/.test(value)
    ? value
    : fallback;
}
function fixedPermitError(code: string): PermitError {
  return Object.assign(new Error("暂时无法获准上岛，请稍后再试"), {
    code: safeCode(code, "ARRIVE_REJECTED"),
    permit: true as const,
  });
}
function activity(value: unknown): Activity | undefined {
  if (!object(value)) return undefined;
  if (
    typeof value.active !== "boolean" ||
    !Number.isInteger(value.actions) ||
    !Number.isInteger(value.calls)
  )
    return undefined;
  const result: Activity = {
    active: value.active as boolean,
    actions: value.actions as number,
    calls: value.calls as number,
  };
  if (typeof value.expires === "number") result.expires = value.expires;
  if (typeof value.reason === "string" && /^[A-Z_]{1,64}$/.test(value.reason))
    result.reason = value.reason;
  if (
    Array.isArray(value.choices) &&
    value.choices.every((choice) => typeof choice === "string")
  )
    result.choices = value.choices;
  return result;
}

const permitSchema = JSON.parse(
  JSON.stringify(islandFunction.parameters),
) as JsonObject;
const permitGoal = permitSchema.properties as JsonObject;
const permitGoals = permitGoal.goal as JsonObject;
if (Array.isArray(permitGoals.enum)) permitGoals.enum.push("arrive");
const firstVariant = Array.isArray(permitSchema.oneOf)
  ? (permitSchema.oneOf.find(
      (variant) =>
        object(variant) &&
        object(variant.properties) &&
        object(variant.properties.goal) &&
        Array.isArray(variant.properties.goal.enum),
    ) as JsonObject | undefined)
  : undefined;
if (firstVariant && object(firstVariant.properties)) {
  const goal = firstVariant.properties.goal as JsonObject;
  if (Array.isArray(goal.enum)) goal.enum.push("arrive");
}
const description = permitMode
  ? `${islandFunction.description} 显式许可模式：首次使用或活动结束后，明确提交 {goal:"arrive"} 申请上岛。信箱默认禁用，须岛主另行开启；寄件仍受账号策略限制。`
  : islandFunction.description;

function error(code: number, message: string) {
  return { error: { code, message } };
}
function content(value: object, isError = false) {
  return {
    result: {
      content: [{ type: "text", text: JSON.stringify(value) }],
      isError,
    },
  };
}
function requestId(kind: string, id: string | number) {
  return createHash("sha256")
    .update(JSON.stringify([session, kind, id]))
    .digest("hex");
}
function permitRequest(pass: string, port: number, rid: string) {
  return new Promise<{ token: string; status: Activity }>((resolve, reject) => {
    let settled = false;
    const fail = (error: PermitError) => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    };
    const req = httpRequest(
      {
        hostname: "127.0.0.1",
        port,
        path: "/api/v1/arrive",
        method: "POST",
        agent: false,
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: `Bearer ${pass}`,
          "Content-Type": "application/json",
          "X-Request-Id": rid,
        },
      },
      (res) => {
        let raw = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("error", () => fail(fixedPermitError("ARRIVE_UNCONFIRMED")));
        res.on("end", () => {
          if (settled) return;
          let result: unknown;
          try {
            result = JSON.parse(raw);
          } catch {
            fail(fixedPermitError("ARRIVE_UNCONFIRMED"));
            return;
          }
          if (
            res.statusCode === 200 &&
            object(result) &&
            result.ok === true &&
            object(result.data) &&
            typeof result.data.token === "string" &&
            result.data.token.length > 0
          ) {
            const status = activity(result.activity);
            if (status?.active === true) {
              settled = true;
              resolve({ token: result.data.token, status });
            } else fail(fixedPermitError("ARRIVE_UNCONFIRMED"));
            return;
          }
          if (object(result) && result.ok === false) {
            fail(
              fixedPermitError(
                object(result.error)
                  ? safeCode(result.error.code, "ARRIVE_REJECTED")
                  : "ARRIVE_REJECTED",
              ),
            );
          } else fail(fixedPermitError("ARRIVE_UNCONFIRMED"));
        });
      },
    );
    req.on("error", () => fail(fixedPermitError("ARRIVE_UNCONFIRMED")));
    req.end("{}");
  });
}

function permitRejection(e: unknown) {
  const rawCode =
    e instanceof Error && "code" in e
      ? (e as Error & { code?: unknown }).code
      : object(e)
        ? e.code
        : undefined;
  const code = safeCode(rawCode, "ARRIVE_REJECTED");
  const hints: Record<string, string> = {
    COOLDOWN: "还在休息，这次先不上岛。",
    DAILY_LIMIT: "今日自主上岛次数已用完。",
    WORLD_PAUSED: "小岛已暂停。",
    ACTIVITY_BUSY: "岛上已有活动，不能接管。",
    PERMIT_INVALID: "许可未开启、已轮换或已撤销。",
    ARRIVE_REQUIRED: "当前不在岛上。想玩时才提交 arrive。",
    ARRIVE_UNCONFIRMED: "无法确认上岛结果，请岛主检查本地服务，不要重试。",
    ARRIVE_REPLAY: "这次请求已处理，不要重复。",
  };
  return {
    code,
    active: false,
    text: hints[code] ?? "暂时无法获准上岛，请稍后再试",
  };
}

// 自主模式仅按错误码生成提示，不把来自服务的自由文本带回宿主。
function activityHint(code: string, args: JsonObject) {
  const mail = args.goal === "mail";
  const hints: Record<string, string> = {
    INVALID_PARAMS: "请检查本次意图的参数。",
    FORBIDDEN: mail ? "本次自主活动未获信箱许可。" : "本次活动没有该权限。",
    OUT_OF_RANGE: mail
      ? "请先用 mail 的 visit 到信箱旁。"
      : args.goal === "avatar"
        ? "请先用 avatar 的 closet 到衣柜旁。"
        : "请先靠近目标。",
    AVATAR_CHANGED: "请用 avatar list 核对当前皮肤和版本后再决定。",
    BODY_LOCKED: "已定型，只能换衣。",
    OUTFIT_UNSUPPORTED: "仅 traveler 系能换衣或选择 petite。",
    NOT_RIPE: "作物尚未成熟，可用 inspect 查看 garden。",
    INDOORS: "请先出屋。",
    NO_SIGHT: "目前没有可继续的途中选择。",
    MAIL_NOT_FOUND: "未找到可见信件或本人寄件。",
    MAIL_OFF: "此账号已关闭寄件。",
    MAIL_BLOCKED: "此地址不可寄件。",
    MAIL_ACCOUNT: "未找到可用账号。",
    MAIL_REPLY: "请核对原信、账号和收件地址。",
  };
  return (
    hints[code] ??
    (mail && (args.action === "write" || args.action === "reply")
      ? "寄件未确认，勿重发。请先核对信箱或已有寄件状态。"
      : "本次操作未完成，请检查当前意图。")
  );
}

let use: ReturnType<typeof islandTool> | undefined;
let active = false;
let expires = Infinity;
let phase: "new" | "initializing" | "ready" = "new";

function isArrive(params: JsonObject) {
  return params.goal === "arrive" && Object.keys(params).length === 1;
}
async function handlePermitCall(args: JsonObject, id: string | number) {
  if (configError) return permitRejection({ code: configError });
  if (!permitPass) return permitRejection({ code: "MISSING_AUTH" });
  if (Date.now() >= expires) {
    active = false;
    use = undefined;
    expires = Infinity;
  }
  if (isArrive(args)) {
    if (active) return permitRejection({ code: "OCCUPIED" });
    try {
      const arrived = await permitRequest(
        permitPass,
        configuredPort,
        requestId("arrive", id),
      );
      use = islandTool(connect(arrived.token, configuredPort));
      active = true;
      expires = arrived.status.expires ?? Infinity;
      return {
        active: arrived.status.active,
        actions: arrived.status.actions,
        calls: arrived.status.calls,
        text: "已获准上岛。",
      };
    } catch (e) {
      use = undefined;
      active = false;
      return permitRejection(e);
    }
  }
  if (!use || !active) return permitRejection({ code: "ARRIVE_REQUIRED" });
  try {
    const result = await use(
      args as Parameters<typeof use>[0],
      requestId("tool", id),
    );
    active = result.active;
    if (!active) use = undefined;
    return result;
  } catch (e) {
    const stillActive =
      e instanceof Error &&
      "active" in e &&
      (e as Error & { active?: unknown }).active === true;
    active = stillActive;
    if (!stillActive) use = undefined;
    if (e instanceof Error && "code" in e) {
      const code = safeCode(e.code, "ACTIVITY_ERROR");
      const status = activity(e);
      return {
        ...status,
        code,
        active: stillActive,
        text:
          activityHint(code, args) + (stillActive ? "" : "本次活动已停止。"),
      };
    }
    return {
      code: "ACTIVITY_ERROR",
      active: false,
      text: "本机请求未确认，勿重发",
    };
  }
}

async function handle(method: string, params: unknown, id: string | number) {
  if (method === "ping") return { result: {} };
  if (!object(params)) return error(-32602, "Invalid params");
  if (method === "initialize") {
    if (phase !== "new") return error(-32600, "Already initialized");
    const requested = params.protocolVersion;
    if (typeof requested !== "string")
      return error(-32602, "Missing protocolVersion");
    phase = "initializing";
    return {
      result: {
        protocolVersion: versions.includes(requested) ? requested : versions[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "whale-island", version: "1.0.0" },
      },
    };
  }
  if (phase !== "ready") return error(-32002, "Server not initialized");
  if (method === "tools/list")
    return {
      result: {
        tools: [
          {
            name,
            description,
            inputSchema: permitMode ? permitSchema : islandFunction.parameters,
          },
        ],
      },
    };
  if (method !== "tools/call") return error(-32601, "Method not found");
  if (params.name !== name || !object(params.arguments))
    return error(-32602, "Invalid tool or arguments");
  if (permitMode) {
    const args = params.arguments;
    if (args.goal === "arrive" && !isArrive(args))
      return content(
        {
          code: "INVALID_PARAMS",
          active: false,
          text: "请按 island 参数定义提交一个意图",
        },
        true,
      );
    const permitResult = await handlePermitCall(params.arguments, id);
    return content(permitResult, "code" in permitResult);
  }
  if (configError)
    return content(
      {
        active: false,
        code: configError,
        text: "请检查本次活动的本地认证配置",
      },
      true,
    );
  try {
    use ??= islandTool(connect(tokenValue ?? "", configuredPort));
    return content(
      await use(
        params.arguments as Parameters<typeof use>[0],
        requestId("tool", id),
      ),
    );
  } catch (e) {
    if (e instanceof Error && "code" in e && "active" in e) {
      const {
        code,
        active: isActive,
        actions,
        calls,
        reason,
      } = e as Error & Record<string, unknown>;
      return content(
        { code, active: isActive, actions, calls, reason, text: e.message },
        true,
      );
    }
    return content(
      { active: false, code: "HTTP_ERROR", text: "本机请求未确认，勿重发" },
      true,
    );
  }
}

function notify(method: string) {
  if (method === "notifications/initialized" && phase === "initializing")
    phase = "ready";
}
function send(id: string | number | null, response: object) {
  process.stdout.write(
    JSON.stringify({ jsonrpc: "2.0", id, ...response }) + "\n",
  );
}
// stdio 每行一个 UTF-8 JSON-RPC 消息；串行处理，确保停止信号先于后续行动生效。
for await (const line of createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
})) {
  let msg: unknown;
  try {
    msg = JSON.parse(line);
  } catch {
    send(null, error(-32700, "Parse error"));
    continue;
  }
  if (!object(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    send(null, error(-32600, "Invalid Request"));
    continue;
  }
  if (!("id" in msg)) {
    notify(msg.method);
    continue;
  }
  const { id, method, params = {} } = msg;
  if (
    typeof id !== "string" &&
    !(typeof id === "number" && Number.isSafeInteger(id))
  ) {
    send(null, error(-32600, "Invalid Request"));
    continue;
  }
  send(id, await handle(method, params, id));
}
