import {
  blueColors as defaultColors,
  type Body,
  type Colors,
  type Outfit,
} from "../core/avatars";

// 经典蓝发 · 独立可选的长发造型。
const inks: Record<string, string> = {
  k: "#172348",
  n: "#283d77",
  b: "#3e5a9b",
  m: "#4f73b4",
  l: "#7499d3",
  h: "#a8c9eb",
  w: "#fffafa",
  s: "#d0dcef",
  f: "#ffebe1",
  p: "#edb2ae",
  d: "#95596a",
  a: "#81d5e5",
  // 发束过渡、暖色面部阴影和虹膜。
  B: "#344d8b",
  M: "#6187c7",
  e: "#ffd6ca",
  r: "#fc999c",
  u: "#ca7981",
  v: "#315cb0",
  i: "#4997e1",
  j: "#b4f3fa",
  W: "#ffffff",
};
// 在烘焙画格时标记色区；同一个 b 在头发、虹膜和衣裙里是三种不同的墨色。
// 负值向暗部过渡，正值向白色过渡。原色直接用原稿，不经过插值。
type Part = keyof Colors;
const tones: Record<Part, Record<string, number>> = {
  hair: { n: -0.29, B: -0.14, b: 0, m: 0.15, M: 0.26, l: 0.39, h: 0.65 },
  eyes: { b: -0.47, v: -0.3, m: 0, i: 0, a: 0.41, h: 0.57, j: 0.74 },
  dress: { n: -0.29, b: 0, m: 0.15, l: 0.39, s: 0.69, w: 0.91, a: 0.52 },
  accent: { s: -0.15, w: 0 },
};
function mark(glyph: string, part: Part) {
  if (part === "hair" && (glyph === "s" || glyph === "w")) part = "accent";
  return glyph in tones[part] ? part + glyph : glyph;
}

function shade(color: string, amount: number) {
  if (!amount) return color;
  const target = amount > 0 ? 255 : 0;
  return color.replace(/[\da-f]{2}/gi, (hex) => {
    const channel = parseInt(hex, 16);
    return Math.round(channel + (target - channel) * Math.abs(amount))
      .toString(16)
      .padStart(2, "0");
  });
}

let lastKey = "",
  lastPalette = inks;
function palette(colors = defaultColors) {
  const key = colors.hair + colors.eyes + colors.dress + colors.accent;
  if (key === lastKey) return lastPalette;
  const result = { ...inks };
  for (const part of Object.keys(tones) as Part[]) {
    const color = colors[part].toLowerCase();
    for (const [glyph, amount] of Object.entries(tones[part]))
      result[part + glyph] =
        color === defaultColors[part] ? inks[glyph] : shade(color, amount);
  }
  lastKey = key;
  lastPalette = result;
  return result;
}

const crown = [
  "........kkkk",
  "......kkssww",
  ".....kswwsnn",
  "....kswsnbbb",
  "...kswsnbmmm",
  "...kwsnbmlmb",
  "..kswnbmlmbb",
  "..kwmbmmbbbb",
  "..ksnbbbbbbm",
  ".knkbbbmmbbm",
  "knnkbbbmffbm",
];
const face = [
  "kbnnbbmnffpm",
  ".shnmbbkkkfs",
  "..knmbkfbbkf",
  "..knnbkfblff",
  "..kbnbmppfff",
  "..kbnnbmffff",
  "..kmbnnbnppf",
];
// 仅重画刘海到下巴之间原本不透明的 16×12 格。坐标相对角色锚点，
// 与 drawFrame 共用起伏；背面没有这个图层。
export const portrait = { x: -8, y: -20, width: 16, height: 12, scale: 3 };
export function portraitTop(frame: number) {
  return portrait.y + (frame % 3 === 0 ? 1 : 0);
}

