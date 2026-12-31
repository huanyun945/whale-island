import {
  defaultColors,
  maxCustom,
  maxOutfits,
  type Body,
  type Outfit,
  type Skin,
} from "../core/avatars";
import { drawPreview } from "./avatarArt";
import { importPng } from "./png";
import "./wardrobe.css";

type Wardrobe = {
  skins: Skin[];
  current: string;
  version: number;
  warning?: string;
  locked: boolean;
  body: Body;
  outfit: string;
  outfits: Outfit[];
};
type Section = "body" | "outfit";
const dyes = [
  ["hair", "头发"],
  ["eyes", "眼睛"],
  ["dress", "原裙"],
  ["accent", "发饰"],
] as const;
const fits = { classic: "标准", petite: "窄肩" };
const styles = { sailor: "水手裙", apron: "围裙", knit: "针织衫" };
const patterns = { plain: "素色", wave: "波浪", star: "星星", check: "格纹" };
const wholeImage =
  "这是整图造型，没有独立的服装分区。可以定型，但衣服不会覆盖原画。";
const blank = "0".repeat(64);

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = "",
  text = "",
) {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
function button(text: string, action: () => void, cls = "") {
  const node = el("button", cls, text);
  node.type = "button";
  node.onclick = action;
  return node;
}
function canvas(scale: number) {
  const node = el("canvas");
  node.width = 26 * scale;
  node.height = 36 * scale;
  node.setAttribute("aria-hidden", "true");
  return node;
}
function downloadTemplate() {
  const link = el("a");
  link.download = "avatar-26x36.png";
  link.href = canvas(1).toDataURL("image/png");
  link.click();
}
function swatch(title: string, value: string, change: (value: string) => void) {
  const field = el("input");
  field.type = "color";
  field.value = value;
  field.oninput = () => change(field.value);
  const label = el("label");
  label.append(field, el("span", "", title));
  return label;
}
function choices<T extends string>(
  title: string,
  options: Record<T, string>,
  apply: (id: T) => void,
) {
  const row = el("div", "wd-choices");
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", title);
  row.append(el("b", "", title));
  const entries = (Object.keys(options) as T[]).map((key) => {
    const item = button(options[key], () => apply(key));
    row.append(item);
    return { key, item };
  });
  function select(id?: T) {
    for (const { key, item } of entries)
      item.setAttribute("aria-pressed", String(key === id));
  }
  return { row, select };
}

function embroidery(design: Outfit, change: () => void) {
  const panel = el("details", "wd-stitch");
  const toggle = el("summary");
  const tally = el("small");
  toggle.append("局部像素画笔 · 8 × 8", tally);
  const work = el("div", "wd-work");
  const grid = el("div", "wd-grid");
  const tools = el("div", "wd-brushes");
  const inks = ["保留底纹", "主色", "辅色", "深蓝", "珊瑚"];
  let brush = 1;
  let pixels = design.pixels ?? blank;
  const brushes = inks.map((title, i) => {
    const tool = button(title, () => {
      brush = i;
      render();
    });
    tool.prepend(el("i"));
    tools.append(tool);
    return tool;
  });
  const clear = button(
    "清空画布",
    () => {
      if (!window.confirm("清空这 8 × 8 格的手绘图案吗？底纹会保留。")) return;
      setPixels(blank);
    },
    "wd-link",
  );
  tools.append(
    clear,
    el(
      "small",
      "",
      "点按或拖动画格。选「保留底纹」擦除一格。头发会遮住部分衣片。",
    ),
  );
  const cells = Array.from({ length: 64 }, (_, i) => {
    const cell = button("", () => draw(i));
    cell.dataset.index = String(i);
    grid.append(cell);
    return cell;
  });
  function setPixels(value: string) {
    if (pixels === value) return;
    pixels = value;
    design.pixels = pixels === blank ? undefined : pixels;
    change();
  }
  function draw(i: number) {
    setPixels(pixels.slice(0, i) + brush + pixels.slice(i + 1));
  }
  grid.onpointerdown = (event) => {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      !(event.target instanceof HTMLButtonElement)
    )
      return;
    grid.setPointerCapture(event.pointerId);
    draw(Number(event.target.dataset.index));
  };
  grid.onpointermove = (event) => {
    if (!grid.hasPointerCapture(event.pointerId)) return;
    const cell = document.elementFromPoint(event.clientX, event.clientY);
    if (cell instanceof HTMLButtonElement && cell.parentElement === grid)
      draw(Number(cell.dataset.index));
  };
  function render() {
    const colors = ["", design.primary, design.secondary, "#24345e", "#f38b7a"];
    const n = pixels.replaceAll("0", "").length;
    tally.textContent = `${n} / 64`;
    clear.disabled = !n;
    brushes.forEach((item, i) => {
      item.setAttribute("aria-pressed", String(i === brush));
      item.querySelector("i")!.style.background = colors[i];
    });
    cells.forEach((cell, i) => {
      const color = Number(pixels[i]);
      cell.style.background = colors[color];
      cell.setAttribute(
        "aria-label",
        `第 ${Math.floor(i / 8) + 1} 行第 ${(i % 8) + 1} 列，${inks[color]}`,
      );
    });
  }
  work.append(grid, tools);
  panel.append(toggle, work);
  return { panel, render };
}

