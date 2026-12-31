import { cabinet } from "../core/cottage";

const cabinetX = cabinet.x * 16 + 8,
  cabinetY = cabinet.y * 16 + 8;

// 与岛上小屋共用的陶瓦、海绿漆和黄铜色。所有坐标相对于房间或人物锚点。
const inks: Record<string, string> = {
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
  y: "#ffbf38",
  Y: "#ffe675",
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
};

function pen(c: CanvasRenderingContext2D, left: number, top: number) {
  const box = (x: number, y: number, w: number, h: number, ink: string) => {
    c.fillStyle = inks[ink] ?? ink;
    c.fillRect(left + x, top + y, w, h);
  };
  const stamp = (x: number, y: number, rows: string[]) => {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length;) {
        let end = i + 1;
        while (row[end] === row[i]) end++;
        if (row[i] !== ".") box(x + i, y + j, end - i, 1, row[i]);
        i = end;
      }
    });
  };
  // 低透明度的阶梯光晕，局部重画时不依赖画布大小、裁切或渐变坐标。
  const glow = (x: number, y: number, radius: number) => {
    for (let r = radius; r > 2; r -= 4) {
      const a = Math.round(r * 0.38),
        h = Math.round(r * 0.78);
      box(x - r, y - a, 2 * r + 1, 2 * a + 1, "#ffbb5313");
      for (const side of [-1, 1]) {
        box(x - h, y + (side < 0 ? -h : a + 1), 2 * h + 1, h - a, "#ffbb5313");
        box(x - a, y + (side < 0 ? -r : h + 1), 2 * a + 1, r - h, "#ffbb5313");
      }
    }
  };
  return { box, stamp, glow };
}
type Pen = ReturnType<typeof pen>;

function shell({ box: b, stamp }: Pen) {
  b(-4, -26, 216, 194, "#211c3377");
  b(-2, -32, 212, 196, "k");
  b(0, -30, 208, 192, "K");
  b(9, -27, 190, 42, "#ffdc98");
  for (let x = 11; x < 197; x += 8) {
    b(x, -25, 1, 33, "#efba7e");
    b(x + 1, -25, 1, 33, "C");
    for (let y = -20; y < 6; y += 10) stamp(x + 3, y, [".h.", "hCh", ".h."]);
  }
  b(10, 5, 188, 11, "d");
  b(10, 6, 188, 1, "h");
  b(10, 7, 188, 6, "b");
  b(10, 11, 188, 1, "o");
  // 错缝松木地板。木节与钉头由板号定位，不随动画闪动。
  const pine = ["#e8a465", "#e9a963", "#edae70", "#e39a5c", "#e8a165"];
  b(13, 16, 182, 128, "#b86b47");
  for (let row = 0; row < 16; row++) {
    const y = 16 + 8 * row;
    for (let x = 14, i = 0; x < 194; i++) {
      const seed = 7 * row + 13 * i;
      const width = Math.min(
        194 - x,
        i ? 37 + (seed % 11) : 14 + ((row * 19) % 34),
      );
      if (width > 1) b(x, y + 1, width - 1, 7, pine[seed % 5]);
      if (width > 6) {
        b(x + 1, y + 1, width - 3, 1, "#ffc47c");
        b(x + 2, y + 4, 1, 1, "#bb7348");
      }
      if (width > 29) {
        const knot = x + 6 + (seed % 13);
        b(knot, y + 3, 8, 1, "#d68b52");
        b(knot + 4, y + 5, 10, 1, "#f6b672");
        if (seed % 3 === 0) b(knot + 3, y + 4, 3, 1, "#c57b4b");
      }
      x += width;
    }
  }
  b(14, 16, 180, 3, "#71363b45");
  for (const x of [0, 192]) {
    b(x, -30, 16, 190, "d");
    b(x + 2, -26, 12, 182, "b");
    b(x + 2, -26, 2, 180, "o");
    b(x + 10, -26, 2, 180, "#803e36");
    b(x === 0 ? 16 : 188, 16, 4, 128, "#71363b36");
    for (let y = -30; y <= 140; y += 34) {
      b(x, y, 16, 6, "K");
      b(x + 1, y + 1, 14, 3, "o");
      for (const n of [3, 11]) b(x + n, y + 2, 2, 1, "H");
    }
  }
  for (const y of [-30, 144]) {
    b(1, y, 206, 7, "d");
    b(1, y + 1, 206, 4, "o");
    b(2, y + 1, 204, 1, "h");
    for (let x = 7; x < 207; x += 32) b(x, y + 3, 2, 1, "d");
  }
  for (let x = 3; x < 206; x += 8) {
    b(x, 151, 7, 8, "d");
    b(x + 1, 152, 1, 6, "b");
  }
}

