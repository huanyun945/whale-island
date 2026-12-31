// Local pixel coordinates start at the top left. The last row is the contact line.
const colors: Record<string, string> = {
  k: "#342e40",
  K: "#533443",
  d: "#704137",
  b: "#995438",
  o: "#c57844",
  h: "#e7a559",
  H: "#ffd489",
  C: "#fff1bd",
  W: "#fffbee",
  r: "#9d3940",
  R: "#db4940",
  e: "#fa7450",
  P: "#ffafa0",
  p: "#ef6780",
  g: "#1d5144",
  G: "#22705a",
  j: "#369162",
  l: "#75b94c",
  L: "#bbdb59",
  t: "#195466",
  T: "#14848c",
  u: "#2fb5ae",
  U: "#70e4c9",
  A: "#b3fae5",
  n: "#374660",
  N: "#536884",
  s: "#8294aa",
  S: "#b3cad2",
  w: "#deebdf",
  y: "#ffbf38",
  Y: "#ffe675",
  f: "#ffcc93",
  F: "#e99870",
  a: "#663c54",
  v: "#9264b4",
  V: "#d49cfa",
  m: "#475439",
  z: "#704e3e",
};

type Box = [number, number, number, number];
type Picture = Map<string, Box[]>;
const pictures = new Map<string, Picture>();

// Bake overlapping blocks into plain, non-overlapping pixel runs once, without a DOM.
function paint(
  name: string,
  width: number,
  height: number,
  draw: (p: Pen) => void,
) {
  const pen = new Pen(width, height);
  draw(pen);
  const picture: Picture = new Map();
  pen.pixels.forEach((row, y) => {
    for (let x = 0; x < width;) {
      const ink = row[x];
      let end = x + 1;
      while (end < width && row[end] === ink) end++;
      if (ink) {
        let boxes = picture.get(ink);
        if (!boxes) picture.set(ink, (boxes = []));
        boxes.push([x - (width >> 1), y + 7 - height, end - x, 1]);
      }
      x = end;
    }
  });
  pictures.set(name, picture);
}

class Pen {
  pixels: string[][];
  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.pixels = Array.from({ length: height }, () =>
      Array<string>(width).fill(""),
    );
  }
  box = (x: number, y: number, w: number, h: number, ink: string) => {
    for (let i = y; i < y + h; i++)
      this.pixels[i].fill(colors[ink] ?? ink, x, x + w);
  };
  dot = (x: number, y: number, ink: string) => this.box(x, y, 1, 1, ink);
  shade = (w: number, h = 3) => {
    const x = (this.width - w) >> 1,
      y = this.height - h;
    this.box(x + 2, y, w - 4, h, "#193b4044");
    this.box(x, y + 1, w, h - 2, "#193b4044");
    this.box(x + 3, y + 1, w - 6, h - 2, "#17323e65");
  };
  // A stamp's optional keyline follows its silhouette, including the gaps between leaves.
  stamp = (x: number, y: number, rows: string[], edge?: string) => {
    if (edge)
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++)
          if (row[i] !== ".") {
            this.box(x + i - 1, y + j, 3, 1, edge);
            this.box(x + i, y + j - 1, 1, 3, edge);
          }
      });
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] !== ".") this.dot(x + i, y + j, row[i]);
    });
  };
}

