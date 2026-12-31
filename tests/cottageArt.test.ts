import { afterEach, expect, test, vi } from "vitest";
import * as art from "../src/client/cottageArt";
import * as towerArt from "../src/client/towerArt";
import { drawAvatar, drawAvatarFace } from "../src/client/avatarArt";
import { Island, type Frame } from "../src/client/scene";
import { builtins } from "../src/core/avatars";
import { cabinet, closet } from "../src/core/cottage";
import { stops } from "../src/core/map";

const { drawCabin, drawCurtain, drawUmbrella, drawWardrobe } = art;

vi.mock("phaser", () => ({ default: { Scene: class {} } }));
vi.mock("../src/client/avatarArt", () => ({
  faceTop: () => -19,
  drawAvatar: vi.fn(),
  drawAvatarFace: vi.fn(),
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

// 只落实像素覆盖，不需要 DOM 或 Canvas 依赖。保留透明叠色，避免把光晕误当作底色。
function raster(
  draw: (c: CanvasRenderingContext2D, x: number, y: number) => void,
  bounds: [number, number, number, number],
  left = 37,
  top = 63,
) {
  const [x0, y0, w, h] = bounds;
  const pixels = Array<string>(w * h).fill("");
  const context = {
    fillStyle: "initial",
    fillRect(x: number, y: number, width: number, height: number) {
      x -= left + x0;
      y -= top + y0;
      if (
        ![x, y, width, height].every(Number.isInteger) ||
        x < 0 ||
        y < 0 ||
        width <= 0 ||
        height <= 0 ||
        x + width > w ||
        y + height > h
      )
        throw Error(`无效像素矩形 ${x + x0},${y + y0} ${width}×${height}`);
      if (!/^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(this.fillStyle))
        throw Error(`未知颜色 ${this.fillStyle}`);
      for (let j = y; j < y + height; j++) {
        const index = j * w + x;
        if (this.fillStyle.length === 7)
          pixels.fill(this.fillStyle, index, index + width);
        else
          for (let i = index; i < index + width; i++)
            pixels[i] += this.fillStyle;
      }
    },
  };
  draw(context as unknown as CanvasRenderingContext2D, left, top);
  expect(context.fillStyle).toBe("initial");
  return (x = x0, y = y0, width = w, height = h) => {
    const region: string[] = [];
    for (let j = y; j < y + height; j++) {
      const start = (j - y0) * w + x - x0;
      region.push(...pixels.slice(start, start + width));
    }
    return region;
  };
}
const cabin = (ms: number, weather = "晴天", phase = "白天", left?: number) =>
  raster(
    (c, x, y) => drawCabin(c, x, y, ms, weather, phase),
    [-8, -32, 224, 200],
    left,
  );
const umbrella = (ms: number, left?: number) =>
  raster((c, x, y) => drawUmbrella(c, x, y, ms), [-24, -48, 52, 56], left);

test("房间在约定边界内完整覆盖地板，重复绘制只平移锚点", () => {
  const room = cabin(615.5, "小雨");
  expect(room(16, 16, 176, 128).every(Boolean)).toBe(true);
  expect(room()).toEqual(cabin(615.5, "小雨", "白天", -43)());
  for (const [x, y] of [
    [9, 2],
    [7, 2],
    [6, 1],
    [3, 3],
    [6, 8],
  ]) {
    const feet = room(x * 16 + 8, y * 16 + 14, 1, 1)[0];
    expect(feet).not.toMatch(/^#(342e40|533443|704137)/);
  }
  expect(room(96, 145, 16, 15)).toContain("#14848c");
  expect(room(cabinet.x * 16, cabinet.y * 16, 16, 16)).toContain("#db4940");
  expect(room(80, 64, 32, 16)).toContain("#fffbee");
  expect(room(16, 16, 48, 32)).toContain("#fa7450");
});

test("窗内四时段、晴云雨可辨；只有雨天窗上有移动雨线，炉中火苗单独跳动", () => {
  const window = (ms: number, weather: string, phase = "白天") =>
    cabin(ms, weather, phase)(90, -19, 28, 26).join();
  const skies = ["清晨", "白天", "黄昏", "夜晚"].flatMap((phase) =>
    ["晴天", "多云", "小雨"].map((weather) => window(0, weather, phase)),
  );
  expect(new Set(skies).size).toBe(12);
  expect(window(0, "晴天")).toBe(window(350, "晴天"));
  expect(window(0, "小雨")).not.toBe(window(350, "小雨"));
  const a = cabin(0),
    b = cabin(350);
  expect(a(151, 8, 18, 16)).toContainEqual(expect.stringContaining("#ffe675"));
  expect(a(151, 8, 18, 16)).not.toEqual(b(151, 8, 18, 16));
  expect(a(16, 52, 176, 92)).toEqual(b(16, 52, 176, 92));
});

test("伞面高于头顶，握柄绕开脸，雨滴沿伞沿落下，局部重播一致", () => {
  const a = umbrella(0),
    b = umbrella(320);
  expect(a()).toEqual(umbrella(0, -33)());
  expect(a(-12, -36, 24, 7).every(Boolean)).toBe(true);
  expect(a(10, -21, 2, 17).every(Boolean)).toBe(true);
  for (const frame of [a, b, umbrella(760)]) {
    expect(frame(-8, -20, 16, 16).some(Boolean)).toBe(false);
    expect(frame(-13, -43, 26, 21)).toEqual(a(-13, -43, 26, 21));
  }
  expect(a(-17, -27, 3, 4)).toContain("#fffbee");
  expect(b(-17, -17, 3, 4)).toContain("#fffbee");
  expect(b(-17, -27, 3, 4)).not.toContain("#fffbee");
});

test("衣柜锚在左下角，帘布左右合拢，闭合后实色覆盖完整的 26×36 形象", () => {
  const wood = raster(drawWardrobe, [-11, -34, 22, 42]);
  expect(wood(-9, -24, 18, 28).every(Boolean)).toBe(true);
  expect(wood(-4, -14, 8, 4)).toContain("#fff1bd");
  expect(cabin(0)(cabinet.x * 16, cabinet.y * 16 - 16, 16, 28)).toEqual(
    wood(-8, -24, 16, 28),
  );
  const curtain = (amount: number, left?: number) =>
    raster((c, x, y) => drawCurtain(c, x, y, amount), [-18, -36, 36, 46], left);
  expect(curtain(0)().some(Boolean)).toBe(false);
  const half = curtain(0.5);
  expect(half(-8, -20, 16, 12).some(Boolean)).toBe(false);
  for (const x of [-13, 8])
    expect(half(x, -29, 5, 36).every(Boolean)).toBe(true);
  const full = curtain(1);
  expect(full(-13, -29, 26, 36).every((p) => p.length === 7)).toBe(true);
  expect(full()).toEqual(curtain(1, -60)());
});

// 只替代 Phaser、DOM 和人物笔刷，走真实的收帧、移动和两层画布合成流程。
function roomScene() {
  const door = { hidden: false, style: {} };
  vi.stubGlobal("document", { getElementById: () => door });
  vi.stubGlobal("innerWidth", 224);
  vi.stubGlobal("innerHeight", 340);
  const scene = new Island();
  const context = {
    canvas: { width: 224, height: 340 },
    fillRect() {},
    save() {},
    restore() {},
    drawImage: vi.fn(),
    strokeRect: vi.fn(),
  };
  const scale = {
    width: 224,
    height: 340,
    zoom: 1,
    setZoom(zoom: number) {
      this.zoom = zoom;
    },
    resize(width: number, height: number) {
      Object.assign(this, { width, height });
    },
  };
  const detail = {
    ...context,
    canvas: { style: { display: "" } },
    scale() {},
    translate() {},
  };
  Object.assign(scene, {
    ready: true,
    detail,
    scale,
    picture: { setSizeToFrame() {} },
    layer: {
      context,
      refresh() {},
      setSize(width: number, height: number) {
        Object.assign(context.canvas, { width, height });
      },
    },
  });
  const frame = {
    revision: 1,
    garden: [],
    placed: [],
    room: { x: closet.x, y: closet.y },
    log: [],
    weather: "晴天",
    phase: "白天",
    wet: "干爽",
    resources: [],
  } as unknown as Frame;
  scene.receive(frame);
  const tick = (count = 1) => {
    for (let i = 0; i < count; i++) scene.update(0, 80);
  };
  return { scene, frame, door, context, detail, tick };
}

test("室内巡视从家门出发，镜头保留小数，换装继续且室内图层不进入海面", () => {
  const { scene, context, door, detail, tick } = roomScene();
  const curtain = vi.spyOn(art, "drawCurtain");
  scene.onSurvey = vi.fn();
  tick();
  vi.clearAllMocks();
  scene.panBy(1.25, -2);
  expect(scene.survey).toEqual({ x: stops.home.x + 1.25, y: stops.home.y - 2 });
  scene.lookAt({ x: -1, y: 99 });
  expect(scene.survey).toEqual({ x: 0, y: 63 });
  scene.lookAt({ x: 1.25, y: 2.125 });
  scene.focus = closet;
  scene.actor = { x: closet.x + 1, y: closet.y };
  scene.route = [{ ...closet }];
  scene.changeClothes(builtins[1]);
  tick(6);
  expect(scene.origin).toEqual({ x: 28 - 56, y: 42 - 85 });
  expect(scene.scale.zoom).toBe(2);
  expect(scene.route).toHaveLength(0);
  expect(scene.skin).toBe(builtins[1]);
  expect(context.drawImage).toHaveBeenCalled();
  expect(context.strokeRect).not.toHaveBeenCalled();
  expect(door.hidden).toBe(true);
  expect(curtain).not.toHaveBeenCalled();
  expect(drawAvatar).not.toHaveBeenCalled();
  expect(drawAvatarFace).not.toHaveBeenCalled();
  expect(detail.canvas.style.display).toBe("none");
  scene.lookAt(null);
  scene.lookAt(null);
  scene.focus = undefined;
  tick(12);
  expect(scene.scale.zoom).toBe(1);
  expect(scene.onSurvey).toHaveBeenCalledTimes(2);
  expect(door.hidden).toBe(false);
  expect(detail.canvas.style.display).toBe("block");
});

test("巡视中出门不重置镜头，人物离屏隐藏脸部，奇数窗口像素对齐", () => {
  const { scene, frame, detail, tick } = roomScene();
  vi.stubGlobal("innerWidth", 225);
  vi.stubGlobal("innerHeight", 341);
  const player = { x: 26, y: 33 };
  scene.lookAt(player);
  scene.receive({ ...frame, revision: 2, room: null, player });
  tick();
  expect(scene.survey).toEqual(player);
  expect(scene.origin).toEqual({ x: 424 - 56, y: 536 - 85 });
  expect(detail.canvas.style.display).toBe("block");
  scene.panBy(100, -100);
  tick();
  expect(scene.survey).toEqual({ x: 79, y: 0 });
  expect(detail.canvas.style.display).toBe("none");
  scene.lookAt(null);
  tick();
  expect(detail.canvas.style.display).toBe("block");
});

test("灯塔值守室独立绘制：窗外天气、昼夜和请求灯互相独立", () => {
  const draw = (weather: string, phase: string, pending = false, left = 0) =>
    raster(
      (c, x, y) =>
        towerArt.drawTowerRoom(c, x, y, 620, weather, phase, pending),
      [-8, -32, 224, 200],
      left,
    );
  const day = draw("晴天", "白天");
  expect(day()).toEqual(draw("晴天", "白天", false, -53)());
  expect(new Set(day()).size).toBeGreaterThan(20);
  expect(day(60, -20, 84, 36)).not.toEqual(
    draw("小雨", "白天")(60, -20, 84, 36),
  );
  expect(day(60, -20, 84, 36)).not.toEqual(
    draw("晴天", "夜晚")(60, -20, 84, 36),
  );
  const pending = draw("晴天", "白天", true);
  expect(day(148, 0, 7, 7)).not.toEqual(pending(148, 0, 7, 7));
  expect(day(0, 30, 208, 120)).toEqual(pending(0, 30, 208, 120));
});

test("魂体巡视同室保留换装遮挡，进入灯塔不带人或家具，住客离开后只看到空屋", () => {
  const { scene, frame, door, detail, tick } = roomScene();
  const tower = vi.spyOn(towerArt, "drawTowerRoom"),
    wood = vi.spyOn(art, "drawWardrobe"),
    curtain = vi.spyOn(art, "drawCurtain");
  const initial = structuredClone(frame);
  scene.inspectRoom("home");
  tick();
  expect(drawAvatarFace).toHaveBeenCalled();
  scene.fitting = true;
  tick();
  expect(curtain).toHaveBeenCalled();
  expect(detail.canvas.style.display).toBe("none");
  scene.inspectRoom("tower");
  vi.clearAllMocks();
  tick();
  expect(tower).toHaveBeenCalled();
  expect(wood).not.toHaveBeenCalled();
  expect(curtain).not.toHaveBeenCalled();
  expect(drawAvatar).not.toHaveBeenCalled();
  expect(door.hidden).toBe(true);
  expect(frame).toEqual(initial);
  const outside = { ...frame, revision: 2, room: null, player: stops.beach };
  scene.receive(outside);
  tick();
  expect(scene.interior).toBe("tower");
  expect(scene.actor).toEqual(stops.beach);
  scene.inspectRoom("home");
  tick();
  expect(wood).toHaveBeenCalled();
  expect(drawAvatarFace).not.toHaveBeenCalled();
  expect(drawAvatar).not.toHaveBeenCalled();
  expect(scene.state).toBe(outside);
  scene.lookAt(stops.home);
  tick();
  expect(scene.interior).toBeNull();
  expect(scene.survey).toEqual(stops.home);
  scene.lookAt(null);
  tick();
  expect(scene.survey).toBeNull();
  expect(drawAvatar).toHaveBeenCalled();
});

test("点击建筑进室内，拖拽经过建筑不进门，所有动作只动镜头", () => {
  const { scene, frame, tick } = roomScene();
  const outside = { ...frame, revision: 2, room: null, player: stops.home };
  scene.receive(outside);
  scene.pick = vi.fn();
  const canvas = Object.assign(new EventTarget(), {
    style: {},
    setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0 }),
  });
  const unbind = scene["bindPointer"](canvas as unknown as HTMLCanvasElement);
  for (const room of ["home", "tower"] as const) {
    scene.lookAt(stops[room]);
    tick();
    const send = (name: string, dx = 0) =>
      canvas.dispatchEvent(
        Object.assign(new Event(name), {
          pointerId: 1,
          isPrimary: true,
          button: 0,
          clientX: (stops[room].x * 16 + 8 - scene.origin.x) * scene.zoom + dx,
          clientY:
            ((room === "home" ? 30 : 21) * 16 - scene.origin.y) * scene.zoom,
        }),
      );
    send("pointerdown");
    send("pointermove", 20);
    send("pointerup");
    expect(scene.interior).toBeNull();
    send("pointerdown");
    send("pointerup");
    tick();
    expect(scene.interior).toBe(room);
    expect(scene.survey).toEqual(stops[room]);
    expect(scene.pick).not.toHaveBeenCalled();
    expect(scene.state).toBe(outside);
    expect(scene.actor).toEqual(stops.home);
  }
  unbind();
});

test("旁观点击、拖后回原点和取消手势均不代操，代控时仅轻点可选格", () => {
  const { scene, tick } = roomScene();
  tick();
  const canvas = Object.assign(new EventTarget(), {
    style: {},
    setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0 }),
  });
  const unbind = scene["bindPointer"](canvas as unknown as HTMLCanvasElement);
  const send = (name: string, x: number) =>
    canvas.dispatchEvent(
      Object.assign(new Event(name), {
        pointerId: 1,
        isPrimary: true,
        button: 0,
        clientX: x,
        clientY: 80,
      }),
    );
  scene.pick = vi.fn();
  send("pointerdown", 80);
  send("pointerup", 81);
  expect(scene.survey).toBeNull();
  send("pointerdown", 80);
  send("pointermove", 48);
  send("pointerup", 48);
  expect(scene.survey).toEqual({ x: stops.home.x + 1, y: stops.home.y });
  scene.lookAt(null);
  scene.canPan = false;
  send("pointerdown", 80);
  send("pointermove", 30);
  send("pointerup", 80);
  send("pointerdown", 80);
  send("pointercancel", 80);
  send("pointerup", 80);
  expect(scene.pick).not.toHaveBeenCalled();
  send("pointerdown", 80);
  send("pointerup", 80);
  expect(scene.pick).toHaveBeenCalledTimes(1);
  unbind();
});