function rug({ box: b, stamp }: Pen) {
  // 海浪织毯，桌子下露出鲸尾和两道白浪。
  b(54, 59, 99, 59, "#72363b55");
  for (let x = 55; x < 152; x += 3) b(x, 54, 2, 64, "H");
  b(53, 56, 100, 60, "t");
  b(54, 57, 98, 58, "u");
  b(55, 58, 96, 56, "T");
  b(59, 62, 88, 48, "H");
  b(60, 63, 86, 46, "#267d7c");
  for (const y of [58, 110])
    for (let x = 56; x < 150; x += 8)
      stamp(x, y, ["..H..", ".HuH.", "H...H", "..u.."]);
  for (const x of [55, 147])
    for (let y = 64; y < 110; y += 8)
      stamp(x, y, [".H.", "HuH", ".H.", "...", ".u."]);
  for (let x = 63; x < 144; x += 10) {
    stamp(x, 102, ["..uu......", ".u..u....u", "u....uuuu."]);
    b(x, 66, 5, 1, "u");
  }
  stamp(92, 87, [
    "HHH...............HHH",
    ".CCHH...........HHCC.",
    "..HCCCH.......HCCCH..",
    "...HCCCHH...HHCCCH...",
    "....HHCCCH.HCCCHH....",
    "......HHCCCCCCH......",
    "........HCCCH........",
    ".........HCH.........",
    "......uu.HCH.uu......",
    "....uu..uHHHu..uu....",
    "..uu......u......uu..",
  ]);
  for (const x of [70, 129])
    stamp(x, 87, ["..u..", "..H..", "uHCHu", "..H..", "..u.."]);
}

function view(
  { box: b, stamp }: Pen,
  ms: number,
  weather: string,
  phase: string,
) {
  const rain = weather === "小雨",
    clear = weather === "晴天",
    night = phase === "夜晚";
  const [sky, horizon, sea] = night
    ? ["#233763", "#625c96", "#33608a"]
    : phase === "黄昏"
      ? ["#dc7e81", "#ffca7f", "#917395"]
      : phase === "清晨"
        ? ["#85b8db", "#ffe0b0", "#64b8c3"]
        : ["#63c9e5", "#b3fae5", "#2fb5ae"];
  b(79, -23, 50, 34, "K");
  b(81, -22, 46, 31, "o");
  b(83, -20, 42, 27, sky);
  b(83, -10, 42, 11, horizon);
  b(83, 0, 42, 7, sea);
  if (clear) {
    stamp(
      111,
      -18,
      night
        ? [".CC..", "CC...", "CC...", "CCC.C", ".CCC."]
        : [".YYY.", "YCCCY", "YCCCY", "YCCCY", ".YYY."],
    );
    if (night) stamp(91, -18, ["....C", ".W...", "....W", "...WCW", "....W"]);
  } else {
    b(83, -20, 42, 27, rain ? "#384c76a6" : "#61799e55");
    b(89, -15, 11, 2, "#e1f4ff88");
    b(92, -17, 5, 2, "#e1f4ff88");
    b(110, -13, 13, 2, "#e1f4ff88");
  }
  for (let i = 0; i < 14; i++) {
    const height = [3, 5, 7, 6, 4, 3, 2, 1, 1, 2, 3, 5, 6, 4][i];
    b(83 + 3 * i, 1 - height, 3, height, night ? "n" : "t");
    b(83 + 3 * i, 2 + (i % 4), 2, 1, "#dcf5dd99");
  }
  if (rain) {
    for (let i = 0; i < 18; i++) {
      const x = 89 + ((i * 13) % 30),
        y = -20 + ((i * 7 + Math.floor(ms / 35)) % 24);
      b(x, y, 1, 2, "#ebfaffaa");
      b(x - 1, y + 2, 1, 1, "w");
    }
  }
  b(103, -21, 3, 29, "d");
  b(104, -20, 1, 27, "h");
  b(82, -9, 44, 2, "d");
  b(82, -9, 44, 1, "h");
  for (const x of [79, 119]) {
    b(x + 1, -22, 8, 30, "r");
    b(x + 2, -22, 6, 29, "e");
    b(x + 3, -22, 2, 29, "P");
    b(x - 1, -22, 12, 6, "R");
    b(x, -22, 10, 4, "e");
    b(x, -5, 10, 3, "d");
    b(x + 1, -5, 8, 2, "Y");
  }
  b(77, 8, 54, 5, "d");
  b(78, 8, 52, 3, "o");
  b(79, 8, 50, 1, "H");
  const light = night ? "#9ad9fc23" : clear ? "#fff6bf54" : "#caf1ff23";
  for (let i = 0; i < 10; i++) {
    if (i === 5) continue;
    for (const x of [85, 105]) b(x - i * 2, 16 + i * 4, 17, 4, light);
  }
}

