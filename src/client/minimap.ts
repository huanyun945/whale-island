import {
  H,
  W,
  noise,
  pierEntry,
  pierSeat,
  props,
  rows,
  type Point,
} from "../core/map";
import { size } from "./ground";
import type { Island } from "./scene";
import "./minimap.css";

const unit = 3;
const center = (n: number) => Math.floor((n + 0.5) * unit);
const house = props.find((p) => p.kind === "house")!;
const tower = props.find((p) => p.kind === "tower")!;

// Keep the coast and landmarks crisp at three pixels per tile. Only the garden,
// camera and location marks need to be redrawn as the world changes.
function terrain() {
  const canvas = document.createElement("canvas");
  canvas.width = W * unit;
  canvas.height = H * unit;
  const c = canvas.getContext("2d")!;
  function box(color: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  const land: Record<string, string> = {
    f: "#76af72",
    g: "#acd476",
    s: "#f7dc95",
    "=": "#f4bd72",
  };
  box("#63b2bc", 0, 0, canvas.width, canvas.height);
  rows.forEach((row, y) => {
    for (let x = 0; x < W; x++) {
      const t = row[x],
        i = x * unit,
        j = y * unit,
        n = noise(x, y);
      if (t === "~") {
        const shore =
          row[x - 1] === "s" ||
          row[x + 1] === "s" ||
          rows[y - 1]?.[x] === "s" ||
          rows[y + 1]?.[x] === "s";
        if (shore) box("#a5e1cf", i, j, unit, unit);
        if (n < (shore ? 0.55 : 0.044)) {
          box(shore ? "#ecf7d9" : "#8bd3d0", i, j + 1, 3, 1);
          if (!shore) box("#8bd3d0", i + 3, j, 2, 1);
        }
      } else {
        box(land[t], i, j, unit, unit);
        if (n < 0.19) box(t === "g" ? "#8dbe66" : "#ffedac", i, j + 1, 2, 1);
      }
    }
  });
  for (const p of props) {
    const x = center(p.x),
      y = center(p.y);
    if (p.kind === "tree" || p.kind === "pine") {
      const pine = p.kind === "pine";
      box("#805c39", x, y - 1, 2, 3);
      box("#3a7857", x - 2, y - 3, 5, 3);
      box(pine ? "#458d5e" : "#64a854", x - 2, y - 4, 5, 3);
      box(pine ? "#458d5e" : "#64a854", x - 1, y - 6, 3, 3);
      box(pine ? "#87bc6b" : "#aed366", x - 1, y - 5, 2, 2);
    } else if (p.kind === "rock") box("#9b997d", x - 1, y - 1, 3, 2);
  }
  const pierY = center(pierEntry.y);
  for (let i = pierEntry.x; i <= pierSeat.x; i++) {
    box("#925736", i * unit, pierY - 2, unit, 6);
    box("#efb768", i * unit, pierY - 2, unit - 1, 4);
  }
  const ink = "#714338",
    roof = "#d65d3f",
    cream = "#fff1bc";
  const x = center(house.x),
    y = center(house.y);
  box(ink, x - 7, y - 8, 15, 10);
  box(cream, x - 6, y - 6, 13, 6);
  box(ink, x + 3, y - 14, 3, 6);
  for (let i = 0; i < 5; i++) {
    box(ink, x - i * 2 - 1, y - 15 + 2 * i, i * 4 + 3, 2);
    box(roof, x - i * 2, y - 14 + 2 * i, i * 4 + 1, 2);
  }
  box(ink, x - 1, y - 4, 3, 5);
  box("#649c99", x + 3, y - 4, 2, 2);
  const tx = center(tower.x),
    ty = center(tower.y);
  box(ink, tx - 4, ty - 16, 9, 18);
  box(cream, tx - 3, ty - 15, 7, 15);
  box(roof, tx - 3, ty - 7, 7, 4);
  box(ink, tx - 6, ty - 12, 13, 2);
  box("#ffbf38", tx - 2, ty - 15, 5, 3);
  box(ink, tx - 5, ty - 18, 11, 2);
  box(roof, tx - 3, ty - 20, 7, 3);
  box(ink, tx - 1, ty - 22, 3, 2);
  return canvas;
}

export function mountMinimap(
  root: HTMLElement,
  scene: Island,
  visit: (p: Point | null) => void,
): () => void {
  const base = terrain();
  root.classList.add("paper");
  root.innerHTML = `
    <button type="button" class="mm-toggle" aria-controls="mm-map">
      <svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true">
        <path fill="#ffe19c" stroke="#795238" stroke-width="2" d="M1 4 7 2 13 4 19 2V14L13 16 7 14 1 16Z"/>
        <path fill="#92bc64" d="M2 5 7 3V8L2 10ZM13 9 18 7V13L13 15Z"/>
        <path stroke="#ae7842" d="M7 3V14M13 4V15"/>
      </svg>小地图
    </button>
    <button type="button" class="mm-follow"></button>
    <canvas id="mm-map" tabindex="0" aria-label="点击、拖动或用方向键巡视小岛，不会移动旅人"></canvas>
    <div class="mm-key"><span class="mm-fish">旅人</span><span class="mm-view">视野</span><span>点按或拖动巡视</span></div>`;
  const toggle = root.querySelector<HTMLButtonElement>(".mm-toggle")!;
  const follow = root.querySelector<HTMLButtonElement>(".mm-follow")!;
  const canvas = root.querySelector("canvas")!;
  canvas.width = base.width;
  canvas.height = base.height;
  const c = canvas.getContext("2d")!;
  const compact = matchMedia("(max-width: 800px), (max-height: 620px)");
  let pointer: number | null = null;
  let compactLayout = compact.matches;
  let expanded = !compactLayout;
  let tightInterior = false;
  let restoreMap = false;

  // The tool buttons can wrap when the umbrella appears. Reserve the actual
  // occupied space rather than assuming one toolbar row on every phone.
  const bars = document.querySelectorAll("header, #tools");
  const footer = document.querySelector("footer");
  function fit() {
    const top =
      Math.ceil(
        Math.max(
          0,
          ...Array.from(bars, (bar) => bar.getBoundingClientRect().bottom),
        ),
      ) + 12;
    const bottom = footer?.getBoundingClientRect().top ?? innerHeight;
    const space = Math.floor(bottom - top - 10);
    root.style.top = `${top}px`;
    root.style.setProperty("--mm-space", `${space}px`);
    root.classList.toggle("mm-side", space < 286);
  }
  const observer = new ResizeObserver(fit);
  bars.forEach((bar) => observer.observe(bar));
  if (footer) observer.observe(footer);
  window.addEventListener("resize", fit);
  fit();

  function refresh() {
    const looking = !!scene.survey;
    // 室内画布居中放大；左右留白不足时自动收起，仍可手动展开。
    const tight = !!scene.interior && (innerWidth - 208 * scene.zoom) / 2 < 290;
    if (
      pointer === null &&
      (tight !== tightInterior || compact.matches !== compactLayout)
    ) {
      const changedSize = compactLayout !== compact.matches;
      compactLayout = compact.matches;
      tightInterior = tight;
      const wanted = changedSize ? !compactLayout : restoreMap || expanded;
      restoreMap = tight && wanted;
      expand(wanted && !tight);
      return;
    }
    follow.hidden = !looking && !expanded;
    follow.disabled = !looking;
    const label = looking ? "回到身边" : "跟随中";
    if (follow.textContent !== label) follow.textContent = label;
    if (!expanded || root.hidden || !scene.ready || !scene.state) return;
    c.drawImage(base, 0, 0);
    for (const p of scene.state.garden) {
      c.fillStyle = "#905532";
      c.fillRect(p.x * unit, p.y * unit, unit, unit);
      c.fillStyle = p.crop ? "#ccec67" : "#e0a569";
      c.fillRect(p.x * unit, p.y * unit, 2, 2);
    }
    const inside = !!scene.state.room;
    if (scene.interior) {
      const building = scene.interior === "tower" ? tower : house;
      const x = center(building.x) - 10.5,
        y = center(building.y) - 23.5;
      c.strokeStyle = "#365854";
      c.lineWidth = 3;
      c.strokeRect(x, y, 21, 28);
      c.strokeStyle = "#fffce0";
      c.lineWidth = 1;
      c.strokeRect(x, y, 21, 28);
    } else {
      const ratio = unit / size;
      const w = Math.round(scene.scale.width * ratio);
      const h = Math.round(scene.scale.height * ratio);
      // While dragging, lookAt has moved the focus but Phaser won't update
      // origin until its next frame. Show the new view under the pointer now.
      const focus = pointer !== null && scene.survey;
      const x =
        Math.round(
          focus ? (focus.x + 0.5) * unit - w / 2 : scene.origin.x * ratio,
        ) + 0.5;
      const y =
        Math.round(
          focus ? (focus.y + 0.5) * unit - h / 2 : scene.origin.y * ratio,
        ) + 0.5;
      c.strokeStyle = "#365854";
      c.lineWidth = 3;
      c.strokeRect(x, y, w, h);
      c.strokeStyle = "#fffce0";
      c.lineWidth = 1;
      c.strokeRect(x, y, w, h);
    }
    const p = inside ? house : scene.actor;
    const x = center(p.x),
      y = center(p.y);
    c.fillStyle = "#853737";
    c.fillRect(x - 4, y - 3, 9, 7);
    c.fillRect(x - 3, y - 4, 7, 9);
    c.fillStyle = "#fff9dc";
    c.fillRect(x - 3, y - 3, 7, 7);
    c.fillStyle = "#ed4c43";
    c.fillRect(x - 2, y - 2, 5, 5);
  }
  function expand(open: boolean) {
    expanded = open;
    root.classList.toggle("mm-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.title = open ? "收起小地图" : "展开小地图";
    if (!open && pointer !== null) {
      if (canvas.hasPointerCapture(pointer))
        canvas.releasePointerCapture(pointer);
      pointer = null;
    }
    refresh();
  }
  toggle.onclick = () => {
    restoreMap = false;
    expand(!expanded);
  };
  compact.onchange = refresh;
  window.addEventListener("resize", refresh);
  follow.onclick = () => {
    visit(null);
    expand(expanded && !compact.matches);
    toggle.focus({ preventScroll: true });
  };
  function select(x: number, y: number) {
    if (!scene.ready || !scene.state) return;
    const p = {
      x: Math.min(W - 1, Math.max(0, Math.floor(x))),
      y: Math.min(H - 1, Math.max(0, Math.floor(y))),
    };
    if (scene.surveyRoom || scene.survey?.x !== p.x || scene.survey.y !== p.y)
      visit(p);
    refresh();
  }
  function point(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    if (r.width && r.height)
      select(
        ((e.clientX - r.left) * W) / r.width,
        ((e.clientY - r.top) * H) / r.height,
      );
  }
  canvas.onpointerdown = (e) => {
    if (pointer !== null || e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    point(e);
  };
  canvas.onpointermove = (e) => {
    if (pointer === e.pointerId) point(e);
  };
  canvas.onpointerup = (e) => {
    if (pointer !== e.pointerId) return;
    point(e);
    pointer = null;
    if (compact.matches) expand(false);
  };
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (pointer === e.pointerId) pointer = null;
  };
  canvas.onkeydown = (e) => {
    const p = scene.survey ?? (scene.state?.room ? house : scene.actor);
    const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
    const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
    if (!dx && !dy) return;
    e.preventDefault();
    e.stopPropagation();
    select(Math.round(p.x) + dx, Math.round(p.y) + dy);
  };
  expand(expanded);
  return refresh;
}