// 鬓发与脸颊的半边。头顶的蓝白头饰、外侧卷发仍由原画格提供。
const cheek = [
  "wwwhhhlllmmmlllmmmbbbbbb",
  "wwshhllmmmmmMlllmmmbbbbb",
  "wshhMlmmmbbmMMlMmmmbbbbb",
  "mmmMmmmbbbbbmmMmmmbbbbbb",
  "mmmmmmbbbbbbbmmmbbbbbbbb",
  "mbbmbbbbbbbbbbbbbbbbbbbb",
  "nBBBBbbbbbmbbbbbBbbbbbbb",
  "nBBbbbbbbmmbbbbBnmbbbbbb",
  "nBbbbbbbmmbbbbmnembbbbbb",
  "BBbbbbbmmbbbbmbpeembbbbb",
  "Bbbbbbmmbbbbmmpeffmbbbbb",
  "bbbbbmmbbbbmmbpfffembbbb",
  "bbbbmmbbbbmmBpeffffembbb",
  "bbbmmmbbbmmBpeffffffembb",
  "bbmmmmbbmmBpeffffffffemb",
  "bmmMmbbmmBpeeepppeffffef",
  "mmMmbbmmBpepppffffffffff",
  "mMmbbmmBpeffffffffffffff",
  "MmbbmmBpefffffffffffffff",
  "mmbmmBpeffffffffffffffff",
  "mbmmBpefffffffffffffffff",
  "mbmmBpefffffffffffffffff",
  "mbmmBpefffffffffffffffff",
  "mbbmmBpeffffffffffffffff",
  "nBbmmBpeffffffffffffffff",
  "nBbbmmBpefffffffffffffff",
  "nBbbmmBpefffffffffffffff",
  "nBBbmmmBpeffffffffffffff",
  "nnBbbmmBpeeeefffffffffff",
  "nnBBbmmmBpppppefffffffff",
  "nnBBnbmmmprprpefffffffff",
  "nnBbnnbmmbpeeeffffffffff",
  "nnnbBnkbmbnpefffffffffff",
  "bbnnBnnkbbnnppefffffffff",
  "bbbnnnnnkbBnnkpppeefffff",
  "bbbnnnnbbbnnnnnkkpppppee",
];

// 略偏向一边的前发，发尖压在眉眼之间。
const fringe = [
  "...bbbbbbbbbbbbbb...",
  "..BbbbbbbbbbbbbbbB..",
  "..BbbbbmmmbbbbbbmB..",
  "..BbbbmMmmmbbbbmmB..",
  "..BbbbmmmmmmbbmmmB..",
  "..BmbbbmmmmmmmmmBp..",
  "..BmbbbmmmmmmmmmBp..",
  "..pBmbbmmmmmmmmBpe..",
  "..pBmbbmmMmmmmmBpe..",
  "..epBmbmmMMmmmBpe...",
  "...pBmmBmMllmmBpe...",
  "...epBmmbmMllmBp....",
  "....pBmmbmmMmmBp....",
  "....epBmbbmMmmBpe...",
  ".....epBmbbmmmmbp...",
  "......epBpbmmmmmBp..",
  ".......epepbmmmmbp..",
  "..........epbbbbbBp.",
  "...........eepppppe.",
];
const openEye = [
  "....nkkkkkkn..",
  "k.nkkkkkkkkkk.",
  ".kkkkkknnnnnkk",
  "..kkwnvWWbbnws",
  "..kssnvWWvbnww",
  "...wwnvnknvnww",
  "...wwnvnknviww",
  "...wwbivviiWww",
  "....wbiiaaibw.",
  ".....waajjaa..",
  "......baajb...",
  ".......bbb....",
];
const closedEye = [
  "k.............",
  ".kn...........",
  "..kkk......nn.",
  "...nkkkkkkkk..",
  ".....nnnnn....",
];
function makePortrait(blink: boolean) {
  const pixels = cheek.map((row) =>
    [...row, ...[...row].reverse()].map((glyph) => mark(glyph, "hair")),
  );
  function stamp(
    x: number,
    y: number,
    rows: string[],
    part?: Part,
    mirror = false,
  ) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const col = x + i;
        pixels[y + j][mirror ? pixels[0].length - 1 - col : col] = part
          ? mark(row[i], part)
          : row[i];
      }
    });
  }
  for (const mirror of [false, true])
    stamp(5, blink ? 21 : 17, blink ? closedEye : openEye, "eyes", mirror);
  stamp(14, 5, fringe, "hair");
  stamp(21, 31, ["u....u", ".dddd.", "..ee.."]);
  return pixels;
}
const portraits = [makePortrait(false), makePortrait(true)];

export function drawPortrait(
  c: CanvasRenderingContext2D,
  frame: number,
  colors?: Colors,
) {
  const old = c.fillStyle,
    paint = palette(colors);
  portraits[frame === 6 ? 1 : 0].forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      let end = x + 1;
      while (row[end] === row[x]) end++;
      c.fillStyle = paint[row[x]];
      c.fillRect(x, y, end - x, 1);
      x = end;
    }
  });
  c.fillStyle = old;
}