// The cottage: fired clay pantiles, timber braces, a sea-green door and two window gardens.
paint("house", 80, 68, ({ box: b, dot: d, stamp, shade }) => {
  shade(78, 6);
  b(5, 28, 70, 36, "K");
  b(6, 30, 68, 32, "#be8970");
  b(7, 34, 66, 24, "#ffdf9e");
  b(8, 35, 61, 22, "#ffebba");
  for (let y = 38; y <= 56; y += 4) {
    b(7, y, 66, 1, "#e9b77a");
    b(9, y + 1, 59, 1, "C");
  }
  for (let x = 6; x < 74; x += 8) {
    b(x, 59, Math.min(7, 74 - x), 3, "#887584");
    b(x, 59, Math.min(6, 74 - x), 2, "#c2ac99");
    b(x + 1, 59, 3, 1, "#edd2ab");
  }
  b(6, 56, 68, 3, "d");
  b(7, 56, 66, 1, "o");
  for (const x of [6, 29, 47, 70]) {
    b(x, 31, 4, 28, "d");
    b(x + 1, 35, 2, 22, "b");
    b(x + 1, 36, 1, 19, "o");
    b(x, 53, 4, 1, "d");
    d(x + 2, 55, "h");
  }
  for (const x of [13, 54]) {
    b(x - 1, 37, 15, 15, "#d39559");
    b(x, 36, 13, 15, "K");
    b(x + 1, 37, 11, 13, "o");
    b(x + 2, 38, 9, 11, "t");
    b(x + 2, 39, 9, 10, "#52a4b6");
    b(x + 2, 44, 9, 5, "#86d6d3");
    for (let i = 0; i < 6; i++) b(x + 2 + i, 44 - i, 2, 1, "A");
    b(x + 8, 45, 2, 1, "W");
    d(x + 7, 46, "W");
    b(x + 6, 38, 1, 11, "d");
    b(x + 2, 43, 9, 1, "d");
    b(x - 1, 35, 15, 2, "d");
    b(x, 35, 13, 1, "h");
    b(x - 1, 51, 15, 4, "d");
    b(x, 52, 13, 2, "b");
    b(x, 52, 11, 1, "e");
    stamp(x - 2, 47, [
      "..p.....L...C....",
      ".pYp.L.eee.CyC.L.",
      "j.P.gj.eYeG.C.jjG",
      ".jGjlGjGejlGjjGG.",
      "..GGgggGgGGgggG..",
    ]);
  }
  // Arched doorway, brass porthole and shallow stone steps.
  b(32, 39, 16, 24, "K");
  b(34, 37, 12, 3, "K");
  b(36, 36, 8, 2, "K");
  b(33, 40, 14, 22, "b");
  b(35, 38, 10, 3, "o");
  b(34, 41, 12, 21, "t");
  b(36, 39, 8, 3, "t");
  b(35, 42, 10, 19, "T");
  b(36, 41, 8, 1, "u");
  for (const x of [35, 38, 41, 44]) b(x, 43, 1, 17, "#31a298");
  stamp(
    36,
    42,
    [
      "..HHHH..",
      ".HCCCCy.",
      "HCtNNtHy",
      "HCNAUtHy",
      "HytUutHo",
      "oyttttyb",
      ".oyyyyb.",
      "..bbbb..",
    ],
    "t",
  );
  b(42, 53, 3, 3, "t");
  b(42, 53, 2, 2, "y");
  d(42, 53, "C");
  b(30, 62, 20, 3, "K");
  b(31, 62, 18, 2, "#d1aca0");
  b(32, 62, 15, 1, "C");
  b(28, 64, 24, 3, "K");
  b(29, 64, 22, 2, "#a88780");
  b(30, 64, 20, 1, "#f3d5b0");
  // Chimney with alternating masonry.
  b(55, 3, 11, 16, "K");
  b(56, 4, 9, 12, "r");
  b(56, 5, 6, 10, "o");
  b(56, 8, 9, 1, "d");
  b(60, 5, 1, 3, "d");
  b(58, 9, 1, 3, "d");
  b(53, 0, 15, 5, "K");
  b(54, 1, 13, 2, "b");
  b(54, 1, 10, 1, "H");
  // The eaves cast a stepped shadow across the front.
  b(5, 29, 70, 6, "d");
  b(7, 34, 66, 1, "b");
  for (let i = 0; i < 7; i++) {
    const x = 12 - i * 2,
      y = 5 + i * 4,
      w = 80 - 2 * x;
    b(x, y, w, 5, "K");
    b(x + 1, y + 1, w - 2, 3, i < 4 ? "e" : "R");
    b(x + 1, y + 3, w - 2, 1, "r");
    for (let j = x + 2; j < 79 - x - 3; j += 6) {
      b(j, y + 1, 1, 3, "r");
      b(j + 1, y + 1, 2, 1, i < 4 ? "#ffab68" : "e");
      b(j + 2, y + 3, 3, 1, (i + j) % 3 ? "R" : "#c33c39");
      d(j + 1, y + 2, "e");
    }
    b(x + 1, y + 1, 1, 3, "H");
  }
  b(11, 4, 58, 4, "K");
  b(12, 5, 56, 2, "R");
  b(13, 5, 53, 1, "#ffb562");
  for (let i = 15; i < 68; i += 7) b(i, 5, 1, 2, "r");
  // Projecting gable with scalloped trim and a tiny round attic light.
  for (let i = 0; i < 11; i++) {
    const l = 38 - 2 * i,
      y = 10 + 2 * i;
    b(l, y, 80 - l * 2, 5, "K");
    b(l + 1, y + 1, 78 - l * 2, 3, "r");
    b(l + 1, y + 1, 2, 2, "e");
    b(77 - l, y + 1, 2, 2, "R");
    if (i >= 2) {
      b(l + 4, y + 1, 72 - 2 * l, 3, "o");
      b(l + 5, y + 1, 70 - 2 * l, 2, "H");
    }
  }
  b(21, 33, 38, 2, "d");
  b(23, 33, 34, 1, "h");
  stamp(34, 19, [
    "...dddddd...",
    "..dHHHHHHd..",
    ".dHCttttHHd.",
    "dHCtUUtbNthd",
    "dHtUAAtNNttd",
    "dHtAuutttttd",
    "dHbbbbbbbbod",
    "dHtUUutTTtod",
    "dhtUuutTTtod",
    ".dhttttttod.",
    "..dooooood..",
    "...dddddd...",
  ]);
  stamp(
    27,
    38,
    ["..d..", ".ddd.", "ddddd", ".yCy.", ".yWy.", ".hyh.", ".ddd."],
    "K",
  );
  stamp(5, 34, [
    "GgGjlGg",
    "lGLGj..",
    "Ggj.L..",
    ".Glj...",
    "jGg....",
    ".Gl....",
    "..G....",
  ]);
});

