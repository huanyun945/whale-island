import { createHash, randomUUID } from "node:crypto";
import {
  existsSync,
  readFileSync,
  mkdirSync,
  copyFileSync,
  constants,
} from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import {
  builtins,
  blueColors,
  defaultColors,
  maxCustom,
  maxOutfits,
  readyMade,
  type Outfit,
  type Skin,
} from "../core/avatars";
import { requireRule } from "../core/movement";
import { atomic } from "./store";

const id = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
const name = z
  .string()
  .trim()
  .normalize()
  .refine(
    (v) =>
      [...v].length <= 16 &&
      /[\p{L}\p{N}\p{So}]/u.test(v) &&
      !/[<>\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(v),
    "请用 1 至 16 个可见字符为形象命名",
  );
const color = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/)
  .toLowerCase();
const colors = z.strictObject({
  hair: color,
  eyes: color,
  dress: color,
  accent: color,
});
const rgba = z
  .string()
  .length(4992)
  .regex(/^[A-Za-z0-9+/]+$/)
  .refine((value) => {
    const pixels = Buffer.from(value, "base64");
    return (
      pixels.length === 26 * 36 * 4 &&
      pixels.some((alpha, i) => i % 4 === 3 && alpha > 0)
    );
  }, "需要一张非空 26×36 RGBA 形象");
