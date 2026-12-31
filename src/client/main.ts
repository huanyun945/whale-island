import Phaser from "phaser";
import "./style.css";
import { postcard } from "./postcard";
import { encounters, type EncounterKind } from "../core/encounters";
import { Island, icon, type Frame } from "./scene";
import { mountMinimap } from "./minimap";
import {
  labels,
  props,
  key,
  stops,
  harbor,
  pierSeat,
  onPier,
  distance,
  type Point,
  type Prop,
} from "../core/map";
import { names, furniture, type World, type nearby } from "../core/game";
import { clockView } from "../core/clock";
import { zone } from "../core/areas";
const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const login = $<HTMLDialogElement>("#login"),
  panel = $("#panel"),
  body = $("#body"),
  hint = $("#hint"),
  pause = $("#pause");
const scene = new Island();
const minimap = $("#minimap");
const redrawMap = mountMinimap(minimap, scene, visit);
scene.onSurvey = () => {
  close();
  if (state) controls();
};
new Phaser.Game({
  type: Phaser.CANVAS,
  width: 480,
  height: 320,
  parent: "island",
  pixelArt: true,
  scene,
  backgroundColor: "#82bdb9",
  fps: { target: 30, forceSetTimeOut: true },
  banner: false,
});
type Snapshot = Frame & {
  area: keyof typeof labels;
  inventory: World["inventory"];
  sites: Point[];
  nearby: ReturnType<typeof nearby>;
  recovery: string;
};
let state: Snapshot,
  activity:
    | {
        active: boolean;
        actions: number;
        calls: number;
        reason: string;
        sight?: string;
        choices?: string[];
      }
    | undefined,
  panelName = "",
  busy = false,
  agentKey = "",
  controlId = "",
  switching = false,
  owner =
    location.hash.slice(1) || sessionStorage.getItem("island-owner") || "";
