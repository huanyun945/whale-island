import {
  defaultColors,
  type Body,
  type Colors,
  type Outfit,
} from "../core/avatars";

export const portrait = { x: -8, y: -20, width: 16, height: 12, scale: 3 };

// 0–2 正面，3–5 背面，6 眨眼。肩与头一起起伏，脚底始终落在 +6。
export function portraitTop(frame: number) {
  return portrait.y + (frame % 3 === 1 ? 0 : 1);
}

const ink = "#372d39";
const skin = "#ffdfb8";
const blush = "#e98c75";
const gold = "#ffca56";
const cream = "#fff4da";
const leather = "#a75838";

type Brush = (
  color: string,
  x: number,
  y: number,
  w?: number,
  h?: number,
) => void;

function brush(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
): Brush {
  return (color, dx, dy, w = 1, h = 1) => {
    c.fillStyle = color;
    c.fillRect(x + dx * scale, y + dy * scale, w * scale, h * scale);
  };
}

// 让挑染、帽沿和布褶跟随衣橱染色。
function mix(base: string, tint: string, amount: number) {
  let result = "#";
  for (let i = 1; i < 7; i += 2) {
    const a = parseInt(base.slice(i, i + 2), 16);
    const b = parseInt(tint.slice(i, i + 2), 16);
    result += Math.round(a + (b - a) * amount)
      .toString(16)
      .padStart(2, "0");
  }
  return result;
}

// 20 格宽，正中是锚点。斜戴的贝雷帽、十字星别针与两侧翘起的短发。
const beret = [
  "........ooo.........",
  ".......oauo.........",
  ".....oouuaaoooo.....",
  "...oouuaaaaaaaaooo..",
  "..ouuaaaaaaaaaaaaao.",
  ".ouaaaaaaaaaaaagaaoo",
  ".oaaaaaaarrraaagggro",
  ".oarrrrrooorrrrgrro.",
  "..oohhhhhhhoorrrro..",
];
const fringe = [
  ".ohhlllhhhhhhhoooo..",
  "ohhlhhhhhHhhhlhhHHo.",
  "ohhhhHhhHsHhhhhhhHHo",
  "ohhhHshHsfsHhhHhhhHo",
  "oHhHfsHfffffHHfshHHo",
  "oHhHffffffffffffHhHo",
  "oHsHffffffffffffHsHo",
  "osfHffffffffffffHfso",
  ".osHffffffffffffHso.",
  "..oHsffffffffffsHo..",
  "...ooosffffffsooo...",
  "......oooooooo......",
];
const nape = [
  ".ohhhhhhhhhhhhoooo..",
  "ohhhlllhhhhhhhhhHHo.",
  "ohllhhhhhhlhhhlhhHHo",
  "ohlhhhhhhhhllhhhhHHo",
  "ohhhhhhhhhhhhhhhHHHo",
  "oHhhhhhHhhhhhhHhhHHo",
  "oHhhHhhHhhhhhHHhHHHo",
  "oHhhHhHHhhHhhHhhHHHo",
  ".oHHHhHhhHHhhHhHHHo.",
  "..oHHHHhhHHhHHHHoo..",
  "...oooHHHHHHHHoo....",
  "......ooHHHooo......",
];

function head(
  paint: Brush,
  colors: Colors,
  back: boolean,
  blink: boolean,
  detail = false,
) {
  const palette: Record<string, string> = {
    o: ink,
    g: gold,
    f: skin,
    s: "#efa780",
    h: colors.hair,
    H: mix(colors.hair, ink, 0.48),
    l: mix(colors.hair, gold, 0.38),
    a: colors.accent,
    r: mix(colors.accent, ink, 0.34),
    u: mix(colors.accent, cream, 0.46),
  };
  // 脸部画布取头部中间 16 格，复用同一轮廓，避免缩放后边缘错位。
  function stamp(rows: string[], top: number) {
    const inset = detail ? 2 : 0;
    rows.forEach((row, y) => {
      for (let x = inset; x < row.length - inset;) {
        let end = x + 1;
        while (end < row.length - inset && row[end] === row[x]) end++;
        if (row[x] !== ".") paint(palette[row[x]], x - 10, top + y, end - x);
        x = end;
      }
    });
  }
  if (!detail) stamp(beret, -beret.length);
  stamp(back ? nape : fringe, 0);
  if (back || detail) return;
  for (const x of [-4, 2]) {
    paint(ink, x, blink ? 7 : 5, 2, blink ? 1 : 3);
    if (!blink) paint(colors.eyes, x, 7, 2);
  }
  paint(blush, -6, 8, 2);
  paint(blush, 4, 8, 2);
  paint("#9f5042", -1, 9, 2);
}