function bed({ box: b, stamp }: Pen) {
  b(18, 17, 46, 32, "#61333c68");
  b(18, 1, 44, 45, "K");
  b(20, 2, 40, 12, "b");
  b(21, 3, 38, 2, "h");
  b(21, 11, 38, 29, "H");
  b(23, 10, 34, 12, "o");
  b(24, 9, 32, 11, "C");
  b(25, 10, 30, 8, "W");
  b(27, 18, 25, 1, "#f7d9b0");
  b(20, 19, 40, 22, "r");
  b(22, 20, 36, 18, "R");
  b(24, 21, 32, 16, "e");
  b(21, 20, 38, 4, "C");
  b(22, 20, 36, 2, "W");
  for (let x = 24; x < 56; x += 8) {
    stamp(x, 25, ["..H..", ".HCH.", "HCWCH", ".HCH.", "..H.."]);
    stamp(x + 3, 32, [".H.", "HCH", ".H."]);
  }
  b(19, 40, 42, 5, "b");
  b(19, 40, 42, 1, "h");
  for (const x of [17, 57])
    for (const y of [-1, 36])
      stamp(x, y, [
        ".KKKK.",
        "KhHHhK",
        "KhoobK",
        "KbbbbK",
        "KddddK",
        "KhobbK",
        "KhobbK",
        "KooddK",
        "KbbddK",
        "KKKKKK",
      ]);
}

function seatsAndDesk({ box: b, stamp }: Pen) {
  for (const [x, y] of [
    [112, 16],
    [64, 64],
  ]) {
    b(x, y + 10, 16, 7, "#62303b55");
    b(x + 1, y - 5, 14, 20, "K");
    b(x + 2, y - 4, 12, 9, "o");
    b(x + 3, y - 3, 10, 7, "T");
    b(x + 4, y - 3, 8, 1, "U");
    b(x + 2, y + 5, 12, 8, "b");
    b(x + 2, y + 4, 12, 6, "u");
    b(x + 3, y + 4, 10, 2, "U");
    b(x + 4, y + 13, 8, 2, "#e8a165");
  }
  b(80, 66, 33, 16, "#61333c68");
  for (const x of [82, 105]) {
    b(x, 69, 5, 11, "K");
    b(x + 1, 71, 2, 7, "b");
  }
  b(80, 55, 32, 20, "K");
  b(81, 56, 30, 17, "b");
  b(81, 56, 30, 14, "o");
  for (const y of [56, 61, 66]) b(82, y, 28, 1, "h");
  b(82, 69, 28, 1, "H");
  stamp(84, 58, [
    "ttttttt.ttttttt",
    "tCCCCCCtCCCCCCh",
    "tCWWWWChCWWWWCh",
    "tCbbbbChCbbbWCh",
    "tCWWWWChCWWWWCh",
    "tCbbbWChCbbbbCh",
    "tCWWWWChCWWeWCh",
    "thhhhhhrhhhhhhh",
    "tttttttrttttttt",
  ]);
  stamp(101, 57, [
    ".CCCC..",
    "CdddCC.",
    "CWCCCWC",
    "hWCCC.C",
    "hCCCCh.",
    ".hhhh..",
    "..dd...",
  ]);
}