test("柜后遮挡两层，同排人物在柜前；走完再合帘，闭合才换衣且不画人物和脸", () => {
  const { scene, frame, door, context, detail, tick } = roomScene();
  const wood = vi.spyOn(art, "drawWardrobe");
  const curtain = vi.spyOn(art, "drawCurtain");
  scene.actor = { x: cabinet.x, y: cabinet.y - 1 };
  scene.route = [{ x: closet.x, y: closet.y - 1 }, { ...closet }];
  scene.changeClothes(builtins[1]);
  tick();
  expect(wood.mock.calls.map(([c]) => c)).toEqual([context, detail]);
  tick(2);
  expect(curtain).not.toHaveBeenCalled();
  expect(scene.skin).toBe(builtins[0]);
  wood.mockClear();
  tick(3);
  expect(scene.route).toHaveLength(0);
  expect(wood.mock.calls.every(([c]) => Object.is(c, context))).toBe(true);
  expect(curtain.mock.calls.slice(-2).map(([c]) => c)).toEqual([
    context,
    detail,
  ]);
  expect(scene.skin).toBe(builtins[0]);
  vi.clearAllMocks();
  tick();
  expect(scene.skin).toBe(builtins[1]);
  expect(curtain.mock.calls.at(-1)?.[3]).toBe(1);
  expect(door.hidden).toBe(true);
  expect(detail.canvas.style.display).toBe("none");
  tick(3);
  expect(drawAvatar).not.toHaveBeenCalled();
  expect(drawAvatarFace).not.toHaveBeenCalled();
  tick(9);
  expect(door.hidden).toBe(false);
  expect(detail.canvas.style.display).toBe("block");
  expect(drawAvatarFace).toHaveBeenLastCalledWith(
    detail,
    builtins[1],
    expect.any(Number),
  );
  expect(scene.state).toBe(frame);
});