// 独立的 48 × 36 近景层。单独调用 drawTraveler 时仍有完整的低分辨率表情。
export function drawPortrait(
  c: CanvasRenderingContext2D,
  frame: number,
  colors = defaultColors,
) {
  if (frame >= 3 && frame <= 5) return;
  const old = c.fillStyle;
  head(
    brush(c, -portrait.x * portrait.scale, 0, portrait.scale),
    colors,
    false,
    frame === 6,
    true,
  );
  const dot = brush(c, 0, 0);
  for (const x of [12, 30]) {
    dot(mix(colors.hair, skin, 0.28), x, 14, 5);
    if (frame === 6) {
      dot(ink, x, 21, 6);
      dot(ink, x + 1, 20, 4);
    } else {
      dot(ink, x, 16, 6, 7);
      dot(ink, x + 1, 15, 4);
      dot(colors.eyes, x, 19, 6, 4);
      dot(colors.eyes, x + 1, 23, 4);
      dot(ink, x + 2, 17, 2, 4);
      dot(mix(colors.eyes, cream, 0.52), x + 1, 22, 3);
      dot("#ffffff", x + 1, 16, 2, 2);
    }
    const cheek = x === 12 ? 7 : 35;
    dot(blush, cheek, 24, 6, 2);
    dot("#fff1cd", cheek + 1, 24);
    dot("#bd7057", cheek + 4, 25);
  }
  dot("#a24f43", 22, 28, 4);
  dot("#a24f43", 21, 27);
  dot("#a24f43", 26, 27);
  c.fillStyle = old;
}

// 纹样和手绘共享胸前 8 × 8 格；0 透出下层，其他笔色与衣橱一致。
const patterns = {
  plain: [],
  wave: [".##...##", "#..###.."],
  star: ["...#....", "..###...", ".#####..", "..#.#..."],
  check: ["##..##..", "##..##..", "..##..##", "..##..##"],
};

function jacket(
  paint: Brush,
  colors: Colors,
  narrow: boolean,
  back: boolean,
  step: number,
  outfit?: Outfit,
) {
  const main = outfit?.primary ?? colors.dress;
  const trim = outfit?.secondary ?? cream;
  const shade = mix(main, ink, 0.35);
  const style = outfit?.style ?? "sailor";
  const half = narrow ? 5 : 6;
  // 局部原点在衣片顶端。摆臂与迈步相反，袖口下方露出手套边。
  for (const side of [-1, 1]) {
    const swing = side * step;
    const x = side < 0 ? -half - 3 : half - 1;
    paint(ink, x, 1 + swing, 4, 6);
    paint(main, x + 1, 2 + swing, 2, 2);
    paint(trim, x + 1, 4 + swing, 2);
    paint(skin, x + 1, 5 + swing, 2);
  }
  paint(ink, -half, 0, half * 2, 9);
  paint(shade, 1 - half, 0, half * 2 - 2, 8);
  paint(main, -4, 0, 8, 8);
  if (style === "sailor") {
    paint(trim, -4, 0, 8, back ? 3 : 1);
    if (back) paint(main, -3, 1, 6);
    else {
      paint(trim, -3, 1, 6);
      paint(trim, -2, 2, 4);
      paint(gold, -1, 1, 2, 3);
      paint("#de8938", 0, 3, 2);
    }
    paint(trim, -4, 7, 8);
  } else if (style === "apron") {
    paint(trim, -3, 0, 1, 4);
    paint(trim, 2, 0, 1, 4);
    paint(trim, -3, 2, 6, 5);
    paint(gold, -3, 2);
    paint(gold, 2, 2);
    paint(shade, -2, 4, 4, 2);
    paint(trim, -4, 7, 8);
  } else {
    paint(trim, -3, 0, 6, 2);
    for (let x = -4; x < 4; x += 2) paint(shade, x, 6, 1, 2);
  }
  const rows = patterns[outfit?.pattern ?? "plain"];
  rows.forEach((row, y) => {
    for (let x = 0; x < 8; x++)
      if (row[x] === "#")
        paint(style === "apron" ? main : trim, x - 4, 7 - rows.length + y);
  });
  if (outfit?.pixels) {
    const inks = ["", main, trim, "#24345e", "#f38b7a"];
    for (let i = 0; i < 64; i++) {
      const color = inks[Number(outfit.pixels[i])];
      if (color) paint(color, (i % 8) - 4, Math.floor(i / 8));
    }
  }
  // 单肩地图包始终在人物左侧，不遮挡刺绣区。
  const bag = back ? -8 : 4;
  paint(ink, bag, 4, 4, 4);
  paint(leather, bag + 1, 5, 2, 2);
  paint(gold, bag + 1, 5);
}

export function drawTraveler(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  frame: number,
  colors = defaultColors,
  body: Body = "classic",
  outfit?: Outfit,
) {
  const old = c.fillStyle;
  const back = frame >= 3 && frame <= 5;
  const step = [0, -1, 1][frame % 3];
  const top = y + portraitTop(frame);
  const paint = brush(c, x, y);
  paint(ink, -4, 0, 8, 3);
  paint("#435367", -3, 1, 6);
  for (const side of [-1, 1]) {
    const lift = step === side ? 1 : 0;
    const leg = side < 0 ? -4 : 1;
    const toe = side < 0 ? leg - 1 : leg;
    paint(ink, leg, 2, 3, 4 - lift);
    paint(cream, leg + 1, 2, 1, 2 - lift);
    paint(leather, leg, 4 - lift, 3, 2);
    paint(back ? leather : "#dd9254", toe, 5 - lift, 4);
    paint(ink, toe, 6 - lift, 4);
  }
  jacket(
    brush(c, x, top + portrait.height),
    colors,
    body === "petite",
    back,
    step,
    outfit,
  );
  head(brush(c, x, top), colors, back, frame === 6);
  c.fillStyle = old;
}