// 空格左侧仍是垂在肩前的长发，右侧才是衣裙。
const dress = [
  // k 将肩和发束分开，内侧两道领边夹住与下巴相接的两格颈部。
  "..kbmbn kwssf",
  ".knbbmk nswbb",
  ".kmbbnk nnssw",
  ".kmbbnk fksww",
  "kmbmnnk pswww",
  "klmbnnk nksww",
  "kmllmnk nnbss",
  ".klmmk nnbbnb",
  "..knbk nnssww",
  "...kk nkswwss",
];
const back = [
  "kbnnmbbbbbbb",
  ".shnmbmbbbbm",
  "..knbbmmbbbb",
  "..knmbbmbbbb",
  "..kbbnbbmmmb",
  "..kbbnbbmbbm",
  "..kmbbnbbbmb",
  "..kmbbmbbbbm",
  ".knbbmbmbbbm",
  ".kmbbmbmmbmb",
  ".kmbmnbmmmbm",
  "kmbmnbmlmmml",
  "klmbnmlmmllm",
  "kmllmmlmmlmm",
  ".klmmbmllmml",
  "..knbmmbmmnb",
  dress.at(-1)!,
];
// 八列衣片从左到右。P 主布，D 暗褶，L 亮褶，T 饰边，S 饰边阴影。
const tailoring: Record<Outfit["style"], readonly string[]> = {
  sailor: [
    "PTSPPSTP",
    "PPTSSTPP",
    "DPPTTPPD",
    "DPPSSPPD",
    "DPPLLPPD",
    "DDPPPPDD",
    "DPLPPLPD",
    "DPLPPLPD",
    "DTTTTTTD",
    "DSPPPPSD",
  ],
  apron: [
    "PDTPPTDP",
    "PDTPPTDP",
    "PDTTTTDP",
    "DPSTTSPD",
    "DPSTTSPD",
    "DTTTTTTD",
    "DPTLLTPD",
    "DPTLLTPD",
    "DPTSSTPD",
    "DPTTTTPD",
  ],
  knit: [
    "DPLTTLPD",
    "DPLPPLPD",
    "DPLPPLPD",
    "TPPLLPPT",
    "SPPLLPPS",
    "DPLPPLPD",
    "STSTSTST",
    "DPDDPPDD",
    "DPPDDPPD",
    "DPDPDPDD",
  ],
};
const motifs: Record<Outfit["pattern"], readonly string[]> = {
  plain: [],
  wave: [".x...x..", "x.x.x.x.", "...x...x", "........"],
  star: ["...x....", "..xxx...", "...x....", "......x."],
  check: ["xx..xx..", "xx..xx..", "..xx..xx", "..xx..xx"],
};
// 收肩并把两侧发束向内延长，不移动手、颈、鞋或原有的外轮廓。
const petiteHalfWidths = [3, 4, 4, 5, 5, 5, 4, 4, 5, 4];
// 第一排延伸至肩顶，第三排跨过手边的窄行；正面 64 格都有布料承接。
const swatchRows = [0, 0, 1, 2, 2, 3, 4, 5, 6, 7];

function outfitFabric(outfit: Outfit) {
  const { primary, secondary, style, pattern, pixels } = outfit;
  const colors = {
    P: primary,
    D: shade(primary, -0.28),
    L: shade(primary, 0.18),
    T: secondary,
    S: shade(secondary, -0.21),
  };
  const swatches = [undefined, primary, secondary, "#24345e", "#f38b7a"];
  const motif = motifs[pattern];
  return (x: number, y: number) => {
    // 从衣片中心对称展开，格子随衣片摆动。背面的发梢只露出最后一行裙摆。
    const u = Math.max(0, Math.min(7, x - 9));
    const v = swatchRows[y];
    const painted = swatches[Number(pixels?.[v * 8 + u])];
    if (painted) return painted;
    const panel = tailoring[style][y][u] as keyof typeof colors;
    if (y >= 3 && panel !== "T" && panel !== "S" && motif[v % 4]?.[u] === "x")
      return colors.T;
    return colors[panel];
  };
}