test("尚在走向衣柜时改道，保留新衣且途经或返回都不补播", () => {
  const { scene, frame, tick } = roomScene();
  const curtain = vi.spyOn(art, "drawCurtain");
  const away = { x: closet.x, y: closet.y - 1 };
  scene.actor = { ...away };
  scene.route = [{ ...closet }];
  scene.changeClothes(builtins[1]);
  tick();
  expect(scene.skin).toBe(builtins[0]);
  scene.receive({ ...frame, revision: 2, room: away });
  scene.route.push(away);
  tick(4);
  expect(scene.skin).toBe(builtins[1]);
  scene.receive({ ...frame, revision: 3 });
  scene.route.push({ ...closet });
  tick(16);
  expect(curtain).not.toHaveBeenCalled();
});

test("试穿强制闭帘，离开立即收帘，途中变更不会在返回时回滚", () => {
  const { scene, frame, detail, tick } = roomScene();
  const curtain = vi.spyOn(art, "drawCurtain");
  scene.fitting = true;
  tick(16);
  expect(drawAvatar).not.toHaveBeenCalled();
  expect(detail.canvas.style.display).toBe("none");
  scene.changeClothes(builtins[1]);
  tick();
  expect(scene.skin).toBe(builtins[1]);
  scene.fitting = false;
  tick(12);
  expect(detail.canvas.style.display).toBe("block");
  scene.changeClothes(builtins[2]);
  tick();
  scene.receive({ ...frame, revision: 2, room: { x: 10, y: 8 } });
  expect(scene.skin).toBe(builtins[2]);
  curtain.mockClear();
  tick();
  scene.receive({ ...frame, revision: 3 });
  tick();
  expect(curtain).not.toHaveBeenCalled();
  scene.changeClothes(builtins[1]);
  tick();
  scene.skin = builtins[3];
  tick(16);
  expect(scene.skin).toBe(builtins[3]);
  scene.changeClothes(builtins[0]);
  tick();
  scene.changeClothes(builtins[2]);
  tick(16);
  expect(scene.skin).toBe(builtins[2]);
});
