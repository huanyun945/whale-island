import { encounters, type EncounterKind } from "../core/encounters";
import { drawEncounter, encounterLoopMs } from "./encounterArt";
import { sprite } from "./art";
import { faceTop, drawAvatar, drawAvatarFace } from "./avatarArt";
import { portrait } from "./traveler";
import { builtins, type Skin } from "../core/avatars";

// 只在本地绘制样片，不读写世界或活动会话。
export function postcard(
  root: HTMLElement,
  initial: EncounterKind = "butterfly",
  currentSkin: () => Skin = () => builtins[0],
) {
  const frame = document.createElement("canvas"),
    c = frame.getContext("2d")!;
  frame.width = 150 * portrait.scale;
  frame.height = 94 * portrait.scale;
  c.scale(portrait.scale, portrait.scale);
  frame.className = "postcard";
  frame.setAttribute("role", "img");
  const caption = document.createElement("p"),
    list = document.createElement("div");
  caption.setAttribute("aria-live", "polite");
  list.className = "postcard-tabs";
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", "选择奇遇动画");
  root.append(frame, caption, list);
  let current = initial,
    started = performance.now();
  function select(kind: EncounterKind) {
    current = kind;
    started = performance.now();
    const [name, title] = encounters[kind];
    caption.textContent = title;
    frame.setAttribute("aria-label", name + " · 动画预览");
    // 后台标签页可能暂停动画回调，切换时先同步绘制首帧。
    paint(0);
    for (const child of list.children)
      child.setAttribute(
        "aria-pressed",
        String(child.getAttribute("value") === kind),
      );
  }
  for (const kind of Object.keys(encounters) as EncounterKind[]) {
    const b = document.createElement("button");
    b.type = "button";
    b.value = kind;
    b.textContent = encounters[kind][0];
    b.onclick = () => select(kind);
    list.append(b);
  }
  select(current);
  function paint(ms: number) {
    const phase = (ms % encounterLoopMs) / encounterLoopMs;
    const night = current === "meteor" || current === "fireflies",
      offshore =
        current === "whale" || current === "fish_jump" || current === "sail",
      sea = offshore || current === "rare_shell" || current === "gull";
    const box = (color: string, x: number, y: number, w: number, h: number) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    box(night ? "#283858" : sea ? "#9fdad6" : "#bde1dc", 0, 0, 150, 94);
    if (!night)
      for (const [x, y] of [
        [10, 13],
        [118, 24],
        [89, 10],
      ]) {
        box("#fffadb", x, y, 18, 3);
        box("#fffadb", x + 4, y - 3, 9, 4);
      }
    if (sea) {
      box("#66b4bc", 0, 30, 150, 64);
      const tide = phase * Math.PI * 4;
      for (let i = 0; i < 14; i++)
        box(
          "#bceddc",
          Math.round((17 * i + 8 + 5 * Math.sin(tide + i)) % 158) - 7,
          33 + i * 2,
          6,
          1,
        );
      for (let x = 0; x < 150; x += 2) {
        const top = 62 + Math.round(Math.sin(x / 13 + tide) * 2);
        box("#fcf8d9", x, top, 2, 3);
        box("#efd298", x, top + 3, 2, 35);
      }
    } else {
      box(night ? "#405b62" : "#98b871", 0, 52, 150, 42);
      for (let i = 0; i < 51; i++)
        box(
          night ? "#557673" : "#c5d989",
          (i * 31) % 150,
          56 + ((i * 13) % 38),
          3,
          1,
        );
      for (const x of [6, 26, 126, 146])
        sprite(c, x % 3 ? "tree" : "pine", x, 60 + (x % 9));
      if (night) box("#1b255766", 0, 0, 150, 94);
    }
    const side = sea || current === "butterfly" || current === "sparrow",
      px = side ? 49 : 75,
      x = current === "gull" ? 86 : side ? 96 : 75;
    box("#37494155", px - 9, 82, 19, 4);
    const skin = currentSkin(),
      pose = (phase * 2) % 1 > 0.974 ? 6 : 0;
    drawAvatar(c, skin, px, 78, pose);
    if (skin.kind === "traveler") {
      c.save();
      c.translate(px + portrait.x, 78 + faceTop(skin, pose));
      c.scale(1 / portrait.scale, 1 / portrait.scale);
      drawAvatarFace(c, skin, pose);
      c.restore();
    }
    if (current === "butterfly") sprite(c, "flower", x, 78);
    if (current === "sparrow")
      for (const dx of [-16, 0, 16]) sprite(c, "fence", x + dx, 78);
    if (current === "gull") sprite(c, "chair", x, 78);
    drawEncounter(c, current, x, offshore ? 49 : 78, ms);
  }
  function render(now: number) {
    if (!frame.isConnected || frame.closest("[hidden]")) return;
    paint(Math.max(0, now - started));
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}