// Lantern room, iron gallery, tapered whitewashed masonry and red daymarks.
paint("tower", 48, 90, ({ box: b, dot: d, stamp, shade }) => {
  shade(48, 6);
  b(4, 81, 40, 7, "n");
  b(5, 82, 38, 4, "s");
  b(6, 82, 31, 2, "S");
  for (let i = 0; i < 9; i++) {
    const x = 13 - i,
      y = 29 + i * 6,
      red = i === 1 || i === 2 || i === 5 || i === 6;
    b(x, y, 48 - x * 2, 6, "n");
    b(x + 1, y, 46 - x * 2, 6, red ? "r" : "s");
    b(x + 2, y, 41 - x * 2, 6, red ? "R" : "w");
    b(x + 3, y, 36 - x * 2, 6, red ? "e" : "W");
    b(x + 3, y, 2, 6, red ? "#ff9d65" : "#fff7cf");
    if (i % 2) {
      b(x + 5, y + 2, 3, 1, red ? "R" : "S");
      b(x + 3, y + 3, 2, 1, red ? "R" : "S");
    } else b(40 - x, y + 4, 3, 1, red ? "r" : "S");
  }
  for (const y of [38, 51, 64]) {
    stamp(21, y, [
      ".nnnn.",
      "nSsSsn",
      "nNAutn",
      "nNuutn",
      "nNTttn",
      "nNtttn",
      "nnnnnn",
    ]);
    b(20, y + 6, 8, 1, "n");
    b(21, y + 6, 5, 1, "S");
  }
  b(16, 74, 16, 11, "n");
  b(18, 72, 12, 3, "n");
  b(19, 73, 10, 11, "b");
  b(17, 75, 14, 9, "o");
  b(19, 75, 10, 9, "t");
  b(20, 76, 8, 8, "T");
  for (let x = 20; x < 28; x += 3) b(x, 76, 1, 8, "u");
  b(26, 79, 2, 2, "y");
  d(26, 79, "C");
  b(14, 84, 20, 4, "n");
  b(15, 84, 18, 1, "W");
  b(13, 86, 22, 2, "N");
  b(14, 86, 20, 1, "S");
  b(9, 28, 30, 4, "n");
  b(11, 31, 26, 2, "N");
  b(13, 33, 22, 1, "s");
  b(12, 14, 24, 14, "n");
  b(13, 15, 22, 11, "o");
  b(14, 16, 20, 9, "y");
  b(17, 16, 12, 8, "Y");
  b(20, 16, 7, 8, "C");
  b(21, 17, 5, 6, "W");
  for (const x of [17, 29]) {
    b(x, 15, 2, 11, "n");
    b(x, 16, 1, 8, "N");
  }
  for (const x of [13, 31]) {
    b(x, 18, 3, 1, "C");
    d(x, 19, "C");
  }
  b(23, 0, 2, 9, "n");
  b(25, 1, 7, 3, "R");
  b(25, 1, 5, 1, "e");
  b(32, 2, 3, 1, "r");
  for (let i = 0; i < 5; i++) {
    const x = 21 - 3 * i,
      y = 5 + 2 * i;
    b(x, y, 48 - 2 * x, 3, "n");
    b(x + 1, y + 1, 46 - 2 * x, 2, "r");
    b(x + 1, y + 1, 25 - x, 2, "R");
    b(x + 2, y + 1, 3, 1, "e");
  }
  b(8, 14, 32, 2, "n");
  b(10, 14, 22, 1, "e");
  for (let x = 6; x <= 42; x += 4) b(x, 22, 1, 6, "n");
  b(6, 22, 37, 1, "n");
  b(5, 27, 38, 3, "n");
  b(6, 27, 36, 1, "S");
  b(8, 28, 28, 1, "N");
});