function fireplace({ box: b, stamp, glow }: Pen, ms: number) {
  const tick = Math.floor(ms / 110);
  b(144, -23, 32, 53, "K");
  for (let y = -23; y < 25; y += 4)
    for (let x = 145; x < 175; x += 8) {
      const offset = y % 8 === 1 ? 3 : 0;
      b(x, y, Math.min(7, 175 - x), 3, "#b94f3c");
      b(x + offset, y, Math.min(4, 175 - x - offset), 1, "#ec8c59");
    }
  b(142, -3, 36, 6, "K");
  b(143, -2, 34, 3, "b");
  b(143, -2, 34, 1, "H");
  b(149, 8, 22, 18, "k");
  b(151, 6, 18, 4, "k");
  b(151, 12, 18, 12, "#662e39");
  b(143, 25, 34, 6, "K");
  for (let x = 144; x < 176; x += 8) {
    b(x, 26, 7, 4, "#aa7667");
    b(x, 26, 7, 2, "#f1b47b");
  }
  for (let i = 0; i < 5; i++) {
    const height = [5, 8, 10, 7, 4][i] + ((tick * (i + 1) + i) % 4);
    const x = 152 + i * 3,
      y = 23 - height;
    b(x, y, 4, height, "e");
    b(x + ((tick + i) % 3), y - 2, 1, 3, "e");
    b(x + 1, y + 2, 3, height - 2, "y");
    if (height > 4) b(x + 1, y + 4, 2, height - 4, "Y");
  }
  stamp(151, 20, [
    "......CCWCC......",
    "..dd..YCCCY..dd..",
    ".ohbbddYYYddbbho.",
    "dHhboooddbooobhHd",
    ".dddddKKKKKddddd.",
  ]);
  b(154 + (tick % 11), 12 - (tick % 6), 1, 1, "Y");
  glow(160, 20, 24 + (tick % 3));
}

function details(p: Pen) {
  const { box: b, stamp, glow } = p;
  const books = [
    ".rrrrrrrrrr.",
    ".rCCCCCCCCh.",
    ".rrrrrrrrrr.",
    "tttttttttt..",
    "hCCCCCCCCt..",
    "tttttttttt..",
    "..bbbbbbbbbb",
    "..bCCCCCCCCh",
    "..bbbbbbbbbb",
  ];
  const plant = [
    "......gg.....",
    "..gg.gLlg..gg",
    ".gLLggljggLlg",
    "..gjGgGjgljG.",
    "gg..GGgGgG...",
    "gLljggg.gjllg",
    ".gGjjgGgGjgg.",
    "...ggGggg....",
    "..KKKKKKKKK..",
    "..KhHHHHhoK..",
    "..KoooooobK..",
    "...KehhobK...",
    "...KooobbK...",
    "....KKKKK....",
  ];
  b(18, -6, 40, 4, "d");
  b(18, -6, 40, 1, "h");
  stamp(20, -20, plant);
  stamp(35, -15, books);
  stamp(162, -17, plant);
  stamp(147, -12, books);
  for (const x of [68, 184]) {
    b(x, -24, 1, 17, "d");
    stamp(x - 5, -12, [
      "....KKK....",
      "..KbyyybK..",
      ".KbooooobK.",
      ".KKKKKKKKK.",
      "..KyCCCyk..",
      "..KYWWWYk..",
      "..KYWWWYk..",
      "..KyCCCyk..",
      "..Koyyyok..",
      ".KKbbbbbKK.",
      "....KbK....",
    ]);
    glow(x, -6, 16);
  }
  for (const x of [2, 193]) {
    stamp(x, 60, plant);
    stamp(x, 128, plant);
  }
  // 盆栽落在南墙台面，避开两侧通道脚点。
  stamp(130, 136, plant);
  stamp(144, 141, books);
  stamp(171, 136, plant);
  // 海绿门扇和圆舷窗从南墙截面露出，门垫向北延伸到可走格。
  b(91, 136, 26, 9, "d");
  b(92, 137, 24, 7, "h");
  for (let x = 94; x < 115; x += 4) b(x, 139, 2, 3, "H");
  b(90, 144, 28, 18, "K");
  b(92, 145, 24, 16, "t");
  for (let x = 93; x < 116; x += 4) b(x, 146, 3, 14, "T");
  b(93, 146, 22, 1, "u");
  stamp(100, 148, [
    "..HHHH..",
    ".HCCCCy.",
    "HCtNNtHy",
    "HCNAUtHy",
    "HytUutHo",
    "oyttttyb",
    ".oyyyyb.",
    "..bbbb..",
  ]);
  stamp(111, 153, [".dd.", "dCYd", "dyyd", ".dd."]);
  b(cabinetX - 11, cabinetY + 2, 22, 6, "#61333c68");
}