function drawFrame(
  step: number,
  away: boolean,
  blink: boolean,
  body: Body,
  fabricColor?: ReturnType<typeof outfitFabric>,
) {
  const pixels = Array.from({ length: 36 }, () => Array<string>(26).fill("."));
  const lift = step ? 0 : 1;
  const plot = (x: number, y: number, row: string, part: Part = "hair") => {
    for (let i = 0; i < row.length; i++)
      if (row[i] !== ".") pixels[y][x + i] = mark(row[i], part);
  };
  const drift = step === 1 ? -1 : step === 2 ? 1 : 0;
  const plotFabric = (x: number, y: number, row: string) => {
    const v = y - (21 + lift);
    for (let i = 0; i < row.length; i++) {
      const glyph = row[i];
      if (glyph === ".") continue;
      const u = x + i - (v >= 3 ? drift : 0);
      // 手、颈部、勾边和衣片一起排版；只在布料格上采样，不按最终颜色做替换。
      if (!(glyph in tones.dress)) pixels[y][x + i] = glyph;
      else if (body === "petite" && Math.abs(u - 12.5) > petiteHalfWidths[v]) {
        const edge = Math.abs(u - 12.5) - petiteHalfWidths[v];
        pixels[y][x + i] = edge === 0.5 ? "k" : mark("B", "hair");
      } else pixels[y][x + i] = fabricColor?.(u, v) ?? mark(glyph, "dress");
    }
  };
  for (const side of [0, 1]) {
    const up = step === side + 1 ? 1 : 0,
      x = side ? 14 + up : 9 - up;
    ["ppp", "fff", "sss", "nbb", "kkk"].forEach((row, j) =>
      plot(x, 31 + j - up, row, "dress"),
    );
  }
  const half = [...crown, ...(away ? back : [...face, ...dress])];
  half.forEach((row, j) => {
    const dx = j >= 21 ? drift : 0;
    const strand = away && j === 10 ? "knnkbbbmbbmb" : row;
    const [hair, fabric = ""] = strand.split(" ");
    const y = 3 + lift + j;
    plot(1 + dx, y, hair);
    if (fabric)
      plotFabric(
        1 + dx + hair.length,
        y,
        fabric + [...fabric].reverse().join(""),
      );
    plot(25 + dx - hair.length, y, [...hair].reverse().join(""));
  });
  [".nnnn.", "nml..n", "nb..mn", ".bn.n.", "..nb.."].forEach((row, j) =>
    plot(10, j + lift, row),
  );
  plot(6, 9 + lift, "hl");
  plot(17, 10 + lift, "lm");
  if (!away) {
    plot(10, 15 + lift, "bmllmb");
    plot(11, 16 + lift, "lmml");
    for (const x of [8, 15]) {
      const eyes = blink ? ["fff", "kkk", "fff"] : ["kwk", "kbm", "fah"];
      eyes.forEach((r, j) => plot(x, 16 + lift + j, r, "eyes"));
    }
    plot(12, 20 + lift, "dd");
    // 旧稿腰饰的右步最左一格曾画到袖口描边上，跳过这格。
    if (!fabricColor) {
      plot(11, 25 + lift, "mm.l", "dress");
      plot(10, 26 + lift, step === 2 ? ".bmml" : "mbmml", "dress");
      plot(11, 27 + lift, "ll.l", "dress");
    }
  }
  // 一像素边线，脚底基准与旧皮肤相同。
  const runs: { ink: string; x: number; y: number; w: number }[] = [];
  for (let y = 0; y < pixels.length; y++)
    for (let x = 0; x < 26; x++) {
      let glyph = pixels[y][x];
      if (
        glyph === "." &&
        y >= 5 &&
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx, dy]) => {
          const g = pixels[y + dy]?.[x + dx] ?? ".";
          return g !== "." && g !== "k";
        })
      )
        glyph = "k";
      if (glyph === ".") continue;
      const ink = glyph,
        prev = runs.at(-1);
      if (
        prev &&
        prev.ink === ink &&
        prev.y === y - 29 &&
        prev.x + prev.w === x - 13
      )
        prev.w++;
      else runs.push({ ink, x: x - 13, y: y - 29, w: 1 });
    }
  return runs;
}
function makePoses(body: Body, fabricColor?: ReturnType<typeof outfitFabric>) {
  return [0, 1, 2, 3, 4, 5, 6].map((i) =>
    drawFrame(i % 3, i >= 3 && i <= 5, i === 6, body, fabricColor),
  );
}
const classicPoses = makePoses("classic");
const petitePoses = makePoses("petite");
let lastOutfitKey = "";
let outfittedPoses = classicPoses;
export function drawClassic(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  frame: number,
  colors?: Colors,
  body: Body = "classic",
  outfit?: Outfit,
) {
  let poses = body === "petite" ? petitePoses : classicPoses;
  if (outfit) {
    const key = JSON.stringify([
      body,
      outfit.style,
      outfit.primary,
      outfit.secondary,
      outfit.pattern,
      outfit.pixels,
    ]);
    if (key !== lastOutfitKey) {
      outfittedPoses = makePoses(body, outfitFabric(outfit));
      lastOutfitKey = key;
    }
    poses = outfittedPoses;
  }
  const old = c.fillStyle,
    paint = palette(colors);
  for (const r of poses[frame] ?? poses[0]) {
    c.fillStyle = r.ink.startsWith("#") ? r.ink : paint[r.ink];
    c.fillRect(x + r.x, y + r.y, r.w, 1);
  }
  c.fillStyle = old;
}