if (location.hash) history.replaceState(null, "", "/");
let timer: number;
function notice(text: string) {
  const n = $("#notice");
  n.textContent = text;
  n.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => (n.hidden = true), 3100);
}
// 只在此文档的内存中持有代控授权；不写入 URL 或浏览器存储。
function driving() {
  return !!controlId && !activity?.active && !scene.survey && !switching;
}
function visit(point: Point | null) {
  if (!state || !scene.ready || switching) return;
  if (panelName) close();
  scene.lookAt(point);
  redrawMap();
}
function enterView(room: "home" | "tower") {
  if (!state || !scene.ready || switching || driving()) return;
  close();
  scene.inspectRoom(room);
}
function loseControl() {
  controlId = "";
  scene.fitting = false;
  if (state) {
    close();
    controls();
  }
}
async function setControl(enabled: boolean) {
  if (switching || busy || (enabled && activity?.active)) return;
  switching = true;
  const toggle = document.querySelector<HTMLButtonElement>("#drive-switch");
  if (toggle) toggle.disabled = true;
  try {
    const result = await call("set_control", { enabled });
    if (enabled && !result.data?.controlId)
      throw Error("当前服务不支持代控，请更新后重启。");
    controlId = enabled ? result.data.controlId : "";
    scene.lookAt(null);
    close();
    notice(enabled ? "已开启代控 · 操作会写入小岛" : "已退出代控 · 只移动视角");
  } catch (e) {
    loseControl();
    notice((e as Error).message);
  } finally {
    switching = false;
    if (state) controls();
    await refresh();
  }
}
window.addEventListener("pagehide", () => {
  if (!controlId) return;
  void call("set_control", { enabled: false }).catch(() => {});
  loseControl();
});
async function call(method: string, args: object) {
  const r = await fetch("/api/v1/" + method, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${owner}`,
      ...(controlId &&
      (driving() || method === "snapshot" || method === "set_control")
        ? { "X-Island-Control": controlId }
        : {}),
      "X-Request-Id": crypto.randomUUID(),
    },
    body: JSON.stringify(args),
    redirect: "error",
    keepalive: method === "set_control",
    signal: AbortSignal.timeout(
      ["mail_review", "mail_write"].includes(method)
        ? 120000
        : method === "mail_configure"
          ? 30000
          : 5000,
    ),
  });
  if (r.status === 401) {
    owner = "";
    loseControl();
    sessionStorage.removeItem("island-owner");
    if (!login.open) login.showModal();
    throw Error("需要岛主令牌");
  }
  const result = await r.json();
  if (!result.ok) {
    if (
      controlId &&
      ["CONTROL_REQUIRED", "AGENT_CONTROL"].includes(result.error.code)
    )
      loseControl();
    throw Error(result.error.message);
  }
  return result;
}
let resident = "住客",
  profile = {
    version: 0,
    firstName: null as string | null,
    needsSignature: true,
  };
let observingSince = 0;
function bySea() {
  return (
    onPier(state.player) ||
    state.area === "beach" ||
    (!!state.seat && zone(state.seat) === "beach")
  );
}
function controls() {
  const mode = scene.survey
    ? "survey"
    : !driving()
      ? "watch"
      : state.room
        ? "room"
        : "island";
  scene.canPan = !driving();
  minimap.hidden = !!panelName;
  redrawMap();
  const selected = scene.survey;
  const focus = selected
    ? { x: Math.round(selected.x), y: Math.round(selected.y) }
    : state.player;
  const area = zone(focus);
  const location =
    scene.interior === "tower"
      ? "灯塔值守室"
      : scene.interior === "home"
        ? "小屋内"
        : onPier(focus)
          ? "潮汐码头"
          : area
            ? labels[area]
            : "海面";
  $("#where").textContent = selected
    ? `巡视 · ${location}`
    : `${location} · ${state.phase}`;
  const extra: string[] = [];
  if (mode === "room") extra.push("衣柜");
  if ((mode === "watch" || mode === "survey") && scene.interior)
    extra.push("出门");
  if (mode === "island" && !scene.route.length) {
    if (state.seat) extra.push("起身");
    else if (distance(state.player, harbor) === 0) extra.push("坐下");
    if (bySea()) extra.push("看晚霞");
  }
  const nav = $("nav");
  if (nav.dataset.mode !== mode || nav.dataset.extra !== extra.join()) {
    nav.dataset.mode = mode;
    nav.dataset.extra = extra.join();
    nav.replaceChildren();
    const menu =
      mode === "watch" || mode === "survey"
        ? [
            ...(mode === "survey" ? ["跟随"] : scene.interior ? [] : ["巡视"]),
            ...extra,
            "岛况",
            "背包",
            "足迹",
          ]
        : mode === "room"
          ? ["烤火", "窗边", "休息", ...extra, "背包", "足迹", "出门"]
          : [...extra, "去往", "附近", "背包", "钓鱼", "停留", "足迹"];
    nav.style.setProperty("--slots", String(menu.length));
    const icons: Record<string, string> = {
      跟随: "flower",
      巡视: "sign",
      岛况: "lamp",
      坐下: "chair",
      起身: "chair",
      看晚霞: "sunset",
      去往: "sign",
      附近: "flower",
      背包: "shell",
      钓鱼: "rod",
      停留: "chair",
      足迹: "wood",
      烤火: "lamp",
      窗边: "flower",
      衣柜: "wood",
      休息: "chair",
      出门: "sign",
    };
    for (const label of menu) {
      const b = button(
        label,
        () => {
          if (label === "跟随") return visit(null);
          if (label === "出门" && !driving() && scene.interior)
            return visit(stops[scene.interior]);
          if (label === "巡视")
            return visit(state.room ? stops.home : state.player);
          if (label === "坐下")
            return run("play", { goal: "seat", id: pierSeat.id });
          if (label === "起身") return run("play", { goal: "stand" });
          if (label === "看晚霞") return run("play", { goal: "sunset" });
          if (panelName === label) close();
          else show(label);
        },
        nav,
        icons[label],
      );
      if (extra.includes(label)) b.style.color = "#914422";
      b.classList.toggle("active", label === panelName);
      if (label === "看晚霞") {
        b.dataset.sunset = "";
        b.title = "白天等到 18:20，黄昏就地停留片刻";
      }
    }
  }
  const sunset = nav.querySelector<HTMLButtonElement>("button[data-sunset]");
  if (sunset) sunset.disabled = state.phase === "夜晚" || state.paused;
  $("#umbrella").hidden = !!state.room || !driving();
  $("#umbrella").textContent = state.umbrella ? "收伞" : "撑伞";
  $("#condition").textContent = scene.survey
    ? `住客在${state.room ? "屋内" : onPier(state.player) ? "码头" : labels[state.area]}`
    : `${state.wet} · ${state.feel}${state.umbrella ? " · 伞下" : ""}`;
  const last = state.log.findLast(
    (e) =>
      e.revision > observingSince &&
      !["pause_world", "resume_world"].includes(e.action),
  );
  const modeLabel = activity?.active
    ? "观测中"
    : driving()
      ? "代控中"
      : scene.survey
        ? "巡视"
        : "旁观";
  $("#mode-label").textContent = modeLabel;
  $("#control").classList.toggle("driving", !!controlId);
  $("#control").title = `${resident} · ${modeLabel} · 岛主设置`;
  pause.textContent = state.paused ? "▶" : "Ⅱ";
  pause.setAttribute("aria-label", state.paused ? "恢复世界" : "暂停世界");
  const seated = state.seat && !scene.route.length;
  const seatText = state.seat?.id === pierSeat.id ? "坐在码头边" : "坐在木椅上";
  if (state.paused) hint.textContent = "世界已暂停";
  else if (scene.surveyRoom)
    hint.textContent = "室内巡视 · 出门看外景，跟随回到住客身边";
  else if (scene.survey)
    hint.textContent = controlId
      ? "巡视中 · 暂停代控，跟随后恢复"
      : "巡视中 · 点小屋或灯塔进入，跟随回到住客身边";
  else if (activity?.active) {
    hint.textContent = activity.sight
      ? `${resident}注意到了身边的风景`
      : scene.route.length
        ? `跟随${resident} · 行走中`
        : seated
          ? `${resident}${seatText}${last ? ` · ${last.text}` : ""}`
          : last
            ? `刚刚 · ${last.text}`
            : `跟随${resident} · 等待行动`;
  } else if (!driving())
    hint.textContent = scene.interior
      ? `跟随${resident} · 点「出门」只移动视角`
      : `跟随${resident} · 点小屋或灯塔进入，拖动画面巡视`;
  else if (state.room) hint.textContent = "点地板走动 · 左下角衣柜可换衣";
  else if (scene.route.length) hint.textContent = "行走中";
  else {
    const sea =
      state.phase === "夜晚"
        ? "夜色已深 · 今晚的晚霞已过"
        : state.phase === "黄昏"
          ? "看晚霞 · 在海边停留片刻"
          : "看晚霞 · 等到 18:20";
    hint.textContent =
      [seated && seatText, bySea() && sea, state.canFish && "可以钓鱼"]
        .filter(Boolean)
        .join(" · ") || "点地面行走 · 点物件互动";
  }
}
import { openWardrobe } from "./wardrobe";
import { openPermit } from "./permit";
import { builtins, type Outfit, type Skin } from "../core/avatars";
import { atCloset, cabinet } from "../core/cottage";
async function managePermit() {
  try {
    const result = await call("get_permit", {});
    openPermit(call, refresh, result.data);
  } catch (e) {
    notice((e as Error).message);
  }
}
let avatarVersion = -1;
let appearance = "";
let openingCloset = false;
function wardrobe() {
  close();
  const observing = !driving();
  const here = atCloset(state.room) && !scene.route.length && !observing;
  scene.fitting = here;
  openWardrobe(
    call,
    observing,
    refresh,
    here,
    () => {
      scene.fitting = false;
    },
    goCloset,
  );
}
async function goCloset() {
  if (!driving() || busy || openingCloset) return;
  if (scene.route.length) return notice("还在路上");
  if (atCloset(state.room)) return wardrobe();
  openingCloset = true;
  try {
    await run("play", { goal: "closet" });
    if (!atCloset(state.room)) return;
    const arrived = () => {
      if (!atCloset(state.room) || state.paused || !driving()) return;
      if (scene.route.length) requestAnimationFrame(arrived);
      else if (!document.querySelector("dialog[open]")) wardrobe();
    };
    arrived();
  } finally {
    openingCloset = false;
  }
}
let refreshing: Promise<void> | undefined;
async function refresh() {
  if (refreshing) await refreshing;
  if (!owner) return;
  if (!refreshing)
    refreshing = loadFrame().finally(() => {
      refreshing = undefined;
    });
  return refreshing;
}
async function loadFrame() {
  try {
    const requestedControl = controlId;
    const r = await call("snapshot", { since: state?.revision });
    if (controlId && requestedControl === controlId && !r.controlling) {
      loseControl();
      notice(
        r.activity?.active
          ? "住客已上岛 · 恢复旁观"
          : "本页代控已结束 · 恢复旁观",
      );
    }
    sessionStorage.setItem("island-owner", owner);
    scene.unread = r.unread ?? 0;
    scene.requestPending = r.requestPending === true;
    $("#mail").textContent = scene.unread ? `信箱 · ${scene.unread}` : "信箱";
    let changeBehindCurtain: Skin | undefined;
    const changedSkin = avatarVersion !== r.avatarVersion;
    if (changedSkin) {
      const { data } = await call("get_avatar", {});
      // 取衣橱时若又换了衣服，等下一次配套的世界快照再展示。
      if (data.version === r.avatarVersion) {
        const base: Skin =
          data.skins.find((s: Skin) => s.id === data.current) ?? builtins[0];
        const outfit = data.outfits?.find((o: Outfit) => o.id === data.outfit);
        const skin = { ...base, body: data.body, outfit };
        const look = [base.id, data.body, data.outfit].join(":");
        if (appearance !== look) {
          if (avatarVersion >= 0 && atCloset((r.data ?? state).room)) {
            changeBehindCurtain = skin;
          } else scene.skin = skin;
          appearance = look;
        }
        if (data.warning) notice(data.warning);
        avatarVersion = data.version;
      }
    }
    const profileChanged = profile.version !== r.profile.version;
    profile = r.profile;
    resident = r.profile.displayName ?? "住客";
    scene.doorName = resident;
    const changed =
      profileChanged || JSON.stringify(activity) !== JSON.stringify(r.activity);
    if (activity?.sight && activity.sight !== r.activity?.sight)
      $("#notice").hidden = true;
    if (r.activity?.sight && activity?.sight !== r.activity.sight)
      notice(r.activity.sight);
    if (!!activity?.active !== !!r.activity.active) {
      close();
      observingSince = r.revision;
    }
    activity = r.activity;
    scene.pendingSight = !!activity?.sight;
    if (!activity?.active) agentKey = "";
    if (r.data) {
      const first = !state;
      state = r.data;
      if (!first) {
        const missed = state.log.findLast(
          (e) =>
            e.unseen &&
            e.encounter &&
            e.revision > (scene.state?.revision ?? 0),
        );
        if (missed?.encounter)
          notice(`${encounters[missed.encounter.kind][0]} · 住客没有留意`);
      }
      scene.receive(state);
      $("#clock").textContent =
        `第 ${state.day} 天　${state.time}　${state.weather}`;
      $("#sky").textContent =
        state.weather === "小雨"
          ? "☂"
          : state.weather === "多云"
            ? "☁"
            : state.phase === "夜晚"
              ? "☾"
              : "☀";
      if (first && state.recovery) notice(state.recovery);
    }
    if (changeBehindCurtain) {
      scene.changeClothes(changeBehindCurtain);
      notice("衣柜旁 · 正在换衣");
    }
    controls();
    if (
      (["岛主设置", "住客资料"].includes(panelName) && changed) ||
      (["足迹", "岛况"].includes(panelName) && r.data)
    ) {
      const scroll = body.scrollTop;
      show(panelName);
      body.scrollTop = scroll;
    }
  } catch (e) {
    notice(owner ? "暂时连不上小岛，正在重连" : (e as Error).message);
  }
}
async function run(name: string, args: object = {}) {
  if (
    busy ||
    switching ||
    (!driving() &&
      ![
        "start_activity",
        "end_activity",
        "pause_world",
        "resume_world",
      ].includes(name))
  )
    return;
  if (
    scene.route.length &&
    !["pause_world", "resume_world", "end_activity"].includes(name)
  ) {
    notice("还在路上");
    return;
  }
  busy = true;
  try {
    const r = await call(name, args);
    if (name === "start_activity") {
      agentKey = r.data.token;
      loseControl();
    }
    if (r.data?.event) notice(r.data.event.text);
    if (name === "play" && typeof r.data === "string")
      notice(r.data.split("。")[0]);
    close();
    await refresh();
    if (name === "start_activity") show("岛主设置");
  } catch (e) {
    notice((e as Error).message);
  } finally {
    busy = false;
  }
}
function close() {
  panelName = "";
  $("#control").setAttribute("aria-expanded", "false");
  panel.hidden = true;
  minimap.hidden = !state;
  if (state) redrawMap();
  scene.focus = undefined;
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.remove("active"));
}
function button(label: string, fn: () => unknown, target = body, kind = "") {
  const b = document.createElement("button");
  if (kind) {
    const img = new Image();
    img.src = icon(kind);
    img.alt = "";
    b.append(img);
  }
  b.append(label);
  b.onclick = fn;
  target.appendChild(b);
  return b;
}
function line(text: string, tag = "p") {
  const el = document.createElement(tag);
  el.textContent = text;
  body.append(el);
  return el;
}
function placePanel() {
  panel.classList.toggle("dock-left", scene.characterX > innerWidth / 2 + 16);
}
window.addEventListener("resize", () => {
  // 下一次游戏帧才有新视窗下的角色位置，浏览器的下一帧可能早于它。
  if (!panel.hidden && scene.ready) {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, placePanel);
    scene.events.once(Phaser.Scenes.Events.POST_UPDATE, placePanel);
  }
});
function open(title: string) {
  close();
  panelName = title;
  $("#control").setAttribute(
    "aria-expanded",
    String(title === "岛主设置" || title === "住客资料"),
  );
  placePanel();
  panel.hidden = false;
  minimap.hidden = true;
  $("#title").textContent = title;
  body.replaceChildren();
  body.scrollTop = 0;
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.toggle("active", b.textContent === title));
}
import { openMailbox } from "./mail";
const mailbox = props.find((p) => p.kind === "mailbox")!;
function checkMail() {
  if (state) {
    close();
    openMailbox(
      call,
      !driving(),
      !state.room && distance(state.player, mailbox) <= 1,
      resident,
    );
  }
}
$("#mail").onclick = checkMail;
function goHarbor() {
  return run("play", { goal: "harbor" });
}
function harborMenu() {
  if (!driving()) return;
  open("潮汐码头");
  scene.focus = harbor;
  line(
    scene.requestPending
      ? "灯塔窗口在闪，有待处理的连接请求。"
      : "航线尚未开放",
    "small",
  );
  if (distance(state.player, harbor) > 0)
    button("走到码头尽头", goHarbor, body, "sign");
  if (state.seat?.id === pierSeat.id)
    button("起身", () => run("play", { goal: "stand" }), body, "chair");
  else
    button(
      distance(state.player, harbor) ? "走过去坐下" : "坐下",
      () => run("play", { goal: "seat", id: pierSeat.id }),
      body,
      "chair",
    );
  if (!onPier(state.player)) return;
  const sunset = button(
    "看晚霞",
    () => run("play", { goal: "sunset" }),
    body,
    "sunset",
  );
  sunset.disabled = state.phase === "夜晚" || state.paused;
  if (state.canFish) button("钓鱼 · 20 分钟", () => run("fish"), body, "rod");
  button("停留", () => show("停留"), body, "chair");
}
function inspect(o: Prop) {
  if (o.id === pierSeat.id) return harborMenu();
  if (o.kind === "mailbox" && distance(o, state.player) <= 1)
    return checkMail();
  if (o.kind === "house") {
    show("回屋");
    return;
  }
  open(names[o.kind]);
  scene.focus = o;
  const d = distance(state.player, o);
  line(`位置 ${key(o)} · 相距 ${d} 格`, "small");
  const placed = state.placed.some((p) => p.id === o.id);
  if (placed && o.kind === "chair") {
    if (state.seat?.id === o.id)
      button("从木椅上起身", () => run("play", { goal: "stand" }));
    else
      button(d > 1 ? "走近并坐下" : "坐下", () =>
        run("play", { goal: "seat", id: o.id }),
      );
    button(d > 1 ? "走近并收回背包" : "收回背包", () =>
      run("play", { goal: "retrieve", id: o.id }),
    );
  }
  if (d > 1) {
    button("走到附近", () => run("move_to", { target: { id: o.id } }));
    return;
  }
  if (state.resources.some((p) => p.id === o.id))
    button("采集 · 5 分钟", () => run("gather", { id: o.id }));
  if (placed && o.kind !== "chair")
    button("收回背包", () => run("remove_object", { id: o.id }));
  button("查看", () => run("interact", { id: o.id }));
}
import { cropNames } from "../core/garden";
function gardenMenu(plot?: string) {
  open("庭院菜圃");
  line("雨水或浇水能加快生长。不浇也会成熟，不会枯萎。", "small");
  if (!state.garden.length) line("菜畦上放着家具，收回后就可以种植。");
  for (const [i, p] of state.garden.entries()) {
    if (plot && plot !== p.id) continue;
    const name = p.crop ? cropNames[p.crop] : "空地";
    const status =
      p.stage === "ripe"
        ? "可收获"
        : p.crop
          ? `${p.stage === "seed" ? "种子" : "幼苗"} · 还需 ${p.remaining} 分钟`
          : "可播种";
    if (!plot) {
      button(`第 ${i + 1} 畦 · ${name}　${status}`, () => gardenMenu(p.id));
      continue;
    }
    scene.focus = p;
    line(`第 ${i + 1} 畦 · ${name} · ${status}`);
    const work = (goal: string, crop?: string) =>
      run("play", { goal, plot: p.id, crop });
    if (!p.crop)
      for (const [crop, label] of Object.entries(cropNames))
        button(`种${label} · 5 分钟`, () => work("plant", crop), body, crop);
    else if (p.stage === "ripe") button(`收获${name}`, () => work("harvest"));
    else if (!p.watered) button("浇水 · 5 分钟", () => work("water"));
    else line("土壤湿润，不必再浇了。");
    if (distance(p, state.player) > 1)
      line("操作时住客会先走到菜地。", "small");
    button("查看全部菜畦", () => gardenMenu());
  }
}
function show(title: string) {
  if (!state) return;
  open(title);
  switch (title) {
    case "岛主设置": {
      line(
        `${resident} · ${activity?.active ? "自主活动中" : driving() ? "岛主代控中" : scene.survey ? "巡视中" : "旁观中"}`,
        "strong",
      );
      const toggle = button("允许岛主代控", () => void setControl(!controlId));
      toggle.id = "drive-switch";
      toggle.setAttribute("role", "switch");
      toggle.setAttribute("aria-checked", String(!!controlId));
      toggle.disabled = !!activity?.active || switching;
      line(
        activity?.active
          ? "住客正在活动，不能开启代控。活动结束后仍保持旁观。"
          : controlId
            ? "当前页面已获代控权限。关闭开关即恢复旁观，已完成的行动会保留。"
            : "默认只移动镜头。开启后可以直接操作住客，行动会写入存档。仅本页有效，刷新或住客上岛后自动关闭。",
        "small",
      );
      line("上岛与活动", "strong").className = "settings-group";
      if (activity?.active) {
        if (activity.sight) {
          line(activity.sight);
          line(
            activity.choices?.includes("fish_here")
              ? "这里也能钓鱼。住客可以就地下竿，也可以继续原来的行程。"
              : activity.choices?.includes("watch")
                ? "等住客选择：停下看看，或继续走。"
                : "住客停下看了看，可以继续原来的行程。",
            "small",
          );
        }
        line(`本次剩余 ${activity.actions} 次行动、${activity.calls} 次调用。`);
        if (agentKey) {
          line("这是手动授权活动的临时令牌，与自主上岛密钥分开。", "small");
          const input = document.createElement("input");
          input.type = "password";
          input.setAttribute("aria-label", "单次活动令牌");
          input.value = agentKey;
          input.readOnly = true;
          input.onclick = () => input.select();
          body.append(input);
          button("复制活动令牌", async () => {
            try {
              await navigator.clipboard.writeText(agentKey);
              notice("已复制本次令牌");
            } catch {
              input.select();
            }
          });
        }
        button("结束活动，保持旁观", () => run("end_activity"));
      } else {
        line("单次授权 · 最多 15 分钟、30 次行动、100 次调用。", "small");
        button(`允许${resident}上岛`, () => run("start_activity"));
      }
      button("自主上岛许可设置", managePermit);
      line("住客", "strong").className = "settings-group";
      button("住客资料 · 门牌", () => show("住客资料"));
      button(
        `形象衣橱 · ${scene.skin.outfit?.name ?? scene.skin.name}`,
        wardrobe,
      );
      break;
    }
    case "岛况": {
      const where = state.room
        ? "小屋里"
        : onPier(state.player)
          ? "潮汐码头"
          : labels[state.area];
      line(`${resident}在${where} · ${state.wet} · ${state.feel}`);
      line(
        `已摆放 ${state.placed.length} 件家具 · ${state.garden.filter((p) => p.stage === "ripe").length} 畦可收获`,
        "small",
      );
      line("只切换镜头，不移动住客", "small");
      button("进入小屋", () => enterView("home"), body, "wood");
      button("进入灯塔值守室", () => enterView("tower"), body, "lamp");
      for (const [id, point] of Object.entries(stops))
        button(
          id === "home"
            ? "小屋外"
            : id === "tower"
              ? "灯塔外"
              : labels[id as keyof typeof stops],
          () => visit(point),
        );
      button("潮汐码头", () => visit(harbor));
      break;
    }
    case "衣柜":
      close();
      void goCloset();
      break;
    case "回屋":
    case "烤火":
    case "窗边":
    case "出门":
      close();
      run("play", {
        goal: { 回屋: "enter", 烤火: "warm", 窗边: "window", 出门: "exit" }[
          title
        ],
      });
      break;
    case "休息":
      button("在窗边坐一会儿 · 20 分钟", () => run("play", { goal: "sit" }));
      button("躺下小睡 · 1 小时", () => run("play", { goal: "nap" }));
      button("原地休息", () => show("停留"));
      break;
    case "去往":
      button("回屋 · 避雨取暖", () => show("回屋"));
      button("回家换衣 · 左下角衣柜", goCloset);
      button("门口信箱", () => run("move_to", { target: { id: mailbox.id } }));
      button("庭院菜圃 · 种植与收获", () => gardenMenu(), body, "radish");
      button("潮汐码头 · 灯塔东侧", goHarbor, body, "sign");
      for (const [id, p] of Object.entries(stops))
        button(
          `${labels[id as keyof typeof labels]}　${key(p)}${id === "beach" ? " · 钓点" : ""}`,
          () => run("move_to", { target: id }),
        );
      break;
    case "附近":
      for (const o of state.nearby.slice(0, 10))
        button(
          `${o.label}　${o.distance} 格${o.gatherable ? " · 可采集" : ""}`,
          () => inspect(o),
        );
      if (!body.children.length) line("周围六格内没有物件。");
      break;
    case "背包":
      for (const [id, count] of Object.entries(state.inventory))
        if (count) {
          const label = `${names[id]} × ${count}`;
          if (driving() && furniture.some((f) => f === id))
            button(
              `${label}　摆放`,
              () => {
                open(`摆放${names[id]}`);
                if (!state.sites.length) line("没有相邻空地，换个地方试试。");
                for (const p of state.sites) {
                  const dir =
                    p.x < state.player.x
                      ? "左"
                      : p.x > state.player.x
                        ? "右"
                        : p.y < state.player.y
                          ? "上"
                          : "下";
                  button(`${dir}方 · ${key(p)}`, () =>
                    run("place_object", { item: id, ...p }),
                  );
                }
              },
              body,
              id,
            );
          else {
            const row = line(label);
            row.className = "row";
            const img = new Image();
            img.src = icon(id);
            img.alt = "";
            row.prepend(img);
          }
        }
      break;
    case "停留":
      for (const n of [15, 60, 180])
        button(`停留 ${n} 分钟`, () => run("wait", { minutes: n }));
      for (const [hour, label] of [
        [17, "黄昏"],
        [20, "夜晚"],
        [6, "清晨"],
      ] as const)
        button(`等到${label}`, () =>
          run("wait", {
            minutes: (hour * 60 - (state.minutes % 1440) + 1440) % 1440 || 1440,
          }),
        );
      break;
    case "足迹": {
      const preview = (kind?: EncounterKind) => {
        open("岛上偶遇");
        line("动画预览 · 不推进时间，不计入足迹", "small");
        postcard(body, kind, () => scene.skin);
        button("返回足迹", () => show("足迹"));
      };
      button(`岛上偶遇 · 预览${Object.keys(encounters).length}种动画`, () =>
        preview(),
      );
      line("近期行动 · 仅记录岛上发生的事", "small");
      if (!state.log.length) line("还没有行动记录。");
      for (const e of [...state.log].reverse()) {
        const c = clockView(e.minutes);
        line(`第 ${c.day} 天 ${c.time}　${e.text}`);
        const kind = e.encounter?.kind;
        if (kind) {
          if (e.unseen) line("岛主视角 · 住客没有留意", "small");
          button(`再看一遍 · ${encounters[kind][0]}`, () => preview(kind));
        }
      }
      break;
    }
    case "钓鱼":
      if (state.canFish) button("抛竿 · 20 分钟", () => run("fish"));
      else {
        line("站在海滩临水的一格就能钓鱼。");
        button("走到海边钓点", () => run("move_to", { target: "beach" }));
      }
      break;
    case "住客资料":
      line(
        profile.needsSignature
          ? "门牌留白，等待住客第一次亲自署名。"
          : `门牌 · ${resident}`,
      );
      if (profile.firstName && !activity?.active) {
        line(`最初署名：${profile.firstName}。更名不会更换存档。`, "small");
        const input = document.createElement("input");
        input.value = resident;
        input.setAttribute("aria-label", "住客显示名");
        body.append(input);
        const version = profile.version;
        button("保存门牌名字", async () => {
          try {
            await call("rename_profile", { name: input.value, version });
            close();
            await refresh();
            notice("门牌已更新");
          } catch (e) {
            notice((e as Error).message);
          }
        });
      }
      button("返回岛主设置", () => show("岛主设置"));
      break;
  }
}
$("#umbrella").onclick = () =>
  state && run("play", { goal: "umbrella", open: !state.umbrella });
$("#control").onclick = () => {
  if (panelName === "岛主设置" || panelName === "住客资料") close();
  else show("岛主设置");
};
$("#close").onclick = close;
pause.onclick = () =>
  state && run(state.paused ? "resume_world" : "pause_world");
scene.pick = (p) => {
  if (!state || !driving()) return;
  if (panelName) {
    close();
    return;
  }
  if (state.room) {
    if (key(p) === key(cabinet)) return show("衣柜");
    if (p.y === 9 && Math.abs(p.x - 6) <= 1) return show("出门");
    if (p.y <= 1 && p.y >= -1 && [9, 10].includes(p.x)) return show("烤火");
    if (p.y <= 0 && p.y >= -1 && p.x >= 5 && p.x <= 7) return show("窗边");
    if (
      (p.x >= 1 && p.x <= 3 && p.y >= 1 && p.y <= 2) ||
      key(p) === "7,1" ||
      key(p) === "4,4"
    )
      return show("休息");
    if (p.x > 0 && p.x < 12 && p.y > 0 && p.y < 9)
      run("play", { goal: "indoor_move", ...p });
    return;
  }
  if (onPier(p)) {
    if (
      key(p) === key(harbor) ||
      key(p) === key(pierSeat) ||
      key(p) === key(state.player)
    )
      return harborMenu();
    return run("move_to", { target: p });
  }
  const placed = state.placed.find((o) => key(o) === key(p));
  if (placed) return inspect(placed);
  if (p.x === mailbox.x && (p.y === mailbox.y || p.y === mailbox.y - 1))
    return inspect(mailbox);
  const plot = state.garden.find((o) => key(o) === key(p));
  if (plot) return gardenMenu(plot.id);
  const o =
    [...state.resources, ...props].find((o) => key(o) === key(p)) ??
    props.find(
      (o) =>
        ["house", "tower"].includes(o.kind) &&
        Math.abs(o.x - p.x) <= 1 &&
        p.y < o.y &&
        o.y - p.y <= 3,
    );
  if (o) inspect(o);
  else if (distance(p, state.player) === 0) show("附近");
  else run("move_to", { target: p });
};
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (document.querySelector("dialog[open]")) return;
    if (panelName) close();
    else if (scene.survey) visit(null);
    return;
  }
  if (
    !state ||
    panelName ||
    busy ||
    switching ||
    (driving() && scene.route.length > 0) ||
    document.querySelector("dialog[open]")
  )
    return;
  const offset: Record<string, number[]> = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
  };
  const d = offset[e.key];
  if (d && !e.defaultPrevented && !e.altKey && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    if (!driving()) {
      scene.panBy(d[0], d[1]);
      redrawMap();
      return;
    }
    if (state.room) {
      run("play", {
        goal: "indoor_move",
        x: state.room.x + d[0],
        y: state.room.y + d[1],
      });
      return;
    }
    run("move_to", {
      target: { x: state.player.x + d[0], y: state.player.y + d[1] },
    });
  }
});
$("form").onsubmit = (e) => {
  e.preventDefault();
  owner = $<HTMLInputElement>("form input").value.trim();
  login.close();
  refresh();
};
if (!owner) login.showModal();
else refresh();
setInterval(() => {
  if (!refreshing) void refresh();
}, 650);
