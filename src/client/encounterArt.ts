// 同一时刻重绘主画布与头像局部画布时，像素位置必须完全一致。
export const encounterLoopMs = 9600;
const turn = Math.PI * 2;
const ink: Record<string, string> = {
  k: "#603e40",
  o: "#dc7546",
  O: "#f59e51",
  h: "#ffcf77",
  w: "#fff6db",
  n: "#30465d",
  b: "#466580",
  B: "#658ba1",
  s: "#96bfc7",
  a: "#c6ece1",
  p: "#85576b",
  r: "#d98791",
  P: "#ffbbbd",
  f: "#ffded1",
  v: "#dcbadb",
  g: "#495b38",
  l: "#8ca64d",
  L: "#cad86b",
  y: "#f1df84",
};

type Pixel = (
  x: number,
  y: number,
  color: string,
  w?: number,
  h?: number,
) => void;

function stamp(
  dot: Pixel,
  x: number,
  y: number,
  rows: string[],
  mirror = false,
  bottom = Infinity,
) {
  for (let j = 0; j < rows.length && y + j < bottom; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length;) {
      const color = row[i];
      let end = i + 1;
      while (row[end] === color) end++;
      if (color !== ".")
        dot(x + (mirror ? row.length - end : i), y + j, ink[color], end - i);
      i = end;
    }
  }
}

function star(
  dot: Pixel,
  x: number,
  y: number,
  size: number,
  color = "#ffe6a1",
) {
  if (size > 0) {
    dot(x - size, y, color, size * 2 + 1);
    dot(x, y - size, color, 1, size * 2 + 1);
  }
  dot(x, y, "#fffdea");
}

// 从摊开的前后翅收成侧面，翅尖的奶油色斑点随之靠拢。
const wings = [
  ["kkk..", "kwOk.", "kOhok", ".kooO", ".kOhk", ".kok.", "..k.."],
  [".kk.", ".kwk", ".kOk", "..ko", "..kh", "..kk", "...."],
  ["..k", "..k", "..O", "..o", "..h", "..k", "..."],
];
function butterfly(dot: Pixel, t: number) {
  const a = turn * t;
  const x = Math.round(10 * Math.cos(a) + 3 * Math.sin(3 * a));
  const y = Math.round(-17 + 4 * Math.sin(2 * a) + 1.5 * Math.sin(7 * a));
  const wing = wings[[0, 1, 2, 1][Math.floor(t * 96) % 4]];
  stamp(dot, x - wing[0].length, y - 3, wing);
  stamp(dot, x + 1, y - 3, wing, true);
  dot(x, y - 1, ink.k, 1, 5);
  dot(x - 1, y - 2, ink.k);
  dot(x + 1, y - 2, ink.k);
}

const back = [
  ".....................nn...........",
  "...................nnBn...........",
  "..........nnnnnnnnnBBbn...........",
  "......nnnnssBBBBBBBBBbbnn.........",
  "....nnssBBBBBBBBBBBBBbbbbnn.......",
  "..nnBBBBBBBBBBBBBBBBbbbbbbbnn.....",
  ".nBBBBBBBBBBBBBBbbbbbbbbbbbbbn....",
  "nBBBBBnbbbbbbbbbbbbbbbbbbbbbbbnn..",
  "nbbbbbnbbbbbbbbbbbbbbbbbbbbbbbbbnn",
  "nbbbbbbbbbbbbbbsbsbbbbbbbbbbbbbbbb",
  ".nsssbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "..nsssssssbbbbbbbbbbbbbbbbbbbbbbbn",
  "...nnnaaaaaassssbbbbbbbbbbbbbbnnn.",
];
const fluke = [
  "nn...............nn",
  "nBnnn.........nnnBn",
  "nBsBBnn.....nnBBsBn",
  ".nBBBBBnn.nnBBBBBn.",
  ".nbBBBBBBnBBBBBbbn.",
  "..nnbbBBBBBBBbbnn..",
  "....nnnbBBBBnnn....",
  "......nBBBBbn......",
  ".....nBBBBbbn......",
  "....nBBBBbbn.......",
  "..nnBBBBbbbn.......",
  "nnBBBBbbbbbn.......",
  "BBBBbbbbbbbn.......",
];

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