// 柜身与人物同用格心锚点，接地阴影留在地板层。
export function drawWardrobe(c: CanvasRenderingContext2D, x: number, y: number) {
  const previous = c.fillStyle,
    { box: b, stamp } = pen(c, x, y);
  // 双层檐口，拱顶嵌一只黄铜衣架。
  b(-9, -27, 18, 32, "K");
  b(-8, -26, 16, 30, "b");
  stamp(-11, -34, [
    ".......KKKKKKKK.......",
    ".....KKohHHHHhoKK.....",
    "...KKohhbbyybbhhoKK...",
    "..KohhbbbbbybbbbhhoK..",
    ".KohbbbbbbybbbbbbhhoK.",
    "KHHhbbbbbybybbbbbbhHHK",
    "KhhoobbbyyyyybbbboohhK",
    "KboooooooooooooooooobK",
    ".KhhhhhhhhhhhhhhhhhhK.",
    "..KddddddddddddddddK..",
  ]);
  for (const dx of [-7, 0]) {
    b(dx, -24, 7, 22, "d");
    b(dx, -24, 6, 21, "h");
    b(dx + 1, -23, 5, 20, "o");
    b(dx + 1, -22, 4, 17, "b");
    b(dx + 2, -21, 3, 16, "h");
    b(dx + 2, -21, 2, 15, "o");
    b(dx + 3, -19, 1, 5, "h");
    b(dx + 2, -10, 1, 3, "b");
    stamp(dx === -7 ? -4 : 1, -14, [".d.", "dCy", "dyo", ".d."]);
    stamp(dx === -7 ? -8 : 4, 4, ["KKKK", "KhbK", "KbdK", ".KK."]);
  }
  stamp(-9, -2, [
    "KhhhhhhhhhhhhhhhhK",
    "KbddddddddddddddbK",
    "KbohhhhhhhhhhhobbK",
    "KbooooodyydoooobbK",
    "KbbbbbbddddbbbbbbK",
    "KhhhhhhhhhhhhhhhhK",
    "KKKKKKKKKKKKKKKKKK",
  ]);
  // 右侧挂一条珊瑚色流苏巾。
  stamp(4, -13, [
    ".KyK.",
    "rPeRr",
    "rPeRr",
    "rPeRr",
    "reRRr",
    "reRRr",
    "ryyyr",
    "r.R.r",
  ]);
  c.fillStyle = previous;
}

export function drawCurtain(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  amount: number,
) {
  if (amount <= 0) return;
  const previous = c.fillStyle,
    { box: b, stamp } = pen(c, x, y);
  // 两片帘布沿弧形轨道向中央合拢。每列先铺实色，褶皱与滚边都不透底。
  const width = amount >= 1 ? 16 : Math.max(1, Math.floor(amount * 16));
  const folds = ["T", "u", "U", "u", "T"];
  b(-16, -34, 32, 3, "K");
  b(-15, -33, 30, 1, "H");
  for (const side of [-1, 1]) {
    const column = (i: number) => (side < 0 ? i - 16 : 15 - i);
    for (let i = 0; i < width; i++) {
      const dx = column(i),
        curve = i < 2 ? -2 : i < 5 ? -1 : 0,
        fold = i % 5,
        edge = i === width - 1 || i === 0;
      b(dx, -32 + curve, 1, 42, "K");
      b(dx, -31 + curve, 1, 40, edge ? "t" : folds[fold]);
      b(dx, -31 + curve, 1, 5, fold < 2 ? "t" : "T");
      b(dx, -26 + curve, 1, 1, fold === 2 ? "C" : "h");
      b(dx, 5 + curve, 1, 1, fold === 2 ? "C" : "H");
      if (fold === 2) b(dx, -34 + curve, 1, 4, "y");
    }
    if (width >= 10)
      stamp(column(7) - 2, -13, ["..H..", ".HCH.", "HCWCH", ".HCH.", "..H.."]);
    stamp(column(0) - 2, -36, [".KKK.", "KhCYK", "KhybK", ".KKK."]);
  }
  c.fillStyle = previous;
}

