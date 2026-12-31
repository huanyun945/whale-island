import type { gardenView } from "../core/garden";

type Plot = ReturnType<typeof gardenView>[number];
const ink: Record<string, string> = {
  k: "#533443",
  g: "#1d5144",
  G: "#22705a",
  j: "#369162",
  l: "#75b94c",
  L: "#bbdb59",
  r: "#9d3940",
  R: "#db4940",
  e: "#fa7450",
  p: "#ef6780",
  P: "#ffafa0",
  H: "#ffd489",
  W: "#fffbee",
  C: "#fff1bd",
  y: "#ffbf38",
  Y: "#ffe675",
};

// 画稿按底边对齐。预先合并同色的水平像素，主画布和头像局部重绘共用。
function stamp(rows: string[]) {
  const runs: [string, number, number, number][] = [];
  const left = -(rows[0].length >> 1);
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length;) {
      const color = row[i];
      let end = i + 1;
      while (row[end] === color) end++;
      if (color !== ".")
        runs.push([ink[color], left + i, j - rows.length, end - i]);
      i = end;
    }
  });
  return (c: CanvasRenderingContext2D, x: number, bottom: number) => {
    for (const [color, dx, dy, width] of runs) {
      c.fillStyle = color;
      c.fillRect(x + dx, bottom + dy, width, 1);
    }
  };
}

const seeds = stamp([".....kk.", ".kk.kCHk", "kCHk.kk.", ".kk....."]);
const sprout = stamp([
  "......gggg",
  "gggg.gLLjg",
  "gLLlgGljg.",
  ".gjljGgg..",
  "..gglGg...",
  "....gjg...",
  "....gGg...",
]);
const produce = {
  radish: stamp([
    "....ggg.....",
    ".gg.gLlg.gg.",
    "gLLggljggLlg",
    "gjllgjgGljg.",
    ".ggjGGGggg..",
    "..kkkkkkk...",
    ".kPPppppRk..",
    "kPWPPPppRrk.",
    "kPPppppRRrk.",
    "kWWWPPppPrk.",
    ".kWWWWWCHk..",
    "..kWWCHHk...",
    "...kkCHk....",
    ".....kkk....",
  ]),
  tomato: stamp([
    "......gg....",
    "..gggglg....",
    ".kgLljGgggg.",
    "keegGlGjlgk.",
    "keWHgjeegRrk",
    "kWWeeeeeRRrk",
    "keeeeeeRRRrk",
    "keeeRRRRRRrk",
    ".kRRRRRRRrk.",
    ".krRRRRrrrk.",
    "..kkrrrrkk..",
    "....kkkk....",
  ]),
  flower: stamp([
    "....gggg....",
    "...gPWWPg...",
    ".gggPWWPggg.",
    "gPWWPYYPWWPg",
    "gPPWyYYyWPPg",
    ".ggPWyYWPgg.",
    "..gWPPPPWg..",
    "...ggGjgg...",
    "ggg.gGj.gggg",
    "gLlgGjlglLlg",
    ".gjljGGljgg.",
    "..ggGjGgg...",
    "....ggg.....",
  ]),
};

export function drawProduce(
  c: CanvasRenderingContext2D,
  kind: string,
  x: number,
  y: number,
): void {
  if (kind !== "radish" && kind !== "tomato") return;
  const previous = c.fillStyle;
  c.fillStyle = "#193b4044";
  c.fillRect(x - 5, y + 4, 10, 2);
  produce[kind](c, x, y + 5);
  c.fillStyle = previous;
}

export function drawPlot(
  c: CanvasRenderingContext2D,
  p: Plot,
  x: number,
  y: number,
): void {
  const previous = c.fillStyle;
  const box = (dx: number, dy: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x + dx, y + dy, w, h);
  };
  const dark = p.watered ? "#583e42" : "#824a38",
    soil = p.watered ? "#865447" : "#b66b43",
    light = p.watered ? "#ad7056" : "#e49a59";
  box(-6, 5, 13, 3, "#193b4044");
  box(-6, -7, 12, 14, dark);
  box(-8, -5, 16, 10, dark);
  box(-7, -6, 14, 12, dark);
  box(-6, -6, 12, 11, soil);
  box(-7, -5, 14, 9, soil);
  // 三道松土垄，浇过水的土色更深，低处留一点积水反光。
  for (let i = 0; i < 3; i++) {
    const offset = (i + p.x + p.y) % 2,
      top = -6 + i * 4;
    box(-5 + offset, top, 6, 1, light);
    box(3 - offset, top, 2, 1, light);
    box(-6 + offset, top + 3, 10, 1, dark);
    box(5, top + 2, 1, 1, dark);
  }
  if (p.watered) {
    box(-6, 3, 3, 1, "#70c8cb");
    box(-5, 3, 1, 1, "#b3fae5");
    box(4, -3, 2, 1, "#70c8cb");
  }
  if (p.stage === "seed") seeds(c, x, y + 2);
  if (p.stage === "sprout") sprout(c, x, y + 3);
  if (p.stage === "ripe" && p.crop) produce[p.crop](c, x, y + 6);
  c.fillStyle = previous;
}