const version = z.int().nonnegative().optional();
const equip = z.boolean().default(false);
const body = z.enum(["classic", "petite"]);
const fabric = {
  name,
  style: z.enum(["sailor", "apron", "knit"]),
  primary: color,
  secondary: color,
  pattern: z.enum(["plain", "wave", "star", "check"]),
  pixels: z
    .string()
    .regex(/^[0-4]{64}$/)
    .optional(),
};
const confirmation = {
  version: z.int().nonnegative(),
  confirm: z.literal(true),
};
export const avatarWrites = {
  lock_avatar: z.strictObject({
    ...confirmation,
    id,
    body: body.default("classic"),
  }),
  unlock_avatar: z.strictObject(confirmation),
  save_outfit: z.strictObject({ ...fabric, equip, version }),
  wear_outfit: z.strictObject({ id, version }),
  delete_outfit: z.strictObject({ id, version }),
  set_avatar: z.strictObject({ id, version }),
  save_avatar: z.strictObject({
    name,
    model: z.literal("blue").optional(),
    colors: colors.partial(),
    version,
    equip,
  }),
  upload_avatar: z.strictObject({ name, rgba, version, equip }),
  draw_avatar: z.strictObject({
    name,
    pixels: z
      .string()
      .regex(/^[0-4]{64}$/)
      .refine((s) => /[1-4]/.test(s)),
    version,
    equip,
  }),
  delete_avatar: z.strictObject({ id, version }),
};
const legacy = z.strictObject({
  schemaVersion: z.literal(1),
  worldId: z.uuid(),
  version: z.int().nonnegative(),
  current: id,
  custom: z
    .array(
      z.discriminatedUnion("kind", [
        z.strictObject({ id: z.uuid(), name, kind: z.literal("pixels"), rgba }),
        z.strictObject({
          id: z.uuid(),
          name,
          kind: z.literal("traveler"),
          model: z.literal("blue").optional(),
          colors,
        }),
      ]),
    )
    .max(maxCustom),
});
const record = legacy.extend({
  schemaVersion: z.literal(2),
  locked: z.boolean(),
  body,
  outfit: id,
  outfits: z.array(z.strictObject({ id: z.uuid(), ...fabric })).max(maxOutfits),
});
type RecordData = z.infer<typeof record>;
function upgrade(old: z.infer<typeof legacy>): RecordData {
  return {
    ...old,
    schemaVersion: 2,
    locked: false,
    body: "classic",
    outfit: "original",
    outfits: [],
  };
}
// 八行左半身展开为左右对称的小精灵，底边贴合脚底；不会让模型回传整张位图。
function mirror(pattern: string) {
  const palette = [0, 0x24345eff, 0x6cb6dbff, 0xfff2ceff, 0xf38b7aff];
  const result = Buffer.alloc(26 * 36 * 4);
  let last = 7;
  while (last > 0 && /^0+$/.test(pattern.slice(last * 8, last * 8 + 8))) last--;
  for (let y = 0; y <= last; y++)
    for (let x = 0; x < 16; x++) {
      const index = Number(pattern[y * 8 + Math.min(x, 15 - x)]);
      for (let j = 0; j < 2; j++)
        result.writeUInt32BE(
          palette[index],
          ((34 - 2 * (last - y) + j) * 26 + x + 5) * 4,
        );
    }
  return result.toString("base64");
}
export function createWardrobe(root: string, worldId: string) {
  const dir = join(root, "avatars"),
    file = join(
      dir,
      createHash("sha256").update(worldId).digest("hex") + ".json",
    );
  let state = upgrade({
    schemaVersion: 1,
    worldId,
    current: "traveler",
    version: 0,
    custom: [],
  });
  let warning: string | undefined;
  function decode(s: string) {
    const raw = JSON.parse(s);
    const v =
      raw?.schemaVersion === 1 ? upgrade(legacy.parse(raw)) : record.parse(raw);
    const skins = [...builtins, ...v.custom];
    const current = skins.find((skin) => skin.id === v.current);
    const outfits = [...readyMade, ...v.outfits];
    const ids = [...skins, ...outfits].map((o) => o.id);
    if (
      v.worldId !== worldId ||
      !current ||
      (v.outfit !== "original" && !outfits.some((o) => o.id === v.outfit)) ||
      (current.kind !== "traveler" &&
        (v.body !== "classic" || v.outfit !== "original")) ||
      new Set(ids).size !== ids.length
    )
      throw Error("invalid wardrobe");
    return v;
  }
  if (existsSync(file))
    try {
      state = decode(readFileSync(file, "utf8"));
    } catch {
      warning = "衣橱资料无法读取，暂用旅人原版。下次保存会保留损坏文件副本。";
    }
  function list(admin: boolean) {
    const skins: Skin[] = [...builtins, ...state.custom];
    const outfits: Outfit[] = [...readyMade, ...state.outfits];
    return {
      version: state.version,
      current: state.current,
      locked: state.locked,
      body: state.body,
      outfit: state.outfit,
      outfits: admin
        ? outfits
        : outfits.map(({ pixels, ...description }) => description),
      ...(admin ? { warning } : {}),
      skins: (admin
        ? skins
        : skins.map(({ rgba, ...description }) => description)) as Skin[],
    };
  }
  function change(
    method: keyof typeof avatarWrites,
    raw: unknown,
    admin: boolean,
    observing: boolean,
    besideCloset = false,
  ) {
    const input = avatarWrites[method].safeParse(raw);
    requireRule(
      input.success,
      "INVALID_PARAMS",
      "请检查形象名称、颜色或像素数据",
    );
    const p = input.data;
    requireRule(
      p.version === undefined || p.version === state.version,
      "AVATAR_CHANGED",
      "衣橱已更新，请重新打开",
    );
    requireRule(admin || !warning, "AVATAR_DAMAGED", "衣橱需要岛主先检查恢复");
    requireRule(
      admin ||
        ![
          "upload_avatar",
          "delete_avatar",
          "delete_outfit",
          "unlock_avatar",
        ].includes(method),
      "FORBIDDEN",
      "仅岛主可导入、删除或解除定型",
    );
    requireRule(
      !admin || !observing || ("equip" in p && !p.equip && !warning),
      "AGENT_CONTROL",
      "观测期间只能另存形象或衣服",
    );
    const next = structuredClone(state);
    const skins: Skin[] = [...builtins, ...next.custom];
    const current = skins.find((s) => s.id === next.current)!;
    const outfits: Outfit[] = [...readyMade, ...next.outfits];
    let target: Pick<Skin, "id" | "name"> = current;
    const bodyWrite = [
      "set_avatar",
      "save_avatar",
      "upload_avatar",
      "draw_avatar",
    ].includes(method);
    requireRule(
      !next.locked ||
        !(
          bodyWrite ||
          method === "lock_avatar" ||
          (method === "delete_avatar" && "id" in p && p.id === next.current)
        ),
      "BODY_LOCKED",
      "身体已定型，请在衣柜换衣或设计新衣",
    );
    if (method === "wear_outfit" || ("style" in p && p.equip)) {
      requireRule(
        current.kind === "traveler",
        "OUTFIT_UNSUPPORTED",
        "整图形象没有可换装的布料分区",
      );
      requireRule(
        besideCloset,
        "OUT_OF_RANGE",
        "请先到衣柜旁（avatar closet）",
      );
    }
    if ("confirm" in p) {
      if (method === "lock_avatar") {
        const { id, body } = avatarWrites.lock_avatar.parse(raw);
        requireRule(
          id === next.current,
          "AVATAR_CHANGED",
          "请先试穿要定型的形象，再确认当前版本",
        );
        requireRule(
          current.kind === "traveler" || body === "classic",
          "OUTFIT_UNSUPPORTED",
          "整图形象不支持改变身型",
        );
        next.locked = true;
        next.body = body;
      } else {
        requireRule(next.locked, "NOT_LOCKED", "尚未定型");
        next.locked = false;
      }
    } else if ("style" in p) {
      requireRule(
        next.outfits.length < maxOutfits,
        "WARDROBE_FULL",
        "自制服装已满，请由岛主整理",
      );
      requireRule(
        !outfits.some((o) => o.name === p.name),
        "DUPLICATE_NAME",
        "已有同名衣服",
      );
      const { version: _, equip, ...design } = p;
      const item = { ...design, id: randomUUID() };
      next.outfits.push(item);
      if (equip) next.outfit = item.id;
      target = item;
    } else if (
      "id" in p &&
      (method === "wear_outfit" || method === "delete_outfit")
    ) {
      const item =
        p.id === "original"
          ? { id: "original", name: "原衣", builtin: true }
          : outfits.find((o) => o.id === p.id);
      requireRule(item, "OUTFIT_MISSING", "没有这件衣服");
      target = item;
      if (method === "delete_outfit") {
        requireRule(!item.builtin, "BUILTIN", "内置服装不能删除");
        requireRule(
          next.outfit !== p.id,
          "OUTFIT_WORN",
          "请先在衣柜换下这件衣服",
        );
        next.outfits = next.outfits.filter((o) => o.id !== p.id);
      } else next.outfit = p.id;
    } else if ("id" in p) {
      const skin = skins.find((s) => s.id === p.id);
      requireRule(skin, "AVATAR_MISSING", "没有这个形象");
      target = skin;
      if (method === "delete_avatar") {
        requireRule(!skin.builtin, "BUILTIN", "内置造型不能删除");
        next.custom = next.custom.filter((s) => s.id !== p.id);
        if (next.current === p.id) next.current = "traveler";
      } else next.current = p.id;
    } else {
      requireRule(
        next.custom.length < maxCustom,
        "WARDROBE_FULL",
        "自定义形象已满，请由岛主整理衣橱",
      );
      requireRule(
        ![...builtins, ...next.custom].some((s) => s.name === p.name),
        "DUPLICATE_NAME",
        "衣橱中已有这个名字",
      );
      const common = { id: randomUUID(), name: p.name };
      const skin: z.infer<typeof record>["custom"][number] =
        "colors" in p
          ? {
              ...common,
              kind: "traveler",
              ...(p.model === "blue" && { model: "blue" as const }),
              colors: {
                ...(p.model === "blue" ? blueColors : defaultColors),
                ...p.colors,
              },
            }
          : {
              ...common,
              kind: "pixels",
              rgba: "rgba" in p ? p.rgba : mirror(p.pixels),
            };
      next.custom.push(skin);
      target = skin;
      if (p.equip) next.current = skin.id;
    }
    if (next.current !== state.current) {
      next.body = "classic";
      next.outfit = "original";
    }
    next.version++;
    mkdirSync(dir, { recursive: true });
    if (warning)
      copyFileSync(
        file,
        join(dir, `damaged-${randomUUID()}.json`),
        constants.COPYFILE_EXCL,
      );
    atomic(file, next, decode);
    state = next;
    warning = undefined;
    return {
      version: state.version,
      current: state.current,
      locked: state.locked,
      body: state.body,
      outfit: state.outfit,
      id: target.id,
      name: target.name,
    };
  }
  return {
    list,
    change,
    get locked() {
      return state.locked;
    },
    get version() {
      return state.version;
    },
    get warning() {
      return warning;
    },
  };
}