function trunk(p: Pen, x: number, y: number) {
  p.stamp(
    x,
    y,
    [
      "bbo.......bbd",
      ".boo.....obd.",
      "..boo.bobbd..",
      "...bhhobbd...",
      "...bohobbd...",
      "....ohobd....",
      "....oobbd....",
      "....ohbbd....",
      "...bohobd....",
      "...ohhobbd...",
      "..bohobdobd..",
      ".boobbd.dbbo.",
      "bbbd.......bd",
    ],
    "K",
  );
}

// Overlapping clusters with a cool underside and warm sunlit broken edges.
function leaves(p: Pen, x: number, y: number, tone: number) {
  const [dark, mid, light, glint] = [
    ["#18594d", "#267455", "#429452", "#7dbb54"],
    ["#216c52", "#40954c", "#72b841", "#acda58"],
    ["#458e43", "#7dbc41", "#b4d84c", "#e0ed78"],
  ][tone];
  const { box: b, dot: d } = p;
  const profile = [4, 2, 1, 1, 0, 0, 0, 0, 1, 1, 3, 5];
  profile.forEach((a, i) => b(x + a, y + i, 14 - a * 2, 1, "g"));
  profile
    .slice(1, -1)
    .forEach((a, i) => b(x + a + 1, y + 1 + i, 12 - a * 2, 1, dark));
  b(x + 3, y + 1, 7, 7, mid);
  b(x + 1, y + 4, 11, 3, mid);
  b(x + 2, y + 2, 9, 4, mid);
  b(x + 4, y + 1, 4, 4, light);
  b(x + 2, y + 3, 4, 2, light);
  b(x + 7, y + 2, 3, 2, light);
  b(x + 4, y + 1, 3, 1, glint);
  d(x + 3, y + 2, glint);
  b(x + 1, y + 5, 2, 1, light);
  b(x + 6, y + 6, 2, 1, light);
  d(x + 8, y + 5, light);
  d(x + 10, y + 7, mid);
  b(x + 4, y + 7, 2, 2, mid);
  d(x + 2, y + 8, mid);
  b(x + 8, y + 8, 2, 1, mid);
}