function whale(dot: Pixel, t: number) {
  // 海面固定在第 0 行。背脊先下潜，尾柄随之翻起，再留下一圈浮沫。
  const rise = t > 0.8 ? ease((t - 0.8) / 0.2) : 1 - ease((t - 0.35) / 0.26);
  const tail = ease((t - 0.22) / 0.31) - ease((t - 0.56) / 0.22);
  const x = Math.round(-23 - 4 * Math.sin(turn * t));
  const y = -Math.round(rise * (11 + Math.sin(2 * turn * t)));
  const fin = Math.round(9 * rise + (13 - 9 * rise) * tail);
  const wave = Math.round(2 * Math.sin(3 * turn * t));
  dot(-19 + wave, 1, "#315e7544", 35, 2);
  dot(-12, 3, "#315e752b", 24);
  stamp(dot, x, y, back, false, 0);
  stamp(dot, x + 27, -fin, fluke, false, 0);

  // 喷气柱分成两束，散开的水珠按各自的抛物线回落。
  const breath = (t + 0.045) % 1;
  const jet = Math.round(
    13 * (ease(breath / 0.13) - ease((breath - 0.21) / 0.11)),
  );
  if (jet > 0) {
    dot(x + 10, y + 2 - jet, ink.a, 2, jet);
    dot(x + 10, y + 2 - jet, "#f0ffef", 1, jet);
    for (const side of [-1, 1]) {
      for (let i = 1; i <= Math.floor(jet / 2); i++) {
        const top = y + 2 - jet + Math.round((i - 4) ** 2 / 5);
        dot(x + 10 + side * i, top, ink.a, 2, 2);
        dot(x + 10 + side * i, top, "#f0ffef");
      }
    }
  }
  for (let i = 0; i < 14; i++) {
    const u = (breath - 0.1 - (i % 5) * 0.027) / 0.2;
    if (u < 0 || u > 1) continue;
    const dx = (i % 2 ? 1 : -1) * (3 + (5 + (i % 4)) * u);
    const dy = -11 - (i % 3) - 10 * u + 24 * u * u;
    dot(x + 10 + dx, y + dy, i % 3 ? ink.a : "#f8ffed", 1, 1 + (i % 2));
  }
  dot(x - 2, 0, ink.a, 9 + wave);
  dot(x + 9, 0, "#e7fff0", 11 - wave);
  dot(x + 23, 0, ink.a, 16 + wave);
  dot(x + 37, 1, "#e7fff0", 5);
  dot(x + 20 + wave, 3, "#c3f4deaa", 7);
}

// 鱼跃的三种姿态共用中心点，起跳和入水时只露出水线以上的部分。
const fish = [
  [
    "........nnn..",
    ".......nhwhn.",
    "......nOhnwn.",
    "....nnOOhhwn.",
    "....noOOhwn..",
    "....noOhwwn..",
    "....nOhhon...",
    "..n.nOwwn....",
    "..nonOnnn....",
    "..noOn.......",
    "..nOoon......",
    "...nnnn......",
  ],
  [
    "......nnn....",
    "n....noOnn...",
    "non.nnOOhhn..",
    "nOonOOhwhnhn.",
    ".nOOhhhhhwwn.",
    "nOonwwOowwn..",
    "non.nnnnnn...",
    "n............",
  ],
  [
    "...nnnn......",
    "..nOoon......",
    "..noOn.......",
    "..nonOnnn....",
    "..n.nOOon....",
    "....nwOOnn...",
    "....nwhoOOn..",
    "....nwwhOOn..",
    ".....nwwhnOn.",
    "......nwwhhn.",
    ".......nwwhn.",
    "........nnn..",
  ],
];
function fishJump(dot: Pixel, t: number) {
  const pass = (t * 4 + 0.34) % 4;
  const u = pass % 1;
  const direction = Math.floor(pass) % 2 ? -1 : 1;
  const x = direction * Math.round(34 * (u / 0.68 - 0.5));
  const y = Math.round(
    6 - (pass < 2 ? 23 : 19) * (1 - ((u - 0.34) / 0.34) ** 2),
  );
  if (u < 0.68) {
    const pose = fish[u < 0.23 ? 0 : u < 0.45 ? 1 : 2];
    dot(x - 5, 2, "#315e754d", 11, 2);
    stamp(dot, x - 6, y - pose.length / 2, pose, direction < 0, 0);
  }
  for (const start of [0, 0.56]) {
    const age = (u - start) / 0.44;
    if (age < 0 || age >= 1) continue;
    const center = (start ? 14 : -14) * direction;
    const radius = Math.round(2 + 9 * age);
    const foam = age < 0.6 ? ink.w : "#c6ece188";
    for (const side of [-1, 1]) {
      dot(center + side * radius - 2, 0, foam, 5);
      for (let i = 0; i < 3; i++) {
        const p = age * (1.5 + i * 0.4);
        if (p < 1)
          dot(
            center + side * (1 + p * (4 + 2 * i)),
            -(8 - i * 2) * 4 * p * (1 - p),
            i ? ink.a : ink.w,
            1,
            2,
          );
      }
    }
    dot(center - radius + 2, 2, foam, radius * 2 - 3);
  }
}

