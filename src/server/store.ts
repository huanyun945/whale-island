import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  readdirSync,
  unlinkSync,
  copyFileSync,
} from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import {
  fresh,
  type World,
  spots,
  furniture,
  names,
  currentSeat,
} from "../core/game";
import { key, mapVersion, stops, W, H, onPier, harbor } from "../core/map";
import { walkable, pathTo } from "../core/movement";
import { skies, clockView } from "../core/clock";
import { encounters, type EncounterKind } from "../core/encounters";
import { plots } from "../core/garden";
const nat = z.int().nonnegative();
export const xy = { x: nat.max(W - 1), y: nat.max(H - 1) };
const point = z.strictObject(xy);
import { cabinet, closet, initialShelter, inside } from "../core/cottage";
const schema = z.strictObject({
  shelter: z
    .strictObject({
      umbrella: z.boolean(),
      room: point.refine(inside).nullable(),
      damp: nat.max(60),
      warmUntil: nat,
    })
    .default(initialShelter),
  schemaVersion: z.literal(1),
  mapVersion: z.literal(mapVersion),
  worldId: z.uuid(),
  revision: nat,
  player: point,
  seatId: z.string().nullable().default(null),
  clock: z.strictObject({
    minutes: nat,
    seed: nat.max(0xffffffff),
    weather: z.enum(skies),
    nextWeather: nat,
    paused: z.boolean(),
    clearedAt: nat.optional(),
  }),
  garden: z
    .record(
      z.string().refine((id) => plots.some((p) => p.id === id)),
      z
        .strictObject({
          crop: z.enum(["radish", "tomato", "flower"]),
          plantedAt: nat,
          readyAt: nat,
          watered: z.boolean(),
        })
        .refine((p) => p.readyAt >= p.plantedAt),
    )
    .default({}),
  inventory: z.record(z.string(), nat),
  regrow: z.record(z.string(), nat),
  placed: z
    .array(
      z.strictObject({
        ...xy,
        id: z.string().regex(/^placed-\d+$/),
        kind: z.enum(furniture),
      }),
    )
    .max(4),
  log: z
    .array(
      z.strictObject({
        revision: nat,
        minutes: nat,
        action: z.string(),
        text: z.string(),
        cost: nat,
        at: point,
        path: z.array(point).optional(),
        unseen: z.boolean().optional(),
        encounterStep: nat.optional(),
        encounter: z
          .strictObject({
            ...xy,
            kind: z.enum(Object.keys(encounters) as EncounterKind[]),
          })
          .optional(),
      }),
    )
    .max(100),
});
class VersionError extends Error {}
function decode(text: string, fromDisk = false): World {
  const raw = JSON.parse(text);
  if (
    (Number.isInteger(raw?.schemaVersion) && raw.schemaVersion !== 1) ||
    (Number.isInteger(raw?.mapVersion) && raw.mapVersion !== mapVersion)
  )
    throw new VersionError("存档或地图版本不匹配，请先迁移。未覆盖文件。");
  // 旧布局的左下角可站人。只在读旧档时让出柜位，不放宽新写入校验。
  if (fromDisk && raw?.shelter?.room) {
    const room = point.parse(raw.shelter.room);
    if (key(room) === key(cabinet))
      raw.shelter.room = { x: closet.x, y: closet.y };
  }
  const w = schema.parse(raw),
    blocked = new Set<string>();
  const bad = () => {
    throw new Error("存档内容不一致");
  };
  if (
    (w.shelter.room &&
      (key(w.player) !== key(stops.home) || w.shelter.umbrella)) ||
    w.clock.nextWeather <= w.clock.minutes ||
    w.inventory.rod !== 1 ||
    Object.keys(w.inventory).some((k) => !Object.hasOwn(names, k)) ||
    w.revision !== (w.log.at(-1)?.revision ?? 0)
  )
    bad();
  for (const [id, t] of Object.entries(w.regrow))
    if (!spots.some((p) => p.id === id) || t <= w.clock.minutes) bad();
  for (const k of furniture)
    if (w.inventory[k] + w.placed.filter((p) => p.kind === k).length !== 1)
      bad();
  if (new Set(w.placed.map((p) => p.id)).size !== w.placed.length) bad();
  for (const p of w.placed) {
    if (
      onPier(p) ||
      !walkable(p, blocked) ||
      spots.some((r) => key(r) === key(p))
    )
      bad();
    blocked.add(key(p));
  }
  // 旧南栈桥只有这三格能站人。按距末板的距离迁移，岸上的住客不动。
  if (
    fromDisk &&
    !w.shelter.room &&
    w.player.x === 45 &&
    w.player.y >= 58 &&
    w.player.y <= 60
  ) {
    const landing = { x: harbor.x - (60 - w.player.y), y: harbor.y };
    try {
      pathTo(landing, stops.tower, w.placed);
      w.player = landing;
    } catch {
      // 旧家具可能封住东岸，退到灯塔脚下而不是困在桥上或回滚世界。
      w.player = { ...stops.tower };
    }
  }
  if (!walkable(w.player, blocked)) bad();
  for (const target of Object.values(stops)) pathTo(w.player, target, w.placed);
  // 椅子被收起、人物已离开等仅使坐姿失效，不能因此回滚整份存档。
  if (!currentSeat(w)) w.seatId = null;
  return w;
}
export function atomic(
  file: string,
  value: unknown,
  validate: (s: string) => unknown = JSON.parse,
) {
  const temp = `${file}.${crypto.randomUUID()}.tmp`;
  writeFileSync(temp, JSON.stringify(value, null, 2), {
    flag: "wx",
    flush: true,
    mode: 0o600,
  });
  try {
    validate(readFileSync(temp, "utf8"));
    renameSync(temp, file);
  } finally {
    if (existsSync(temp)) unlinkSync(temp);
  }
}
export function storage(root: string) {
  const saves = join(root, "saves"),
    backups = join(root, "backups"),
    diaries = join(root, "diaries"),
    file = join(saves, "world.json");
  for (const dir of [saves, backups, diaries])
    mkdirSync(dir, { recursive: true });
  const list = () =>
    readdirSync(backups)
      .filter((f) => /^world-\d+\.json$/.test(f))
      .sort()
      .reverse();
  let recovery = "";
  function load(): World {
    const files = list();
    if (existsSync(file)) {
      try {
        return decode(readFileSync(file, "utf8"), true);
      } catch (e) {
        if (e instanceof VersionError) throw e;
        if (!files.length) throw new Error("主存档损坏且无备份，未覆盖。");
      }
    } else if (!files.length) {
      if (
        readdirSync(saves).length ||
        readdirSync(diaries).length ||
        readdirSync(backups).length
      )
        throw new Error("检测到旧数据但主存档缺失，请手动恢复。");
      const w = fresh();
      atomic(file, w, decode);
      return w;
    }
    for (const name of files) {
      let w: World;
      try {
        w = decode(readFileSync(join(backups, name), "utf8"), true);
      } catch (e) {
        if (e instanceof VersionError) throw e;
        continue;
      }
      if (existsSync(file))
        copyFileSync(file, join(saves, `damaged-${crypto.randomUUID()}.json`));
      atomic(file, w, decode);
      recovery = `主存档异常，已从 ${name} 恢复`;
      console.warn(recovery);
      return w;
    }
    throw new Error("未找到有效的世界备份，未覆盖原文件。");
  }
  function commit(w: World, baseRevision = w.revision - 1) {
    const previous = decode(readFileSync(file, "utf8"), true);
    if (
      previous.worldId !== w.worldId ||
      previous.revision !== baseRevision ||
      w.revision <= baseRevision
    )
      throw new Error("存档在外部发生变化，请重启");
    atomic(
      join(
        backups,
        `world-${String(previous.revision).padStart(16, "0")}.json`,
      ),
      previous,
      decode,
    );
    atomic(file, w, decode);
    try {
      for (const old of list().slice(5)) unlinkSync(join(backups, old));
    } catch {
      console.warn("未能清理多余备份");
    }
  }
  function diary(w: World, text: string) {
    const id = crypto.randomUUID(),
      day = clockView(w.clock.minutes).day;
    atomic(join(diaries, `${day}-${id}.json`), {
      id,
      day,
      worldId: w.worldId,
      minutes: w.clock.minutes,
      revision: w.revision,
      savedAt: new Date().toISOString(),
      text,
    });
    return { id, day };
  }
  return {
    load,
    commit,
    diary,
    get recovery() {
      return recovery;
    },
  };
}