paint("tree", 38, 46, (p) => {
  p.shade(32, 6);
  trunk(p, 12, 31);
  for (const [x, y, t] of [
    [5, 20, 0],
    [17, 21, 0],
    [1, 15, 0],
    [24, 14, 0],
    [12, 23, 0],
    [10, 12, 0],
    [3, 8, 1],
    [20, 7, 1],
    [0, 13, 1],
    [21, 16, 1],
    [9, 16, 1],
    [13, 8, 1],
    [16, 2, 1],
    [7, 3, 2],
    [11, 0, 2],
    [5, 10, 2],
    [15, 11, 2],
  ])
    leaves(p, x, y, t);
  p.stamp(8, 22, [
    ".h....L.......h..",
    "hYe..L.......hYe.",
    ".ed...........ed.",
  ]);
  p.stamp(14, 12, [".h.........L.", "hYe.......L..", ".ed.........."]);
});

paint("bush", 22, 17, (p) => {
  p.shade(22);
  leaves(p, 0, 4, 0);
  leaves(p, 8, 4, 1);
  leaves(p, 3, 0, 1);
  p.stamp(3, 6, [
    "..L......P....",
    ".Pr.....PRr...",
    "PRr......r..P.",
    ".r.........PRr",
    "......L.....r.",
  ]);
});

paint("pine", 30, 50, (p) => {
  p.shade(26, 5);
  trunk(p, 8, 35);
  const { box: b, dot: d } = p;
  for (const [top, radius] of [
    [18, 15],
    [10, 13],
    [5, 10],
    [0, 8],
  ]) {
    for (let i = 0; i < radius; i++) {
      const x = 14 - i,
        y = top + i + Math.floor(i / 3);
      b(x, y, 30 - 2 * x, 3, "t");
      if (i === 0) continue;
      b(x + 1, y + 1, 28 - 2 * x, 2, "#19665b");
      b(x + 1, y + 1, i + (i >> 1), 2, "#288365");
      b(x + 1, y + 1, i, 2, "#43a56a");
      if (i % 3 !== 0) b(x + 1, y + 1, 2, 1, "#80c562");
    }
    const base = top + radius - 1 + Math.floor((radius - 1) / 3);
    for (let i = 16 - radius; i < 14 + radius; i += 4) {
      const y = base + (i > 9 && i < 19 ? 2 : 0);
      b(i, y, 3, 3, "t");
      b(i + 1, y + 3, 2, 1, "t");
      b(i, y, 2, 2, i < 14 ? "j" : "G");
      d(i, y, i < 14 ? "l" : "j");
    }
    for (let i = 3; i < radius - 1; i += 3) {
      const y = top + 2 + i + Math.floor(i / 3);
      b(14 - i, y, 2, 1, "#9bd573");
      d(16 - i, y - 1, "#9bd573");
      b(14, y + 1, 2, 1, "j");
      d(15, y, "#70be72");
      d(14 + i, y, "j");
    }
  }
});

paint("rock", 20, 16, (p) => {
  p.shade(20, 4);
  p.stamp(
    1,
    1,
    [
      "......SSSSSS......",
      "....SSwwwwwSS.....",
      "...SwwWWWwwSSs....",
      "..SwwwwwwSSSsss...",
      "..SwwSSSSSsssssN..",
      ".SSSSssSSsssssNN..",
      ".SSsssssssssNNNNN.",
      "SSssssssssNNNsNNN.",
      "SsssssssssNNNNNNNN",
      "sssssssNNNNNNNnNNN",
      "sssNNNNNNNnnnnnnNN",
      ".NNNNNnnnnnnnnnnN.",
      "...nnnnnnnnnnnn...",
    ],
    "n",
  );
  p.stamp(3, 4, ["....N...", "...s....", ".ss.....", "s....ss.", "....s..."]);
});