const sparrowBody = [
  "...kkkk.......",
  "..koOOhk......",
  "..khkkook.....",
  ".Okwnwhok.....",
  "OOkwwwoook....",
  "..kkwhkOokkk..",
  "..kfhwkooohk..",
  "...kwwhkkookk.",
  "....khwwhkkkkk",
  ".....kkkk.....",
];
function sparrow(dot: Pixel, t: number) {
  // 19 像素高的栅栏从格中心上方 12 像素开始，脚趾恰好搭在柱头上。
  const u = (t * 2 + 0.17) % 1;
  const hop = Math.max(0, 1 - ((u - 0.5) / 0.055) ** 2);
  const right = t >= 0.5 !== u > 0.5;
  const x = right ? -8 : -6;
  const y = -24 - Math.round(6 * hop);
  for (const foot of [-2, 1]) {
    dot(foot, y + 10, ink.k, 1, 2);
    dot(foot - 1, y + 11, ink.k, 3);
  }
  const nod = u > 0.72 && u < 0.8;
  const top = y + (nod ? 1 : 0);
  stamp(dot, x, top, sparrowBody, right);
  if (u > 0.23 && u < 0.26) dot(right ? 1 : -2, top + 3, ink.w);
  if (u > 0.32 && u < 0.45) {
    dot(right ? 5 : -6, top + 1, ink.O, 1, 2);
    dot(right ? 7 : -8, top, ink.o, 1, 2);
  }
}

const gullHead = [
  ".....nnnnn.",
  "....nwwwwwn",
  "....nwnwwwn",
  ".OOOhwwwwwn",
  "oooOowwwwwn",
  "....nwwwwan",
  "....nwwwwaa",
];
const gullBody = [
  ".nwwwwwaaaannnn...",
  "nwwwwwaassssssnnnn",
  "nwwwwasssssBBBnnnn",
  ".nwwwwaassBBnnnn..",
  "..nwwwwwwaan......",
  "...nnaaaann.......",
  ".....nnnn.........",
];
function gull(dot: Pixel, t: number) {
  const u = (3 * t) % 1;
  const x = 14 + Math.round(2 * (1 - Math.cos(turn * t)));
  dot(x - 1, 5, "#74475244", 16, 2);
  for (const foot of [5, 9]) {
    dot(x + foot, 2, ink.o, 1, 4);
    dot(x + foot - 2, 5, ink.O, 3);
  }
  const dip = Math.round(
    3 * (ease((u - 0.36) / 0.1) - ease((u - 0.52) / 0.14)),
  );
  stamp(dot, x, -4, gullBody);
  stamp(dot, x - 3 - dip, -10 + dip, gullHead);
  if (u > 0.78 && u < 0.83) dot(x + 3, -8, ink.w);
}

