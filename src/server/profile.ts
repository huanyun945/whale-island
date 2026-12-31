import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, rmdirSync } from "node:fs";
import { join } from "node:path";
import { requireRule, RuleError } from "../core/movement";
import { atomic } from "./store";

type Profile = {
  displayName: string | null;
  needsSignature: boolean;
  version: number;
  firstName?: string | null;
};

type Signed = {
  schemaVersion: 1;
  worldId: string;
  firstName: string;
  displayName: string;
  version: number;
};

// 只接受单行纯文本。先检查原文，避免 trim 吞掉两端的换行或格式控制符。
const allowed = /^[\p{L}\p{M}\p{N}\p{So}\p{Emoji_Modifier}\p{Zs}.'’·・_-]+$/u;
const invisible =
  /[\p{Default_Ignorable_Code_Point}\u2800\ufffd]|(?:^|\p{Zs})\p{M}/u;
function cleanName(raw: string) {
  requireRule(
    typeof raw === "string" && allowed.test(raw) && !invisible.test(raw),
    "INVALID_PARAMS",
    "名字含有不可显示或不支持的字符",
  );
  const name = raw.trim().normalize("NFC");
  requireRule(
    /[\p{L}\p{N}\p{So}]/u.test(name) && [...name].length <= 16,
    "INVALID_PARAMS",
    "名字须为 1 至 16 个可见字符",
  );
  return name;
}

function view(state: Signed | null, admin: boolean): Profile {
  return {
    displayName: state?.displayName ?? null,
    needsSignature: state === null,
    version: state?.version ?? 0,
    ...(admin === true ? { firstName: state?.firstName ?? null } : {}),
  };
}

function unavailable() {
  return new RuleError(
    "PROFILE_UNAVAILABLE",
    "住客资料读写异常，请检查本地存档",
  );
}

export function createProfile(root: string, worldId: string) {
  const base = join(root, "profiles"),
    key = createHash("sha256").update(worldId).digest("hex"),
    dir = join(base, key),
    file = join(dir, "profile.json"),
    lock = join(base, `${key}.lock`);

  function decode(text: string): Signed {
    const s = JSON.parse(text);
    if (
      s?.schemaVersion !== 1 ||
      Object.keys(s).length !== 5 ||
      s.worldId !== worldId ||
      !Number.isSafeInteger(s.version) ||
      s.version < 1 ||
      cleanName(s.firstName) !== s.firstName ||
      cleanName(s.displayName) !== s.displayName ||
      (s.version === 1 && s.firstName !== s.displayName)
    )
      throw unavailable();
    return s;
  }

  function load(): Signed | null {
    try {
      // 世界目录只在首次署名时创建，目录存在但文件缺失也不能重新署名。
      const entry = lstatSync(dir, { throwIfNoEntry: false });
      if (!entry) return null;
      if (!entry.isDirectory() || !lstatSync(file).isFile())
        throw unavailable();
      return decode(readFileSync(file, "utf8"));
    } catch {
      // JSON 语法错误可能包含名字片段，不透传原始异常。
      throw unavailable();
    }
  }

  function commit(update: (current: Signed | null) => Signed): Signed {
    try {
      mkdirSync(base, { recursive: true });
      // 同一世界的读、版本校验、原子替换必须在同一个写锁内。
      mkdirSync(lock);
      try {
        const current = load();
        const next = update(current);
        if (!current) mkdirSync(dir);
        atomic(file, next, decode);
        return next;
      } finally {
        rmdirSync(lock);
      }
    } catch (error) {
      if (error instanceof RuleError) throw error;
      throw unavailable();
    }
  }

  return {
    get(admin: boolean) {
      return view(load(), admin);
    },
    sign(name: string, admin: boolean) {
      requireRule(admin === false, "FORBIDDEN", "仅住客本人可首次署名");
      const signed = commit((current) => {
        requireRule(!current, "PROFILE_SIGNED", "住客已署名");
        const firstName = cleanName(name);
        return {
          schemaVersion: 1,
          worldId,
          firstName,
          displayName: firstName,
          version: 1,
        };
      });
      return view(signed, admin);
    },
    rename(name: string, version: number, admin: boolean) {
      requireRule(admin === true, "FORBIDDEN", "仅岛主可修改住客名字");
      const renamed = commit((current) => {
        requireRule(current, "PROFILE_UNSIGNED", "请等待住客首次署名");
        requireRule(
          version === current.version,
          "PROFILE_CHANGED",
          "住客资料已更新，请刷新后重试",
        );
        return {
          ...current,
          displayName: cleanName(name),
          version: version + 1,
        };
      });
      return view(renamed, admin);
    },
  };
}