paint("fence", 16, 19, ({ box: b, dot: d, shade }) => {
  shade(16);
  for (const y of [4, 11]) {
    b(0, y, 16, 5, "d");
    b(0, y + 1, 16, 3, "o");
    b(0, y + 1, 16, 1, "H");
    b(1, y + 2, 3, 1, "h");
    b(12, y + 3, 3, 1, "b");
  }
  b(5, 2, 6, 16, "K");
  b(6, 1, 4, 16, "o");
  b(6, 2, 2, 14, "h");
  b(7, 0, 2, 1, "d");
  b(6, 2, 4, 1, "H");
  b(6, 3, 1, 11, "H");
  b(9, 3, 1, 14, "b");
  d(7, 6, "d");
  d(7, 13, "d");
});

paint("sign", 18, 20, (p) => {
  p.shade(12);
  p.box(7, 0, 4, 19, "d");
  p.box(8, 1, 2, 17, "o");
  p.box(8, 11, 1, 5, "h");
  p.stamp(
    1,
    2,
    [
      "HHHHHHHHHHHH....",
      "Hhhhhhhhhhhho...",
      "hohhhhhhdhhhho..",
      "hhhhhhohddhhhoo.",
      "hhdddddddddhhhob",
      "ohhhhhhhddhhhoo.",
      "ohhhhohhdhhhho..",
      "oohhhooooooob...",
      "bbbbbbbbbbbb....",
    ],
    "K",
  );
});

// The traveler's shoes stay on the same baseline; the satchel and near sleeve swing in opposition.
for (let step = 0; step < 3; step++) {
  paint(`player${step}`, 18, 27, ({ box: b, stamp }) => {
    for (const side of [0, 1]) {
      const lifted = step === side + 1;
      const x = (side ? 10 : 5) + (lifted ? (side ? 1 : -1) : 0);
      b(x, 21, 3, 5, "k");
      b(x + 1, 22, 1, 3, "f");
      b(x - (side ? 0 : 1), lifted ? 23 : 24, 4, 3, "k");
      b(x, lifted ? 24 : 25, 2, 1, "o");
    }
    const dy = step ? 0 : 1;
    stamp(
      2,
      14 + dy,
      [
        ".ob....tt..bo.",
        "hob..uCCuu.ohb",
        "hybouUUuUTuoob",
        "obbTuTuyTUTTbb",
        ".buTuutuTuuTb.",
        "..tuuUtuuTuT..",
        "...uUuutuuT...",
        "..uUUuuutuTT..",
        "..UAAUUUUUUT..",
      ],
      "k",
    );
    stamp(2, 18 + (step === 2 ? 0 : 1), ["uU.", "uT.", "ff.", ".F."], "k");
    stamp(14, 18 + (step === 1 ? 0 : 1), ["Uu", "Tu", "ff", "F."], "k");
    stamp(
      2,
      6 + dy,
      [
        "..KKKKKKKKKK..",
        ".KaKKKKKKKKKK.",
        ".KKaKKKKKKKaK.",
        "KKKKKKKKKKKKKK",
        "KKKFfKKFffFKKK",
        "KKFfffffffCfKK",
        "KFffkkffffkkfK",
        "KfffkkffffkkfF",
        "KKFPffFFFFffPF",
        ".Kaffffddffff.",
        "..K.Fffffff.K.",
      ],
      "k",
    );
    stamp(
      1,
      1 + dy,
      [
        ".....HHHHHH.....",
        "....HCCCHHHh....",
        "...HCHHHHhhhH...",
        "...HHhHHhHhho...",
        "...tTuuuTTTTT...",
        ".HHHHHHHHHHHHHh.",
        "HCCCHHHHhHHhHhho",
        ".ohhhhhhhhhhhho.",
      ],
      "k",
    );
    stamp(12, 3 + dy, ["..W.", ".WyW", "G.W.", ".j.."]);
  });
}

// Inventory silhouettes are also the ground sprites. Each dot represents transparent air.
function item(name: string, rows: string[], edge = "k") {
  const width = Math.max(...rows.map((row) => row.length)) + 2;
  paint(name, width, rows.length + 3, (p) => {
    p.shade(Math.max(7, width - 2));
    p.stamp(1, 1, rows, edge);
  });
}