const sailboat = [
  "............k..............",
  "...........wk..............",
  "..........wwk.h............",
  ".........wwwk.hO...........",
  ".........wwak.hhO..........",
  "........wwwak.hhOO.........",
  ".......wwwwak.hwhOO........",
  "......wwwwwak.hwhhOO.......",
  ".....wwwwwwak.hhhhhOo......",
  ".....wwwwwwak.hhhhhOOo.....",
  "....wwwwwwwak.hhhhhOOo.....",
  "...wwwwwwwaak.hhhOOOooo....",
  "..aaaaaaaaask.oooooooooo...",
  "............k..............",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnn",
  ".nooooooOwwwwwwOoooooooook.",
  "..nkkkkkkkkkkkkkkkkkkkkkn..",
  "....nnnnnnnnnnnnnnnnnnn....",
];
function sail(dot: Pixel, t: number) {
  const x = Math.round(10 * Math.sin(turn * t));
  const y = Math.round(Math.sin(turn * 4 * t));
  dot(x - 11, 1, "#315e7555", 23, 2);
  stamp(dot, x - 13, y - sailboat.length, sailboat);
  const flap = Math.round(Math.sin(turn * 12 * t));
  dot(x - 1, y - 20, ink.k, 1, 3);
  dot(x, y - 20, ink.o, 4, 3);
  dot(x + 4, y - 19 + flap, ink.o, 2, 1);
  for (const side of [-1, 1]) {
    const wave = Math.round(Math.sin(turn * 5 * t) * 2);
    dot(x + side * (11 + wave) - 4, y, ink.a, 9);
    dot(x + side * (14 - wave) - 2, y + 1, ink.w, 4);
  }
  dot(x - 7, 3 + y, "#c6ece199", 14);
}

const bands = [
  "#eb9086",
  "#f6b578",
  "#ffe39b",
  "#aed6a1",
  "#91c6d3",
  "#bea6d0",
];
const cloud = [
  ".....wwww.....",
  "....wwwwww....",
  "..wwwwwwwwww..",
  ".wwwwwwwwwwwa.",
  "wwwwwwwwwwaaaa",
  ".aaaaaaaaaaas.",
  "...ssssssss...",
];
function rainbow(dot: Pixel, t: number) {
  const base = -40 + Math.round(Math.sin(turn * t));
  // 同一行内共用色带边界；中央留空，云朵只盖住拱脚。
  for (let dy = 0; dy <= 26; dy++) {
    let edge = Math.floor(Math.sqrt(26.4 ** 2 - dy ** 2));
    for (let i = 0; i < bands.length; i++) {
      const r = 24.4 - 2 * i;
      if (r < dy) {
        dot(-edge, base - dy, bands[i], 2 * edge + 1);
        break;
      }
      const inner = Math.floor(Math.sqrt(r * r - dy * dy));
      dot(-edge, base - dy, bands[i], edge - inner);
      dot(inner + 1, base - dy, bands[i], edge - inner);
      edge = inner;
    }
  }
  const drift = Math.round(2 * Math.sin(2 * turn * t));
  stamp(dot, -28 + drift, base - 4, cloud);
  stamp(dot, 14 - drift, base - 3, cloud, true);
  for (let i = 0; i < 3; i++) {
    const pulse = Math.cos(turn * (3 * t + i / 3));
    if (pulse > 0)
      star(
        dot,
        (i - 1) * 24,
        base - (i === 1 ? 21 : 15),
        Math.round(pulse * 2),
      );
  }
}

function fireflies(dot: Pixel, t: number) {
  for (let i = 0; i < 13; i++) {
    const a = turn * t + i * 2.4;
    const x = Math.round(
      20 * Math.cos(i * 2.4) + 6 * Math.sin(a) + 2 * Math.sin(a * 3),
    );
    const y = Math.round(
      -16 + 13 * Math.sin(i * 1.7 + 0.8) + 5 * Math.cos(a * 2),
    );
    const glow = Math.cos((3 + (i % 3)) * turn * t + i * 1.8);
    if (glow < -0.65) continue;
    if (glow > 0.5) {
      dot(x - 3, y - 2, "#fff18324", 7, 5);
      dot(x - 2, y - 3, "#fff18324", 5, 7);
      dot(x - 1, y - 1, "#ffdf6977", 3, 3);
    }
    dot(x, y, glow > 0 ? "#fffbb2" : "#d2e577ad", glow > 0.8 ? 2 : 1);
  }
}

