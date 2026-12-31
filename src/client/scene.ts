import Phaser from "phaser";
import {
  drawCabin,
  drawCurtain,
  drawUmbrella,
  drawWardrobe,
} from "./cottageArt";
import { ground } from "./ground";
import { drawTowerRoom } from "./towerArt";
export type SurveyRoom = "home" | "tower";
import { drawMailbox } from "./mailArt";
import { sprite } from "./art";
import { portrait } from "./traveler";
import { faceTop, drawAvatar, drawAvatarFace } from "./avatarArt";
import {
  drawSeated,
  drawPierSeated,
  pierLift,
  drawSunsetIcon,
  drawWater,
  seaLight,
  seatLift,
} from "./leisureArt";
import { builtins, type Skin } from "../core/avatars";
import { atCloset, cabinet, closet } from "../core/cottage";
import {
  W,
  H,
  stops,
  props,
  key,
  rows,
  pierSeat,
  type Point,
  type Prop,
} from "../core/map";
import {
  beaconAngle,
  drawRequestWindow,
  drawHarbor,
  drawHarborLights,
  harborFraming,
} from "./harborArt";
import { drawEncounter } from "./encounterArt";
import type { Appearance } from "../core/encounters";
import type { Entry, view } from "../core/game";
import { drawPlot, drawProduce } from "./gardenArt";
import type { gardenView } from "../core/garden";
export type Frame = ReturnType<typeof view> & {
  garden: ReturnType<typeof gardenView>;
  log: Entry[];
  resources: Prop[];
  placed: Prop[];
};
const center = (x: number) => Math.round(x * 16) + 8;
const wardrobe = { ...cabinet, id: "wardrobe", kind: "wardrobe" };
const drawTime = 320,
  holdTime = 420;