item(
  "chair",
  [
    ".HHHHHHHHHH.",
    ".hoooooooob.",
    ".hb.h..h.ob.",
    ".hb.h..h.ob.",
    ".hb.h..h.ob.",
    ".hoooooooob.",
    ".hb......ob.",
    ".HHHHHHHHHh.",
    "Hhhhhhhhhhhb",
    "hooooooooobb",
    "bbbbbbbbbbbb",
    ".hb......ob.",
    ".ob......bb.",
    ".db......bd.",
  ],
  "K",
);
item(
  "table",
  [
    "..HHHHHHHHHH..",
    ".Hhhhhhhhhhho.",
    ".obbbbbbbbbbo.",
    "HHHHHHHHHHHHhh",
    "hhohhhhhhohhho",
    "ooooooooooooob",
    "bbbbbbbbbbbbbd",
    ".hb.ob..ob.hb.",
    ".hb.bb..bb.ob.",
    ".ob........bb.",
    ".bb........bd.",
  ],
  "K",
);
item("pot", [
  ".....W........",
  "....WyW...p...",
  "..j..W...pYp..",
  ".Llj.G.j..p...",
  "..jGjGjG.GlL..",
  "....jGjGjG....",
  "...dddddddd...",
  "..eHHHHHHheo..",
  "..Rrrrrrrrrr..",
  "...Reeeeoor...",
  "...Reheeoob...",
  "....Reeeor....",
  "....rrrrrr....",
]);
item("lamp", [
  ".....h....",
  "....oyb...",
  "...NNsNN..",
  "..NsSNNnn.",
  ".NsSSsNNnn",
  "..nyyyyyn.",
  "..nYCCYyn.",
  "..nCWWCYn.",
  "..nYCCYyn.",
  "..NNNNNnn.",
  "...nssnn..",
  "....NsN...",
  "....NsN...",
  "....NsN...",
  "....NsN...",
  "...nssnn..",
  "..NsSSsNn.",
]);
item(
  "branch",
  [
    "..........h...",
    ".........hob..",
    "...L....hob...",
    "...jl..hob....",
    "....G.ohb.....",
    "....bohbbohhh.",
    "....hoobbbbbbo",
    "...hoob.......",
    "..hob.........",
    ".Hob..........",
    "CHb...........",
    "hb............",
  ],
  "K",
);
item(
  "mushroom",
  [
    "....eeee....",
    "...eCWeee...",
    "..eCWWeRRe..",
    ".eeeeeRRCCR.",
    ".eReRRRRRCR.",
    "eCRRRRCRRRRr",
    "RRRRrRRRrrrr",
    ".rrrddddrrr.",
    "....CWHh....",
    "....CWHh....",
    "...CWWWHh...",
    "...HHHHhh...",
  ],
  "K",
);
item(
  "berry",
  [
    "..LLl....ll..",
    "...LLj.GLLl..",
    "....jjGjG....",
    "...peeGppp...",
    "..pWPprpWPe..",
    ".ePPprreRRRr.",
    ".pRrrppRrrra.",
    "..rreWPprra..",
    "...epPPRra...",
    "...pRRRRra...",
    "....rrrra....",
    ".....aa......",
  ],
  "K",
);
item(
  "flower",
  [
    ".....PP.....",
    "....PWWP....",
    ".PWPWWWPWP..",
    "PWWPPYYPWWP.",
    ".PPPyYYyPP..",
    "...PWyyWP...",
    "..PWWPPWWP..",
    "...PPGjPP...",
    ".....Gj..LLl",
    ".Llj.Gj.llj.",
    "..lljGjGj...",
    "...jGGG.....",
    ".....G......",
  ],
  "g",
);
item(
  "shell",
  [
    ".....WWWW.....",
    "..WWWPCCPWWW..",
    ".WPPWPHHPWPPW.",
    "WCWPCPHHPChWCW",
    "WPhWPPHHPPCoPW",
    "CPhhWPCCPWoohC",
    ".CPhWPCCPWohC.",
    "..CPoWPPWohC..",
    "...CHoPPohC...",
    "....PPCCPP....",
    "...WCCCCCCW...",
    "...PPeeeePP...",
  ],
  "a",
);
item(
  "wood",
  [
    "........HHho..",
    "......Hhoobo..",
    "....Hhoooobbb.",
    "..CHhoobbbbd..",
    ".HCCohbd..Hho.",
    ".HoHob..Hhoobb",
    ".oohb.Hhoooobb",
    "....Hhooobbbbd",
    "..HCHoobbbbd..",
    ".HCCChbbbd....",
    "HChohhbd......",
    "oHhChob.......",
    ".oohob........",
  ],
  "K",
);
item(
  "glass",
  [
    ".......W....",
    "......WAU...",
    "..AA.WAUU...",
    ".AWAAWUuT...",
    ".WAUAWUuT...",
    "..AUAAUuT.A.",
    "...AUWAUuAU.",
    "..WAUAWUuUu.",
    ".WAUuUAAuuT.",
    "AUuuTuUUuT..",
    ".uTTTuuuT...",
    "....TTTT....",
  ],
  "t",
);
item(
  "stone",
  [
    ".....wwwS....",
    "...wwWWwSS...",
    "..wwWWWSSSs..",
    ".wwwwSSSsssN.",
    ".wSSSSsssssN.",
    "SSSSSssssNNNN",
    "SSsssssNNNNNN",
    "sssssNNNNNnnn",
    ".NNNNNNnnnnn.",
    "..nnnnnnnn...",
  ],
  "k",
);
item("rod", [
  "...........HH.",
  "..........Hh.S",
  ".........ho..S",
  "........ho...S",
  ".......ho....S",
  "......ho.....S",
  ".....ho......S",
  "....ho.......W",
  "...ho.......WR",
  "..dtoNs.....RR",
  "..boNsS......n",
  ".bo.NN........",
  "hb............",
  "b.............",
]);