function meteor(dot: Pixel, t: number) {
  for (let i = 0; i < 8; i++) {
    const pulse = Math.cos(turn * t * 3 + i * 1.8);
    const x = i * 10 - 35,
      y = -42 - ((i * 13) % 24);
    if (pulse > 0.85) star(dot, x, y, 1, "#c4dfeb");
    else dot(x, y, pulse > 0 ? "#fdf3c9ba" : "#c4dfeb73");
  }
  // 三次掠过，星核熄灭后尾迹继续缩短；跨周期的第一颗在首帧已划到中央。
  const pass = (3 * t + 0.32) % 3;
  const u = pass % 1;
  const lane = Math.floor(pass);
  const head = Math.floor(u * 128);
  for (let i = Math.max(0, head - 27); i < Math.min(77, head); i++) {
    const x = 38 - i,
      y = -69 + 3 * lane + Math.floor(i / 3);
    const lag = head - i;
    dot(x, y, lag > 18 ? "#b9d9f080" : lag > 9 ? "#ffe4aaba" : "#fff2bb");
    if (lag < 13) dot(x, y - 1, "#f4b79099");
    if (lag > 9 && i % 7 === 0) dot(x, y + 2, "#ffe6bdac");
  }
  if (head <= 76) {
    const x = 38 - head,
      y = -69 + 3 * lane + Math.floor(head / 3);
    dot(x - 2, y - 2, "#ffcd793b", 5, 5);
    star(dot, x, y, 3);
  }
}

const shell = [
  ".....pppppp.....",
  "..pppwwffwwppp..",
  ".pwwfPwfPwPawwp.",
  ".pfPafPfPfvfPfp.",
  "pwPPwfPwfPfwPPwp",
  "pfPrPafPPfavrvfp",
  "pPvPrwfPfwrPvPvp",
  ".pPvPffPffPvPap.",
  "..pPvPfPfPvPap..",
  "...pvvPwfPvap...",
  "....prPffPrp....",
  "...pfPwwaaPvp...",
  "...prrPPvvrrp...",
  "....pppppppp....",
];
function rareShell(dot: Pixel, t: number) {
  dot(-6, 4, "#74475255", 12, 3);
  stamp(dot, -8, -8, shell);
  const gleam = (t * 4 + 0.22) % 1;
  const column = Math.floor(gleam * 34) - 5;
  for (let j = 2; j < 11; j++) {
    const i = column - Math.floor(j / 2);
    if (i >= 0 && i < shell[j].length && "Pfvra".includes(shell[j][i]))
      dot(i - 8, j - 8, "#fffdf1c9");
  }
  if (gleam < 0.5) star(dot, 6, -8, Math.round(3 * Math.sin(turn * gleam)));
  else star(dot, -7, -3, Math.round(-2 * Math.sin(turn * gleam)), "#d6ffef");
}

const leaves = [
  ["...gggggg", ".ggLLyyLg", ".gLyyllg.", "ggyLlgg..", "k.ggg...."],
  [".....ggg.", "...ggLyg.", "..gLLylg.", ".gLylgg..", "kgggg...."],
  [".........", ".........", "...gggggg", "kggyyLgg.", "..gggg..."],
];
function leaf(dot: Pixel, t: number) {
  // 摆幅逐渐收小，落到头顶后停留，下一阵风再将它卷起。
  const fall = Math.min(1, t / 0.55);
  const lift = ease((t - 0.84) / 0.16);
  const height = 1 - fall + lift;
  const x = Math.round(
    17 * Math.cos(turn * 2.25 * fall) * (1 - fall) + 17 * lift,
  );
  const y = -29 - Math.round(height * (32 + 3 * Math.sin(turn * 4 * fall)));
  const frame = Math.floor((fall * 3 + lift) * 8) % 8;
  const rows = leaves[[0, 1, 2, 1, 0, 1, 2, 1][frame]];
  stamp(dot, x - 4, y - 4, rows, frame >= 3 && frame <= 5);
}

export function drawEncounter(
  c: CanvasRenderingContext2D,
  kind: string,
  x: number,
  y: number,
  ms: number,
): void {
  const t = (ms % encounterLoopMs) / encounterLoopMs;
  const dot: Pixel = (dx, dy, color, w = 1, h = 1) => {
    c.fillStyle = color;
    c.fillRect(x + Math.round(dx), y + Math.round(dy), w, h);
  };
  c.save();
  try {
    switch (kind) {
      case "butterfly":
        return butterfly(dot, t);
      case "whale":
        return whale(dot, t);
      case "fish_jump":
        return fishJump(dot, t);
      case "sparrow":
        return sparrow(dot, t);
      case "gull":
        return gull(dot, t);
      case "sail":
        return sail(dot, t);
      case "rainbow":
        return rainbow(dot, t);
      case "fireflies":
        return fireflies(dot, t);
      case "meteor":
        return meteor(dot, t);
      case "rare_shell":
        return rareShell(dot, t);
      case "leaf":
        return leaf(dot, t);
    }
  } finally {
    c.restore();
  }
}