export function openWardrobe(
  call: (method: string, args: object) => Promise<any>,
  observing: boolean,
  refresh: () => Promise<void>,
  atCloset = false,
  onClose?: () => void,
  goCloset?: () => void,
): void {
  if (document.querySelector("dialog.island-wardrobe[open]")) return;
  let data: Wardrobe;
  let currentSkin: Skin;
  let section: Section = atCloset ? "outfit" : "body";
  let fit: Body;
  let look: Skin;
  let dirty = false;
  let busy = false;
  let timer: number | undefined;
  let step = 0;
  let back = false;
  let travel = false;

  const box = el("dialog", "paper island-wardrobe");
  box.setAttribute("aria-label", "形象衣橱");
  const top = el("div", "wd-top");
  const heading = el("div", "wd-heading");
  const current = el("small");
  heading.append(el("strong", "", "形象衣橱"), current);
  const close = button(
    "×",
    () => {
      if (canLeave()) box.close();
    },
    "wd-close",
  );
  close.setAttribute("aria-label", "关闭衣橱");
  top.append(el("span", "wd-hanger"), heading, close);
  const tabs = el("div", "wd-tabs");
  const bodyTab = button("身体", () => switchTo("body"));
  const outfitTab = button("服装", () => switchTo("outfit"));
  const state = el("small", "wd-state");
  tabs.append(bodyTab, outfitTab, state);
  tabs.hidden = true;
  const warning = el("div", "wd-warning");
  const feedback = el("div", "wd-feedback");
  const status = el("span");
  status.setAttribute("role", "status");
  const retry = button("重新读取", () => load(), "wd-link");
  feedback.append(status, retry);
  const body = el("div", "wd-body");
  body.hidden = true;
  const fitting = el("div", "wd-fitting");
  const mirror = el("div", "wd-mirror");
  const chip = el("span", "wd-chip");
  const preview = canvas(6);
  const context = preview.getContext("2d")!;
  mirror.append(preview, chip);
  const caption = el("bdi", "wd-caption");
  const tools = el("div", "wd-tools");
  const zoom = button("放大", () => {
    const large = mirror.classList.toggle("wd-large");
    zoom.setAttribute("aria-pressed", String(large));
    zoom.textContent = large ? "缩小" : "放大";
  });
  const turn = button("背面", () => {
    back = !back;
    updateFacing();
    paint();
  });
  const walk = button("走路预览", () => {
    if (timer === undefined) {
      timer = window.setInterval(() => {
        step = (step + 1) % 4;
        paint();
      }, 150);
    } else {
      window.clearInterval(timer);
      timer = undefined;
      step = 0;
      paint();
    }
    walk.setAttribute("aria-pressed", String(timer !== undefined));
    walk.textContent = timer === undefined ? "走路预览" : "停下脚步";
  });
  walk.setAttribute("aria-pressed", "false");
  zoom.setAttribute("aria-pressed", "false");
  tools.append(zoom, turn, walk);
  const actions = el("div", "wd-actions");
  fitting.append(mirror, caption, tools, actions);
  const bench = el("div", "wd-bench");
  const editor = el("div", "wd-editor");
  body.append(fitting, bench);
  box.append(top, tabs, warning, feedback, body);
  box.onkeydown = (event) => event.stopPropagation();
  box.oncancel = (event) => {
    if (!canLeave()) event.preventDefault();
  };
  box.onclose = () => {
    window.clearInterval(timer);
    box.remove();
    onClose?.();
    if (travel) goCloset?.();
  };
  document.body.append(box);
  box.showModal();
  load();

  function canLeave() {
    return (
      !busy &&
      (body.hidden || !dirty || window.confirm("放弃尚未保存的设计吗？"))
    );
  }
  function paint() {
    if (look) drawPreview(context, look, [0, 1, 0, 2][step] + (back ? 3 : 0));
  }
  function updateFacing() {
    if (look.kind !== "traveler") back = false;
    turn.hidden = look.kind !== "traveler";
    turn.setAttribute("aria-pressed", String(back));
    turn.textContent = back ? "正面" : "背面";
  }
  function showLook(skin: Skin, title: string, draft: boolean, worn: boolean) {
    look = skin;
    dirty = draft;
    updateFacing();
    chip.textContent = draft ? "未保存" : worn ? "当前穿着" : "试穿中";
    chip.classList.toggle("wd-worn", !draft && worn);
    caption.textContent = title;
    notify("");
    paint();
  }
  function switchTo(next: Section) {
    if (next === section || !canLeave()) return;
    section = next;
    populate();
  }
  function populate(id?: string) {
    currentSkin = data.skins.find((skin) => skin.id === data.current)!;
    const garment = data.outfits.find((item) => item.id === data.outfit);
    const dressed = currentSkin.kind === "traveler" && garment;
    current.textContent = `当前：${currentSkin.name}${dressed ? ` · ${dressed.name}` : ""}`;
    state.textContent = data.locked ? "身体已定型" : "尚未定型";
    warning.textContent = [
      data.warning,
      observing ? "观测中 · 只能试穿和另存，不能代替住客操作。" : "",
    ]
      .filter(Boolean)
      .join(" ");
    bodyTab.setAttribute("aria-pressed", String(section === "body"));
    outfitTab.setAttribute("aria-pressed", String(section === "outfit"));
    body.hidden = tabs.hidden = false;
    actions.replaceChildren();
    editor.replaceChildren();
    bench.replaceChildren();
    body.scrollTop = 0;
    if (section === "body") bodyPage(id, garment);
    else outfitPage(id);
    const card = bench.querySelector<HTMLElement>(
      '.wd-card[aria-pressed="true"]',
    );
    if (card) {
      const rack = card.parentElement!;
      rack.scrollLeft =
        card.offsetLeft - (rack.clientWidth - card.offsetWidth) / 2;
    }
  }

  // 共用卡架只展示母版或试穿副本，勾号始终来自服务器的当前穿着。
  function racks<T extends Skin | Outfit>(
    items: T[],
    worn: string,
    thumbnail: (item: T) => Skin,
    choose: (item: T) => void,
  ) {
    const clothes = section === "outfit";
    const presets = el("div", "wd-rack");
    const custom = el("div", "wd-rack");
    const collection = el("div", "wd-line");
    const cards = items.map((item) => {
      const card = button(
        "",
        () => {
          if (card.getAttribute("aria-pressed") !== "true" && canLeave())
            choose(item);
        },
        "wd-card",
      );
      card.dataset.id = item.id;
      card.title = item.name;
      const image = canvas(3);
      drawPreview(image.getContext("2d")!, thumbnail(item), 0);
      card.append(image, el("bdi", "", item.name));
      if (item.id === worn) {
        card.append(el("span", "wd-tick", "✓"));
        card.setAttribute("aria-label", `${item.name}，已穿上`);
      }
      (item.builtin ? presets : custom).append(card);
      return card;
    });
    const count = custom.childElementCount;
    const limit = clothes ? maxOutfits : maxCustom;
    const remove = button("", () => {}, "wd-link wd-danger");
    collection.append(
      el("b", "", clothes ? "我的服装" : "我的造型"),
      el("small", "wd-count", `${count} / ${limit}`),
      remove,
    );
    if (!count)
      custom.append(
        el(
          "small",
          "wd-empty",
          clothes
            ? "挑一件喜欢的款式，改好后另存到这里。"
            : "给旅人调个色，或导入自己画的造型吧。",
        ),
      );
    bench.append(
      el("b", "", clothes ? "预设服装" : "内置造型"),
      presets,
      collection,
      custom,
    );
    function highlight(item: T) {
      for (const card of cards)
        card.setAttribute("aria-pressed", String(card.dataset.id === item.id));
      const inUse = item.id === worn;
      remove.hidden = !!item.builtin || !item.id || observing;
      remove.disabled = clothes && inUse;
      remove.textContent = clothes
        ? inUse
          ? "先换下再删除"
          : "删除这件"
        : "删除这套";
      remove.onclick = () => {
        if (remove.disabled || remove.hidden || !canLeave()) return;
        const fallback = inUse ? "删除后将穿回旅人原版。" : "";
        if (
          window.confirm(`删除「${item.name}」吗？${fallback}删除后无法恢复。`)
        )
          write(
            clothes ? "delete_outfit" : "delete_avatar",
            { id: item.id },
            `已删除「${item.name}」。`,
          );
      };
    }
    return { highlight, full: count >= limit };
  }

  function naming(
    full: boolean,
    submit: (name: string, equip: boolean) => void,
    update: () => void,
  ) {
    const clothes = section === "outfit";
    const title = clothes ? "服装" : "造型";
    const line = el("div", "wd-naming");
    const name = el("input");
    name.type = "text";
    name.placeholder = `${title}名称（1–16 字）`;
    name.autocomplete = "off";
    name.setAttribute("aria-label", `新${title}名称`);
    name.oninput = update;
    function save(equip: boolean) {
      if (busy || full || (equip && (observing || (clothes && !atCloset))))
        return;
      const value = name.value.trim().normalize();
      const items = clothes ? data.outfits : data.skins;
      if (
        [...value].length > 16 ||
        !/[\p{L}\p{N}\p{So}]/u.test(value) ||
        /[<>\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(value)
      ) {
        notify("请用 1–16 个可见字符命名，不要包含尖括号。", true);
      } else if (
        items.some((item) => item.name === value) ||
        (clothes && value === "原衣")
      ) {
        notify("衣橱里已经有这个名字了，请换一个。", true);
      } else {
        submit(value, equip);
        return;
      }
      name.focus();
    }
    const saveOnly = button("另存", () => save(false), "wd-secondary");
    const saveWear = button(
      clothes ? "保存并穿上" : "保存并设为当前",
      () => save(true),
      "wd-primary",
    );
    saveWear.hidden = observing || (clothes && !atCloset);
    name.disabled =
      saveWear.disabled =
      saveOnly.disabled =
        full || (observing && !!data.warning);
    if (full)
      editor.append(
        el(
          "small",
          "wd-note wd-danger",
          `我的${title}已满，删除一件后才能另存。`,
        ),
      );
    line.append(name, saveOnly, saveWear);
    editor.append(line);
    return name;
  }

  function bodyPage(id?: string, garment?: Outfit) {
    const traveler = currentSkin.kind === "traveler";
    if (data.locked) {
      const label = traveler
        ? `${currentSkin.name} · ${fits[data.body]}`
        : currentSkin.name;
      showLook(
        traveler
          ? { ...currentSkin, body: data.body, outfit: garment }
          : currentSkin,
        label,
        false,
        true,
      );
      const summary = el("div", "wd-paper");
      summary.append(
        el("strong", "", label),
        el(
          "p",
          "",
          traveler
            ? "身体已定型，发色、眼睛和身型都已固定。去服装页试试新衣吧。"
            : wholeImage,
        ),
      );
      if (traveler)
        summary.append(
          button("去挑服装", () => switchTo("outfit"), "wd-primary"),
        );
      const unlock = button(
        "岛主解除定型",
        () => {
          if (observing || busy || !data.locked) return;
          if (
            window.confirm(
              `确定解除「${currentSkin.name}」的定型吗？\n解除后可以重新选择身体和修改配色。`,
            )
          )
            write(
              "unlock_avatar",
              { confirm: true },
              "已解除定型，可以重新挑选身体。",
            );
        },
        "wd-link wd-danger",
      );
      unlock.hidden = observing;
      bench.append(summary, unlock);
      return;
    }
    const shape = choices("身型", fits, (value) => {
      fit = value;
      update();
    });
    const guide = el("small", "wd-guide");
    bench.append(shape.row, guide);
    const rack = racks(
      data.skins,
      data.current,
      (skin) => (skin.kind === "traveler" ? { ...skin, body: data.body } : skin),
      select,
    );
    const imports = el("div", "wd-line wd-imports");
    const file = el("input");
    file.type = "file";
    file.hidden = true;
    file.accept = "image/png,.png";
    file.onchange = async () => {
      const image = file.files?.[0];
      file.value = "";
      if (!image || !canLeave()) return;
      lock(true);
      notify("正在读取图片…");
      try {
        const rgba = await importPng(image);
        if (box.open)
          select({ id: "", name: "新像素造型", kind: "pixels", rgba });
      } catch {
        notify(
          "无法导入。请选择符合下方限制的静态 PNG，图片不能全透明。",
          true,
        );
      } finally {
        lock(false);
      }
    };
    imports.append(
      file,
      button("导入 PNG", () => file.click(), "wd-secondary"),
      button("下载空白模板", downloadTemplate, "wd-link"),
      el("small", "", "自动对齐至 26 × 36 像素"),
      el(
        "small",
        "wd-limits",
        "透明底静态 PNG 为佳，不超过 2 MiB，边长不超过 2048 像素。",
      ),
    );
    bench.append(imports, editor);
    let selected: Skin;
    let colors = { ...defaultColors };
    let name: HTMLInputElement | undefined;
    const equip = button("设为当前形象", () => wear(selected.id), "wd-primary");
    const restore = button("恢复旅人原版", () => wear("traveler"), "wd-link");
    const fix = button(
      "确认当前形象并定型",
      () => {
        if (
          busy ||
          observing ||
          dirty ||
          data.locked ||
          selected.id !== data.current
        )
          return;
        const details = traveler ? ` · ${fits[fit]}` : "";
        const effect = traveler
          ? "定型后只能更换和设计服装。"
          : "整图没有服装分区，定型后不能换衣。";
        if (
          window.confirm(
            `确认将当前形象「${currentSkin.name}${details}」定型吗？\n${effect}只有岛主能解除定型。`,
          )
        )
          write(
            "lock_avatar",
            { id: data.current, confirm: true, ...(traveler ? { body: fit } : {}) },
            "已确认当前形象，身体已定型。",
          );
      },
      "wd-secondary",
    );
    const hint = el("small");
    if (!observing) actions.append(equip, restore, fix, hint);
    function wear(target: string) {
      if (observing || data.locked || !canLeave()) return;
      if (target === data.current) {
        select(currentSkin);
        return;
      }
      write("set_avatar", { id: target }, "已设为当前形象，尚未定型。", target);
    }
    function update() {
      const layered = selected.kind === "traveler";
      const modified =
        layered &&
        dyes.some(
          ([key]) => colors[key] !== (selected.colors ?? defaultColors)[key],
        );
      const draft = !selected.id || modified || !!name?.value.trim();
      const active = selected.id === data.current;
      shape.row.hidden = !layered;
      shape.select(fit);
      guide.textContent = layered
        ? "身型仅在确认定型时生效。点选造型可预览原裙和配色。"
        : wholeImage;
      const title = name?.value.trim() || selected.name;
      showLook(
        layered ? { ...selected, colors, body: fit } : selected,
        layered ? `${title} · ${fits[fit]}` : title,
        draft,
        active && (!layered || (fit === data.body && !garment)),
      );
      equip.disabled = draft || active;
      equip.textContent = draft
        ? "请先保存造型"
        : active
          ? "已是当前形象"
          : "设为当前形象";
      restore.disabled = active && !draft && data.current === "traveler";
      fix.disabled = !active || draft;
      hint.textContent = fix.disabled
        ? "请先设为当前形象，再单独确认定型。"
        : layered
          ? "定型后只能换衣和设计服装，需岛主解除。"
          : "定型后不能换衣，需岛主解除。";
    }
    function select(skin: Skin) {
      selected = skin;
      colors = { ...(skin.colors ?? defaultColors) };
      name = undefined;
      rack.highlight(skin);
      editor.replaceChildren();
      if (skin.kind === "traveler") {
        const row = el("div", "wd-line");
        const palette = el("div", "wd-swatches");
        const reset = button(
          "重置配色",
          () => {
            colors = { ...(skin.colors ?? defaultColors) };
            palette
              .querySelectorAll("input")
              .forEach((input, i) => (input.value = colors[dyes[i][0]]));
            update();
          },
          "wd-link",
        );
        row.append(el("b", "", "旅人调色"), reset);
        for (const [key, title] of dyes)
          palette.append(
            swatch(title, colors[key], (value) => {
              colors[key] = value;
              update();
            }),
          );
        editor.append(row, palette);
      } else if (!skin.id)
        editor.append(
          el("small", "wd-note", "图片仅在本地预览，命名保存后才会加入衣橱。"),
        );
      if (skin.kind === "traveler" || !skin.id)
        name = naming(
          rack.full,
          (value, equip) => {
            const upload = skin.kind === "pixels";
            write(
              upload ? "upload_avatar" : "save_avatar",
              {
                name: value,
                equip,
                ...(upload ? { rgba: skin.rgba } : { colors, model: skin.model }),
              },
              equip
                ? "已保存为当前形象，尚未定型。"
                : "已另存到我的造型，当前穿着不变。",
            );
          },
          update,
        );
      update();
    }
    select(data.skins.find((skin) => skin.id === id) ?? currentSkin);
  }

  function outfitPage(id?: string) {
    if (currentSkin.kind !== "traveler") {
      showLook(currentSkin, currentSkin.name, false, true);
      const note = el("div", "wd-paper");
      note.append(
        el("strong", "", "整图造型保留原画"),
        el("p", "", wholeImage),
        el(
          "p",
          "",
          data.locked
            ? "需岛主先解除定型，再设为旅人系列形象才能换衣。"
            : "先把旅人系列设为当前形象，不必定型就能试穿。",
        ),
        button("查看身体", () => switchTo("body"), "wd-secondary"),
      );
      bench.append(note);
      return;
    }
    const original: Outfit = {
      id: "original",
      name: "原衣",
      builtin: true,
      style: "sailor",
      pattern: "plain",
      primary: (currentSkin.colors ?? defaultColors).dress,
      secondary: "#fff4da",
    };
    const garments = [original, ...data.outfits];
    function dressed(item: Outfit): Skin {
      return {
        ...currentSkin,
        body: data.body,
        outfit: item.id === "original" ? undefined : item,
      };
    }
    const rack = racks(garments, data.outfit, dressed, select);
    bench.append(editor);
    let selected: Outfit;
    const equip = button(
      "穿上这件",
      () => {
        if (!dirty && atCloset && !observing && selected.id !== data.outfit)
          write("wear_outfit", { id: selected.id }, "已换上新衣。");
      },
      "wd-primary",
    );
    const go = button(
      "去衣柜",
      () => {
        if (!goCloset || observing || atCloset || !canLeave()) return;
        travel = true;
        box.close();
      },
      "wd-primary",
    );
    go.disabled = !goCloset;
    if (!observing) {
      actions.append(
        atCloset ? equip : go,
        el(
          "small",
          "",
          atCloset
            ? "已在衣柜旁 · 换衣不影响身体定型。"
            : "这里可以试穿、另存。到衣柜旁才能换衣。",
        ),
      );
    }
    if (!data.locked)
      actions.append(el("small", "", "无需定型，按当前身体试穿。"));
    function select(item: Outfit) {
      selected = item;
      rack.highlight(item);
      editor.replaceChildren();
      const design = { ...item };
      const title = el("div", "wd-line");
      const reset = button(
        "重置设计",
        () => {
          if (canLeave()) select(item);
        },
        "wd-link",
      );
      title.append(el("b", "", "服装 DIY"), reset);
      const style = choices("样式", styles, (value) => {
        design.style = value;
        edit();
      });
      const pattern = choices("纹样", patterns, (value) => {
        design.pattern = value;
        edit();
      });
      const palette = el("div", "wd-swatches wd-fabric");
      for (const key of ["primary", "secondary"] as const)
        palette.append(
          swatch(key === "primary" ? "主色" : "辅色", design[key], (value) => {
            design[key] = value;
            edit();
          }),
        );
      const paintbox = embroidery(design, edit);
      editor.append(title, style.row, pattern.row, palette, paintbox.panel);
      const name = naming(
        rack.full,
        (value, equip) => {
          if (design.id === "original") {
            notify(
              "原衣会保留原画，请先选择样式或修改配色，再另存新衣。",
              true,
            );
            return;
          }
          const { style, primary, secondary, pattern, pixels } = design;
          write(
            "save_outfit",
            {
              name: value,
              style,
              primary,
              secondary,
              pattern,
              ...(pixels ? { pixels } : {}),
              equip,
            },
            equip ? "已保存并换上新衣。" : "已另存到我的服装，当前穿着不变。",
          );
        },
        update,
      );
      function edit() {
        if (design.id === "original") design.id = "";
        update();
      }
      function update() {
        const modified =
          design.id !== item.id ||
          design.style !== item.style ||
          design.primary !== item.primary ||
          design.secondary !== item.secondary ||
          design.pattern !== item.pattern ||
          (design.pixels ?? blank) !== (item.pixels ?? blank);
        const draft = modified || !!name.value.trim();
        const active = item.id === data.outfit;
        const plain = design.id === "original";
        style.select(plain ? undefined : design.style);
        pattern.select(plain ? undefined : design.pattern);
        paintbox.render();
        reset.disabled = !draft;
        showLook(
          dressed(design),
          name.value.trim() ||
            (modified ? `新设计 · ${styles[design.style]}` : item.name),
          draft,
          active,
        );
        equip.disabled = draft || active;
        equip.textContent = draft
          ? "请先保存服装"
          : active
            ? "正在穿着"
            : plain
              ? "换回原衣"
              : "穿上这件";
      }
      update();
    }
    select(
      garments.find((item) => item.id === (id ?? data.outfit)) ?? original,
    );
  }

  function lock(value: boolean) {
    busy = body.inert = tabs.inert = retry.disabled = close.disabled = value;
    box.setAttribute("aria-busy", String(value));
  }
  function notify(text: string, error = false, reload = false) {
    status.textContent = text;
    feedback.hidden = !text;
    feedback.classList.toggle("wd-danger", error);
    retry.hidden = !reload;
  }
  async function read(): Promise<Wardrobe> {
    const result = await call("get_avatar", {});
    if (!result.ok || !result.data?.skins?.length) throw Error();
    return result.data;
  }
  async function load() {
    if (!canLeave()) return;
    lock(true);
    notify("正在打开衣橱…");
    try {
      data = await read();
      fit = data.body;
      const wearing = data.skins.find((skin) => skin.id === data.current);
      section =
        (atCloset || data.locked) && wearing?.kind === "traveler"
          ? "outfit"
          : "body";
      if (box.open) populate();
    } catch {
      body.hidden = tabs.hidden = true;
      notify("暂时无法读取衣橱。", true, true);
    } finally {
      lock(false);
    }
  }
  async function write(
    method: string,
    args: { equip?: boolean; [key: string]: unknown },
    message: string,
    id?: string,
  ) {
    const changingClothes =
      method === "wear_outfit" || (method === "save_outfit" && args.equip);
    if (
      busy ||
      (observing && (args.equip !== false || data.warning)) ||
      (changingClothes && (!atCloset || currentSkin.kind !== "traveler"))
    )
      return;
    lock(true);
    notify("正在更新衣橱…");
    let committed = false;
    try {
      const result = await call(method, { ...args, version: data.version });
      if (!result.ok) throw Error(result.error?.message);
      committed = true;
      if (changingClothes) {
        box.close();
        await refresh().catch(() => {});
        return;
      }
      const [latest, world] = await Promise.allSettled([read(), refresh()]);
      if (!box.open) return;
      if (latest.status === "rejected") throw Error();
      data = latest.value;
      if (data.locked || method === "unlock_avatar") fit = data.body;
      if (method === "lock_avatar" && currentSkin.kind === "traveler")
        section = "outfit";
      const saved =
        method === "save_avatar" ||
        method === "upload_avatar" ||
        method === "save_outfit";
      populate(saved ? result.data?.id : id);
      notify(
        world.status === "fulfilled"
          ? message
          : `${message} 小岛画面尚未刷新。`,
      );
    } catch (error) {
      if (committed) body.hidden = tabs.hidden = true;
      notify(
        committed
          ? `${message} 衣橱尚未刷新。`
          : (error instanceof Error && error.message) ||
              "未能确认更改，请重新读取衣橱后再试。",
        true,
        true,
      );
    } finally {
      lock(false);
    }
  }
}