// The three catches differ in body proportions, fin silhouettes and scale patterns.
item(
  "silver",
  [
    "......s.......",
    ".....sSs......",
    "...SsSSSSs...S",
    "..SAwwwwwSssSS",
    ".SWWSSwwwSsSSs",
    "wwkwwSwSwSSSs.",
    "SwwwwwwwwwwwS.",
    ".SwwwWWwwwSssS",
    "...SSSSSSs..sS",
    "......sS.....s",
  ],
  "n",
);
item("bass", [
  ".....g.g......",
  "....Gljljg....",
  "...gGjjGGGg..j",
  ".jLLLjlLjjjGjG",
  "jlWlGjjGjGjjjG",
  "LlkljGGGGGGGg.",
  "LLLljjjjljjjG.",
  ".hHHLHHHLLGjGG",
  "HCCCCCCCHH..Gj",
  "..HHHjlh.....G",
  ".....Gj.......",
]);
item(
  "bream",
  [
    "......e.......",
    "....eeRe......",
    "...ePPPeR.....",
    "..ePCCPPeR...e",
    ".pPCPWPeeRe.ee",
    "ePWPPeepReeeRR",
    "PPkPePeePeRRr.",
    "hPPPeRReeeeer.",
    ".PCPPeePPeReRR",
    "..PCCCCPPR..Re",
    "...ePPPeR....e",
    "....eRR.......",
    ".....R........",
  ],
  "K",
);

import { drawTraveler } from "./traveler";

export function sprite(
  c: CanvasRenderingContext2D,
  key: string,
  x: number,
  y: number,
  frame = 0,
): void {
  if (key === "player") return drawTraveler(c, x, y, frame);
  const picture = pictures.get(
    key === "strawHat"
      ? `player${frame === 1 || frame === 2 ? frame : 0}`
      : key,
  );
  if (!picture) return;
  const previous = c.fillStyle;
  for (const [color, boxes] of picture) {
    c.fillStyle = color;
    for (const [dx, dy, width, height] of boxes)
      c.fillRect(x + dx, y + dy, width, height);
  }
  c.fillStyle = previous;
}