export class Island extends Phaser.Scene {
  field!: HTMLCanvasElement;
  layer!: Phaser.Textures.CanvasTexture;
  picture!: Phaser.GameObjects.Image;
  private detail!: CanvasRenderingContext2D;
  state?: Frame;
  route: Point[] = [];
  private stops = new Map<Point, Appearance>();
  private encounter?: { at: Appearance; since: number };
  public fitting = false;
  private worn = builtins[0];
  private pendingSkin?: Skin;
  private curtain = 0;
  private hold = 0;
  get skin() {
    return this.worn;
  }
  set skin(skin: Skin) {
    // 直接同步的永久形象优先于尚未合帘的旧请求。
    this.worn = skin;
    this.pendingSkin = undefined;
  }
  changeClothes(skin: Skin) {
    if (atCloset(this.state?.room ?? null)) this.pendingSkin = skin;
    else this.skin = skin;
  }
  private leaveCurtain() {
    if (this.pendingSkin) this.skin = this.pendingSkin;
    this.curtain = this.hold = 0;
  }
  private updateCurtain(delta: number) {
    if (!atCloset(this.state?.room ?? null)) {
      this.leaveCurtain();
      return;
    }
    // 快照位置可能领先画面数步；等待整条路线结束，不在途经时落帘。
    if (this.route.length || !atCloset(this.actor)) {
      this.curtain = this.hold = 0;
      return;
    }
    if (this.fitting) this.curtain = 1;
    else if (this.pendingSkin)
      this.curtain = Math.min(1, this.curtain + delta / drawTime);
    else if (this.hold > 0) this.hold -= delta;
    else this.curtain = Math.max(0, this.curtain - delta / drawTime);
    if (this.curtain === 1 && this.pendingSkin) {
      this.skin = this.pendingSkin;
      this.hold = holdTime;
    }
  }
  doorName = "住客";
  private door = document.getElementById("door-name")!;
  private house = props.find((o) => o.kind === "house")!;
  private tower = props.find((o) => o.kind === "tower")!;
  unread = 0;
  requestPending = false;
  pendingSight = false;
  private elapsed = 0;
  private sunsetSince = -Infinity;
  private retrieving?: { chair: Prop; until: Point };
  actor = { x: 26, y: 33 };
  // 面板避开人物，不改变相机位置或画布大小。
  characterX = 0;
  origin = { x: 0, y: 0 };
  focus?: Point;
  pick?: (p: Point) => void;
  ready = false;
  public survey: Point | null = null;
  public canPan = true;
  public onSurvey?: () => void;
  // 室内巡视仍保留对应的室外落点，退出建筑时不跟着住客走。
  surveyRoom: SurveyRoom | null = null;
  get interior(): SurveyRoom | null {
    return this.survey ? this.surveyRoom : this.state?.room ? "home" : null;
  }
  private get inside() {
    return !!this.interior;
  }
  inspectRoom(room: SurveyRoom) {
    this.lookAt(stops[room], room);
  }
  public lookAt(point: Point | null, room: SurveyRoom | null = null) {
    const changed = !!point !== !!this.survey || this.surveyRoom !== room;
    const wasInside = this.inside;
    this.surveyRoom = room;
    this.survey = point && {
      x: Math.max(0, Math.min(W - 1, point.x)),
      y: Math.max(0, Math.min(H - 1, point.y)),
    };
    if (!changed) return;
    if (this.ready) {
      this.detail.canvas.style.display = "none";
      this.door.hidden = true;
      if (wasInside !== this.inside) this.resize();
    }
    this.onSurvey?.();
  }
  public panBy(dx: number, dy: number) {
    const from = this.survey ?? (this.state?.room ? stops.home : this.actor);
    this.lookAt({ x: from.x + dx, y: from.y + dy });
  }
  private get outdoorZoom() {
    return innerWidth >= 1280 ? 3 : 2;
  }
  get zoom() {
    if (this.inside)
      return Math.max(
        1,
        Math.min(
          4,
          Math.floor((innerHeight - 140) / 200),
          Math.floor((innerWidth - 8) / 224),
        ),
      );
    return this.outdoorZoom;
  }
  private bindPointer(canvas: HTMLCanvasElement) {
    // 同一手势只允许一种用途。按下时就锁定权限，拖远后再回到原点也不是点击。
    let press:
      | { id: number; x: number; y: number; pan: boolean; dragged: boolean }
      | undefined;
    const down = (e: PointerEvent) => {
      if (press || !e.isPrimary || e.button !== 0) {
        press = undefined;
        return;
      }
      canvas.setPointerCapture(e.pointerId);
      press = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        pan: this.canPan,
        dragged: false,
      };
    };
    const move = (e: PointerEvent) => {
      if (!press || press.id !== e.pointerId) return;
      const dx = press.x - e.clientX,
        dy = press.y - e.clientY;
      if (!press.dragged && Math.hypot(dx, dy) < 6) return;
      press.dragged = true;
      press.x = e.clientX;
      press.y = e.clientY;
      if (!press.pan || !this.canPan || (!dx && !dy)) return;
      const tile = 16 * this.outdoorZoom;
      // 跟随时港口有额外构图偏移；从当前画面中心开始拖，避免首帧跳动。
      if (!this.survey && !this.inside) {
        this.lookAt({
          x:
            (this.origin.x + Math.floor(this.scale.width / 2) - 8) / 16 +
            dx / tile,
          y:
            (this.origin.y + Math.floor(this.scale.height / 2) - 8) / 16 +
            dy / tile,
        });
      } else this.panBy(dx / tile, dy / tile);
    };
    const up = (e: PointerEvent) => {
      if (!press || press.id !== e.pointerId) return;
      move(e);
      const tap = !press.dragged && press.pan === this.canPan;
      press = undefined;
      if (!tap) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / this.zoom + this.origin.x;
      const y = (e.clientY - rect.top) / this.zoom + this.origin.y;
      if (this.canPan) {
        if (this.inside) return;
        // 用建筑贴图的像素边界判断，不让灯塔顶和屋檐变成死角。
        const hit = (p: Point, width: number, height: number) =>
          Math.abs(x - center(p.x)) < width / 2 &&
          y >= center(p.y) + 7 - height &&
          y < center(p.y) + 7;
        if (hit(this.house, 80, 68)) this.inspectRoom("home");
        else if (hit(this.tower, 48, 90)) this.inspectRoom("tower");
      } else if (!this.survey)
        this.pick?.({ x: Math.floor(x / 16), y: Math.floor(y / 16) });
    };
    const cancel = (e: PointerEvent) => {
      if (press?.id === e.pointerId) press = undefined;
    };
    const listeners = {
      pointerdown: down,
      pointermove: move,
      pointerup: up,
      pointercancel: cancel,
      lostpointercapture: cancel,
    };
    canvas.style.touchAction = "none";
    for (const [name, handler] of Object.entries(listeners))
      canvas.addEventListener(name, handler as EventListener);
    return () => {
      for (const [name, handler] of Object.entries(listeners))
        canvas.removeEventListener(name, handler as EventListener);
    };
  }
  private onResize = () => this.resize();
  resize() {
    const z = this.zoom;
    // 让 Phaser 用同一个整数倍率计算画面和指针；多出的边缘由地图容器裁掉。
    const width = Math.ceil(innerWidth / z),
      height = Math.ceil(innerHeight / z);
    if (
      this.ready &&
      this.scale.zoom === z &&
      this.scale.width === width &&
      this.scale.height === height
    )
      return;
    if (this.scale.zoom !== z) this.scale.setZoom(z);
    this.scale.resize(width, height);
    // 1 倍时 Phaser 默认保留旧的 CSS 宽高，需要显式同步。
    if (z === 1) this.scale.setZoom(1);
    this.layer.setSize(this.scale.width, this.scale.height);
    this.picture.setSizeToFrame();
    const face = this.detail.canvas;
    face.style.width = `${portrait.width * z}px`;
    face.style.height = `${portrait.height * z}px`;
    face.style.display = "none";
  }
  create() {
    this.field = ground();
    this.layer = this.textures.createCanvas(
      "view",
      this.scale.width,
      this.scale.height,
    )!;
    this.picture = this.add.image(0, 0, "view").setOrigin(0);
    // 不经过 Phaser 的低分辨率纹理缩回去；只覆盖脸部的实色矩形。
    const face = document.createElement("canvas");
    face.width = portrait.width * portrait.scale;
    face.height = portrait.height * portrait.scale;
    face.style.cssText =
      "position:fixed;pointer-events:none;image-rendering:pixelated";
    face.setAttribute("aria-hidden", "true");
    this.game.canvas.after(face);
    this.detail = face.getContext("2d")!;
    this.resize();
    window.addEventListener("resize", this.onResize);
    const unbindPointer = this.bindPointer(this.game.canvas);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener("resize", this.onResize);
      unbindPointer();
      face.remove();
      this.ready = false;
    });
    this.ready = true;
  }
  private enqueue(e: Entry) {
    if (e.path?.length) this.route.push(...e.path);
    if (e.encounter) {
      // 原地动作也排队；同一格连续出现的动画不共用键。
      const marker = e.path?.[e.encounterStep ?? e.path.length - 1] ?? {
        ...e.at,
      };
      if (!e.path?.length) this.route.push(marker);
      this.stops.set(marker, e.encounter);
    }
  }
  receive(s: Frame) {
    const previous = this.state;
    const roomChanged =
      previous &&
      (!!previous.room !== !!s.room ||
        s.log.some(
          (e) =>
            e.revision > previous.revision &&
            ["enter", "exit"].includes(e.action),
        ));
    if (
      !atCloset(s.room) ||
      roomChanged ||
      (previous &&
        (previous.worldId !== s.worldId || s.revision < previous.revision))
    ) {
      this.leaveCurtain();
      this.fitting = false;
    }
    if (
      s.room ||
      !this.state ||
      this.state.worldId !== s.worldId ||
      s.revision < this.state.revision
    ) {
      this.sunsetSince = -Infinity;
      this.retrieving = undefined;
    } else if (
      s.log.some(
        (e) => e.revision > this.state!.revision && e.action === "sunset",
      )
    ) {
      this.sunsetSince = this.elapsed;
    }
    if (roomChanged) {
      // exit.path 仍是室内坐标；出门后只回放户外路段，含中途停步的见闻。
      const exit =
        !s.room &&
        s.log.findLast(
          (e) => e.revision > previous.revision && e.action === "exit",
        );
      this.route = [];
      this.actor = { ...(exit ? exit.at : (s.room ?? s.player)) };
      this.stops.clear();
      this.encounter = undefined;
      this.retrieving = undefined;
      if (exit) {
        for (const e of s.log) if (e.revision > exit.revision) this.enqueue(e);
      }
      this.focus = undefined;
      this.state = s;
      if (this.ready) this.resize();
      return;
    }
    if (
      !this.state ||
      this.state.worldId !== s.worldId ||
      s.revision - this.state.revision > 15 ||
      s.revision < this.state.revision
    ) {
      this.actor = { ...(s.room ?? s.player) };
      this.route = [];
      this.stops.clear();
      this.retrieving = undefined;
      const at = this.pendingSight
        ? s.log.findLast((e) => e.encounter && !e.unseen)?.encounter
        : undefined;
      this.encounter = at ? { at, since: this.elapsed } : undefined;
    } else {
      const last = this.state.revision;
      for (const e of s.log) {
        if (e.revision <= last) continue;
        this.enqueue(e);
        // 收回已经入账，但走到邻格前，椅子还应留在画面里。
        const until = this.route.at(-1);
        if (e.action === "remove_object" && until) {
          const chair = this.state.placed.find(
            (p) => p.kind === "chair" && !s.placed.some((o) => o.id === p.id),
          );
          if (chair) this.retrieving = { chair, until };
        }
      }
    }
    this.state = s;
    if (this.ready && this.inside) this.resize();
  }
  update(_time: number, delta: number) {
    if (!this.ready || !this.state) return;
    const s = this.state;
    if (!s.paused) this.elapsed += Math.min(delta, 100);
    const t = this.elapsed;
    // 若本地工具比画面更快地给出续走决定，仍在见闻位置短暂停一下。
    const age = this.encounter ? this.elapsed - this.encounter.since : 0;
    if (this.encounter && (age >= 9600 || (this.route.length && age >= 1600)))
      this.encounter = undefined;
    const walking = this.route.length > 0 && !this.encounter && !s.paused,
      next = walking ? this.route[0] : undefined,
      a = this.actor;
    if (next) {
      const dx = next.x - a.x,
        dy = next.y - a.y,
        d = Math.hypot(dx, dy),
        step =
          Math.min(delta, 100) * Math.max(0.007, this.route.length * 0.0006);
      if (d <= step) {
        this.actor = { ...next };
        this.route.shift();
        if (next === this.retrieving?.until) this.retrieving = undefined;
        const at = this.stops.get(next);
        if (at) {
          this.encounter = { at, since: this.elapsed };
          this.stops.delete(next);
        }
      } else {
        a.x += (dx * step) / d;
        a.y += (dy * step) / d;
      }
    }
    this.updateCurtain(s.paused ? 0 : Math.min(delta, 100));
    // 只切换绘制空间，室内行走、换衣和快照仍按真实位置推进。
    const interior = this.interior,
      inside = !!interior,
      sameSpace = interior === (s.room ? "home" : null),
      closed = sameSpace && inside && this.curtain === 1;
    const c = this.layer.context,
      w = c.canvas.width,
      h = c.canvas.height;
    let left: number, top: number;
    if (inside) {
      left = Math.round(104 - w / 2);
      top = Math.round(65 - h * 0.47);
    } else if (this.survey) {
      left = center(this.survey.x) - Math.floor(w / 2);
      top = center(this.survey.y) - Math.floor(h / 2);
    } else {
      const frame = harborFraming(
        w,
        h,
        this.zoom,
        center(pierSeat.x) - center(a.x),
        center(pierSeat.y) - center(a.y),
      );
      left = center(a.x) - frame.x;
      top = center(a.y) - frame.y;
    }
    this.origin = { x: left, y: top };
    if (inside) {
      c.fillStyle = "#30283a";
      c.fillRect(0, 0, w, h);
      if (interior === "tower")
        drawTowerRoom(
          c,
          -left,
          -top,
          t,
          s.weather,
          s.phase,
          this.requestPending,
        );
      else drawCabin(c, -left, -top, t, s.weather, s.phase, false);
    } else {
      c.fillStyle = "#63b1b9";
      c.fillRect(0, 0, w, h);
      c.drawImage(this.field, -left, -top);
    }
    const X = (p: Point) => center(p.x) - left,
      Y = (p: Point) => center(p.y) - top;
    const visible = (p: Point) =>
      X(p) > -50 && X(p) < w + 50 && Y(p) > -12 && Y(p) < h + 100;
    const label = `${this.doorName}的小屋`;
    if (this.door.textContent !== label) this.door.textContent = label;
    this.door.hidden =
      !sameSpace || closed || (!inside && !visible(this.house));
    if (!this.door.hidden) {
      this.door.style.left = `${(100 * (inside ? 104 - left : X(this.house))) / w}%`;
      this.door.style.top = `${(100 * (inside ? -31 - top : Y(this.house) - 46)) / h}%`;
    }
    if (!inside)
      for (const plot of s.garden)
        if (visible(plot)) drawPlot(c, plot, X(plot), Y(plot));
    const tick = Math.floor(t / 320);
    const light = seaLight(s, t, t - this.sunsetSince);
    if (!inside)
      for (let j = Math.floor(top / 16); j <= (top + h) / 16; j++)
        for (let i = Math.floor(left / 16); i <= (left + w) / 16; i++)
          if ((rows[j]?.[i] ?? "~") === "~")
            drawWater(c, light, i, j, i * 16 - left, j * 16 - top, t);
    const inHarbor =
      !inside &&
      X(pierSeat) > -40 &&
      X(pierSeat) < w + 100 &&
      Y(pierSeat) > -36 &&
      Y(pierSeat) < h + 76;
    if (inHarbor) drawHarbor(c, X(pierSeat), Y(pierSeat), t);
    c.fillStyle = "#fff6caad";
    if (sameSpace)
      for (const p of this.route) c.fillRect(X(p) - 1, Y(p) - 1, 3, 3);
    const objects = inside
      ? interior === "home"
        ? [wardrobe]
        : []
      : [...props, ...s.placed, ...s.resources].filter(visible);
    if (
      sameSpace &&
      !inside &&
      this.retrieving &&
      visible(this.retrieving.chair)
    )
      objects.push(this.retrieving.chair);
    // 路线始终停在安全邻格。只把显示用的角色放到椅子上，按椅子深度遮挡。
    const seated = sameSpace && !inside && !this.route.length && s.seat;
    const player = { ...(seated || this.actor), id: "player", kind: "player" };
    const showPlayer = sameSpace && !closed && visible(player);
    this.characterX = sameSpace ? X(player) * this.zoom : 0;
    if (showPlayer) objects.push(player);
    objects.sort((u, v) => u.y - v.y);
    const step = walking ? 1 + (Math.floor(t / 125) % 2) : 0;
    const pose = seated
      ? t % 4200 < 135
        ? 6
        : 0
      : next && next.y < a.y
        ? step + 3
        : !walking && t % 4200 < 135
          ? 6
          : step;
    const dangling = seated && seated.id === pierSeat.id;
    const lift = dangling ? pierLift : seated ? seatLift : 0;
    const fx = X(player) + portrait.x,
      fy = Y(player) - lift + faceTop(this.skin, pose);
    // 同一个绘制流程：局部画布从玩家之后开始，只重放可能遮住脸的物件，
    // 随后照常画选框、昼夜、灯光和雨，局部坐标由画布变换负责。
    const composite = (c: CanvasRenderingContext2D, start: number) => {
      for (let i = start; i < objects.length; i++) {
        const p = objects[i],
          x = X(p),
          y = Y(p),
          isPlayer = p === player;
        if (start && (Math.abs(x - fx) > 50 || y - fy > 100)) continue;
        if (isPlayer && !seated) {
          c.fillStyle = "#3e4d4340";
          c.fillRect(x - 7, y + 4, 15, 4);
        }
        if (
          sameSpace &&
          this.encounter?.at.kind === "rare_shell" &&
          p.kind === "shell" &&
          key(p) === key(this.encounter.at)
        )
          continue;
        if (p === wardrobe) drawWardrobe(c, x, y);
        else if (p.kind === "mailbox") drawMailbox(c, x, y, this.unread, t);
        else if (isPlayer && dangling)
          drawPierSeated(c, this.skin, x, y, pose, t);
        else if (isPlayer && seated) drawSeated(c, this.skin, x, y, pose, t);
        else if (isPlayer) drawAvatar(c, this.skin, x, y, pose);
        else {
          sprite(c, p.kind, x, y);
          if (p.kind === "tower")
            drawRequestWindow(c, x, y, t, this.requestPending);
        }
        if (isPlayer && s.umbrella) drawUmbrella(c, x, y - lift, t);
        if (isPlayer && s.wet !== "干爽") {
          c.fillStyle = "#91e7fa";
          c.fillRect(x + 11, y - lift - 6 + (Math.floor(t / 90) % 10), 1, 3);
        }
        if (s.resources.includes(p) && (tick + p.y) % 9 < 2) {
          c.fillStyle = "#fffbd3";
          c.fillRect(x + 4, y - 11, 1, 5);
          c.fillRect(x + 2, y - 9, 5, 1);
        }
      }
      if (sameSpace && this.focus) {
        const x = X(this.focus),
          y = Y(this.focus);
        c.strokeStyle = "#fff5bd";
        c.lineWidth = 1;
        c.strokeRect(x - 7.5, y - 7.5, 15, 15);
      }
      if (inside) {
        if (sameSpace && this.curtain)
          drawCurtain(c, X(closet), Y(closet), this.curtain);
        return;
      }
      const night = s.phase === "夜晚",
        dusk = s.phase === "黄昏";
      c.fillStyle = light.tint;
      c.fillRect(0, 0, w, h);
      if (s.weather !== "晴天") {
        c.fillStyle = "#47618338";
        c.fillRect(0, 0, w, h);
      }
      if (inHarbor && (night || dusk))
        drawHarborLights(c, X(pierSeat), Y(pierSeat), t);
      if (night || dusk)
        for (const p of objects) {
          const x = X(p),
            y = Y(p);
          if (p.kind === "house" || p.kind === "lamp" || p.kind === "tower") {
            const cy =
              y - (p.kind === "tower" ? 63 : p.kind === "house" ? 14 : 5);
            const light = c.createRadialGradient(x, cy, 0, x, cy, 42);
            light.addColorStop(0, "#ffcf6f8c");
            light.addColorStop(1, "#ffcc6600");
            c.fillStyle = light;
            c.fillRect(x - 42, cy - 42, 84, 84);
            if (p.kind === "tower") {
              c.save();
              c.translate(x, cy);
              c.rotate(beaconAngle(t));
              // 光束末端越过码头后消散，海面方向往返而非整圈旋转。
              const shaft = c.createLinearGradient(0, 0, 300, 0);
              shaft.addColorStop(0, "#fff4af64");
              shaft.addColorStop(0.76, "#ffe79042");
              shaft.addColorStop(1, "#ffe79000");
              c.fillStyle = shaft;
              c.beginPath();
              c.moveTo(0, 0);
              c.lineTo(300, 33);
              c.lineTo(300, -33);
              c.fill();
              c.restore();
            }
          }
        }
      if (s.weather === "小雨") {
        c.fillStyle = "#ebfaff88";
        for (let i = 0; i < 100; i++)
          c.fillRect(
            Math.floor((w + i * 73 - ((t / 30) % w)) % w),
            Math.floor((i * 53 + t / 8) % h),
            1,
            4,
          );
      }
      if (sameSpace && this.encounter) {
        const { at, since } = this.encounter;
        drawEncounter(c, at.kind, X(at), Y(at), this.elapsed - since);
      }
    };
    composite(c, 0);
    const detail = this.detail,
      style = detail.canvas.style;
    if (
      !showPlayer ||
      fx >= w ||
      fy >= h ||
      fx + portrait.width <= 0 ||
      fy + portrait.height <= 0 ||
      this.skin.kind !== "traveler" ||
      (pose >= 3 && pose <= 5)
    ) {
      style.display = "none";
    } else {
      style.display = "block";
      style.left = `${fx * this.zoom}px`;
      style.top = `${fy * this.zoom}px`;
      drawAvatarFace(detail, this.skin, pose);
      detail.save();
      detail.scale(portrait.scale, portrait.scale);
      detail.translate(-fx, -fy);
      composite(detail, objects.indexOf(player) + 1);
      detail.restore();
    }
    this.layer.refresh();
  }
}
export function icon(kind: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 24;
  canvas.height = 24;
  if (kind === "sunset") drawSunsetIcon(canvas.getContext("2d")!);
  else if (kind === "radish" || kind === "tomato")
    drawProduce(canvas.getContext("2d")!, kind, 12, 15);
  else sprite(canvas.getContext("2d")!, kind, 12, 15);
  return canvas.toDataURL();
}