export function drawCabin(
  c: CanvasRenderingContext2D,
  left: number,
  top: number,
  ms: number,
  weather: string,
  phase: string,
  includeWardrobe = true,
): void {
  const previous = c.fillStyle,
    p = pen(c, left, top);
  shell(p);
  rug(p);
  view(p, ms, weather, phase);
  bed(p);
  seatsAndDesk(p);
  if (phase === "夜晚" || phase === "黄昏")
    p.box(0, -30, 208, 192, phase === "夜晚" ? "#31255242" : "#e1563120");
  fireplace(p, ms);
  details(p);
  if (includeWardrobe) drawWardrobe(c, left + cabinetX, top + cabinetY);
  c.fillStyle = previous;
}

export function drawUmbrella(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  ms: number,
): void {
  const previous = c.fillStyle,
    { box: b, stamp } = pen(c, x, y);
  // 伞骨向右倾，手柄沿头像框外缘下落。
  b(8, -26, 3, 6, "K");
  b(9, -25, 1, 5, "H");
  b(9, -21, 3, 6, "K");
  b(10, -21, 1, 6, "H");
  b(10, -15, 3, 13, "K");
  b(11, -15, 1, 12, "H");
  stamp(7, -5, ["...KyK", ".K.KoK", "KyKKoK", "KooyoK", ".KbbK.", "..KK.."]);
  stamp(-18, -43, [
    "....................KKK....................",
    "....................KyK....................",
    ".................KKKHyHKKK.................",
    "..............KKKHHHHYHHHHKKK..............",
    "...........KKKeeeYYCCCCCYyeeeKKK...........",
    ".........KKPPPeerYCCCCCCCYreeeeeKK.........",
    ".......KKYPWPeerYCCYyyyyyYyReeeeeYKK.......",
    ".....KKYYPWPeerYCCYyyyyyyyyyReeRRRYYKK.....",
    "....KYYCPWPeerYCCYyyyyyyyyyyyReeRRRyyyK....",
    "...KYYCPPPeerYCYYyyyyyyyyyyyyyReeRRRyyyK...",
    "..KYYCPPPeerYCYYyyyyyyyyyyyyyyyReeRRRyyyK..",
    ".KYYCPPPeerYCYYyyyyyyCyyyyyyyyyyReeRRRyyyK.",
    ".KYCeeeeeerYyyyyyyyyCCCyyyyyyyyyReeRRRRyyK.",
    "KYYeeeeeerYyyyyyyyyCCWCCyyyyyyyyyReeRRRRyyK",
    "KCCeeeeeerYyyyyyyyyyCCCyyyyyyyyyyReeRRRRCCK",
    "KrrCCeeerCCyyyyyyyyyyCyyyyyyyyyyyCCRRRCCrrK",
    ".KKrrCCCCrrCCyyyyyyyyyyyyyyyyyyCCrrCCCrrKK.",
    "...KKrrrrKKrrCCCyyyyyyyyyyyyCCCrrKKrrrKK...",
    ".....KKKK..KKrrrCCCCCCCCCCCCrrrKK..KKK.....",
    ".............KKKrrrrrrrrrrrrKKK............",
    "................KKKKKKKKKKKK...............",
  ]);
  for (const [dx, delay] of [
    [-17, 0],
    [23, 13],
  ]) {
    const fall = (Math.floor(ms / 32) + delay) % 28;
    if (fall < 21) stamp(dx, -27 + fall, [".A.", ".W.", "SwA", ".s."]);
  }
  c.fillStyle = previous;
}
