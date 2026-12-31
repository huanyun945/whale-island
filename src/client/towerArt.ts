// 铸铁、氧化铜、旧黄铜和褪色的帆布。小图案中「.」留空。
const inks: Record<string, string> = {
  k: "#293343",
  d: "#405262",
  s: "#687f87",
  S: "#9fb3af",
  w: "#d4ded0",
  t: "#33595e",
  T: "#507c7a",
  u: "#7aa39a",
  U: "#a4c3ad",
  b: "#674844",
  o: "#936446",
  h: "#c28b58",
  H: "#e3b875",
  C: "#ffe1a0",
  r: "#8a4946",
  R: "#c36451",
  p: "#ec9570",
  W: "#fff4cf",
  Y: "#ffcf6c",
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
  const glow = (x: number, y: number, r: number, ink: string) => {
    const a = Math.round(r * 0.4);
    box(x - r, y - a, 2 * r + 1, 2 * a + 1, ink);
    for (let i = 0; i < 3; i++) {
      const from = a + Math.round(((r - a) * i) / 3),
        to = a + Math.round(((r - a) * (i + 1)) / 3),
        width = r - Math.round(((r - a) * (i + 1)) / 3);
      box(x - width, y - to, 2 * width + 1, to - from, ink);
      box(x - width, y + from + 1, 2 * width + 1, to - from, ink);
    }
  };
  return { box, stamp, glow };
}
type Pen = ReturnType<typeof pen>;

// 半边塔墙的起止横坐标、弧线下移量。光照和墙体沿用同一轮廓。
const bands = [
  [0, 7, 25],
  [7, 15, 18],
  [15, 24, 12],
  [24, 36, 7],
  [36, 52, 3],
  [52, 72, 1],
  [72, 104, 0],
];

function room({ box: b, stamp }: Pen) {
  // 磨砂石砖；踢脚线和近侧墙稍后盖住四角。
  b(14, 16, 180, 128, "#918e7e");
  const stone = ["#bcb59b", "#c1b99f", "#b9b39e", "#beb7a2", "#b8b39f"];
  for (let j = 0; j < 8; j++) {
    for (let i = 0; i < 11; i++) {
      const x = 16 + i * 16,
        y = 16 + j * 16,
        n = i * 17 + j * 13 + i * j;
      b(x, y, 15, 15, stone[n % 5]);
      b(x + 1, y, 13, 1, "#dbd3b778");
      b(x, y + 1, 1, 13, "#e8e2c450");
      if (n % 3) b(x + 2 + (n % 7), y + 3 + (n % 9), 3, 1, "#81776232");
      if (i && j) stamp(x - 2, y - 2, [".T.", "TuT", ".t."]);
    }
  }
  // 嵌在地面的风向玫瑰，做旧成与石面接近的明度，人物可从上面经过。
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 19; i++) {
      const w = 1 + Math.floor((18 - i) / 5);
      b(104 - w, 87 + sign * i, w, 1, "#627f7966");
      b(104, 87 + sign * i, w, 1, "#ffe3ac80");
      if (i > 3) {
        b(104 + sign * i, 87 - w, 1, w, "#627f7966");
        b(104 + sign * i, 87, 1, w, "#ffe3ac80");
      }
    }
    for (let i = 0; i < 12; i++) {
      const x = Math.round(22 * Math.cos((i * Math.PI) / 12)),
        y = Math.round(22 * Math.sin((i * Math.PI) / 12));
      b(103 + sign * x, 86 + sign * y, 2, 2, "#566e6f75");
    }
  }
  stamp(101, 84, [
    "..ooo..",
    ".oHHHo.",
    "oHCWCHo",
    "oHWtWHo",
    "oHCWCHo",
    ".oHHHo.",
    "..ooo..",
  ]);

  // 同心的阶梯弧面：石灰墙、铸铁圈梁、青铜护墙板和南侧剖面。
  for (const [a, end, drop] of bands) {
    const w = end - a,
      y = -30 + drop,
      foot = 144 - Math.floor(drop / 2);
    for (const x of [a, 208 - end]) {
      b(x, y, w, 46, "k");
      b(x, y + 1, w, 4, "s");
      b(x, y + 2, w, 1, "S");
      b(x, y + 6, w, 28, a < 24 ? "#999789" : "#c3bda5");
      for (const dy of [7, 16, 25]) {
        b(x, y + dy, w, 1, "#7f77674d");
        b(x + ((dy * 3) % w), y + dy, 1, 8, "#7f77674d");
      }
      b(x, y + 33, w, 2, "o");
      b(x, y + 33, w, 1, "H");
      b(x, y + 35, w, 8, "T");
      b(x, y + 36, w, 1, "u");
      b(x, y + 44, w, 1, "s");
      b(x, y + 46, w, 4, "#283a4942");
      b(x, foot, w, 18, "k");
      b(x, foot + 1, w, 6, "s");
      b(x, foot + 1, w, 1, "w");
      b(x, foot + 5, w, 1, "d");
      b(x, foot + 8, w, 8, "d");
      b(x + 1, foot + 8, 1, 8, "s");
      for (let u = 3; u < w; u += 10) {
        b(x + u, y + 3, 2, 1, "d");
        b(x + u, foot + 3, 2, 1, "k");
      }
    }
  }
  for (const x of [0, 192]) {
    b(x, 24, 16, 110, "k");
    b(x + 2, 25, 12, 108, "d");
    b(x + 4, 25, 7, 108, "s");
    b(x + 5, 26, 1, 106, "S");
    b(x ? 188 : 16, 29, 4, 108, "#29334345");
    for (const y of [28, 61, 94, 127]) {
      b(x, y, 16, 7, "k");
      b(x + 1, y + 1, 14, 4, "T");
      b(x + 2, y + 1, 12, 1, "U");
      for (const dx of [3, 11]) b(x + dx, y + 3, 2, 1, "H");
    }
  }
  // 下层舱门的防滑踏步。
  b(89, 138, 30, 24, "k");
  for (let i = 0; i < 4; i++) {
    const y = 139 + 6 * i;
    b(91, y, 26, 4, i < 2 ? "T" : "d");
    b(91, y, 26, 1, i < 2 ? "H" : "s");
    for (let x = 93; x < 116; x += 4) b(x, y + 2, 2, 1, "k");
  }
}

function bay(
  { box: b, stamp }: Pen,
  ms: number,
  weather: string,
  phase: string,
) {
  const night = phase === "夜晚",
    rain = weather === "小雨",
    clear = weather === "晴天";
  const [sky, haze, rim, sea, deep] = night
    ? ["#263451", "#455778", "#7a7c99", "#3d6079", "#2d4c66"]
    : phase === "黄昏"
      ? ["#a77982", "#e69b7e", "#ffd198", "#968293", "#686d84"]
      : phase === "清晨"
        ? ["#84afc9", "#d9c8b5", "#f9dfb8", "#79afaf", "#5b959c"]
        : ["#78b3c6", "#add5d6", "#dfebce", "#62a8ad", "#48858d"];
  b(43, -24, 122, 38, "k");
  b(45, -23, 118, 35, "s");
  b(47, -21, 114, 31, sky);
  b(47, -12, 114, 6, haze);
  b(47, -8, 114, 3, rim);
  b(47, -5, 114, 15, sea);
  b(47, 1, 114, 9, deep);
  const sun = phase === "清晨" ? 84 : 122;
  if (clear) {
    stamp(
      sun - 3,
      phase === "白天" || night ? -19 : -13,
      night
        ? [
            "..WW...",
            ".WW....",
            "WW.....",
            "WW.....",
            "WWW...W",
            ".WWWWW.",
            "..WWW..",
          ]
        : [
            "..CCC..",
            ".CWWWC.",
            "CWWWWWC",
            "CWWWWWC",
            "CWWWWWC",
            ".CWWWC.",
            "..CCC..",
          ],
    );
    if (night)
      for (const x of [52, 66, 76, 88, 98, 111, 139, 154])
        b(x, -20 + (x % 8), 1, 1, "w");
    for (let i = 0; i < 7; i++) {
      const shift = Math.round(2 * Math.sin(ms / 800 + i * 3));
      b(
        sun - 5 + shift,
        i * 2 - 5,
        10 - i,
        1,
        night ? "#dceeff80" : "#ffebaf99",
      );
    }
  } else {
    b(47, -21, 114, 31, rain ? "#34486088" : "#52648147");
    for (const x of [48, 71, 107, 137]) {
      const y = -17 + (x % 6);
      b(x, y, 22, 2, "#dce1de66");
      b(x + 4, y - 2, 13, 2, "#dce1de66");
      b(x + 6, y - 3, 6, 1, "#dce1de66");
    }
  }
  for (let i = 0; i < 28; i++) {
    const drift = Math.round(2 * Math.sin(ms / 650 + i));
    b(
      50 + ((i * 31) % 104) + drift,
      -4 + ((i * 5) % 13),
      2 + (i % 4),
      1,
      "#dbf6eb66",
    );
  }
  // 远处岬角和伸向海湾的潮汐码头。桩影随水动，甲板和缆桩固定。
  [8, 7, 5, 6, 4, 3, 2, 1].forEach((h, i) => {
    b(47 + i * 4, -3 - h, 4, h, night ? "#364961" : "#627f81");
    b(157 - i * 4, -1 - h, 4, h, night ? "#27394d" : "#48696c");
  });
  b(47, 2, 48, 3, "b");
  b(47, 2, 48, 1, "h");
  b(82, 1, 15, 4, "o");
  b(82, 1, 15, 1, "H");
  for (const x of [50, 63, 75, 84, 94]) {
    b(x, 0, 2, 8, "k");
    b(x, 0, 2, 1, "C");
    b(x - 1 + Math.round(Math.sin(ms / 530 + x)), 8, 4, 1, "#e3b87588");
  }
  for (const x of [63, 84, 94])
    stamp(x - 1, -5, [".kk.", "kook", "kCCk", "kHHk", ".kk."]);
  if (rain)
    for (let i = 0; i < 36; i++) {
      const x = 49 + ((i * 41) % 111),
        y = -21 + ((i * 11 + Math.floor(ms / 37)) % 28);
      b(x, y, 1, 2, "#dbedf784");
      b(x - 1, y + 2, 1, 1, "#dbedf7b0");
    }
  for (const x of [54, 79, 109, 139]) {
    for (let i = 0; i < 6; i++) b(x + 6 - i, -20 + i * 2, 3, 2, "#f1ffff22");
  }
  for (const x of [44, 69, 102, 135, 160]) {
    b(x, -22, 4, 34, "k");
    b(x + 1, -22, 2, 34, "s");
    b(x + 1, -21, 1, 31, "S");
    for (const y of [-22, 6]) {
      b(x - 1, y, 6, 4, "d");
      b(x + 1, y + 1, 2, 1, "H");
    }
  }
  b(41, 10, 126, 5, "k");
  b(42, 10, 124, 3, "T");
  b(43, 10, 122, 1, "U");
  const light = night ? "#b2d7ff1f" : clear ? "#fff0b94f" : "#d3e4ec21";
  for (let i = 0; i < 11; i++) {
    const dx = (phase === "清晨" ? 1 : -1) * i * 2;
    for (const x of [48, 73, 106, 139])
      b(x + dx, 16 + i * 4, x === 48 || x === 139 ? 21 : 29, 4, light);
  }
}

function chart({ box: b, stamp }: Pen) {
  b(43, 34, 58, 17, "#34314555");
  for (const x of [45, 89]) {
    b(x, 36, 7, 12, "k");
    b(x + 1, 39, 4, 7, "o");
    b(x + 1, 44, 5, 1, "H");
  }
  b(41, 16, 58, 26, "b");
  b(42, 17, 56, 20, "h");
  for (const y of [17, 22, 27, 32, 36]) b(43, y, 54, 1, "H");
  for (const x of [43, 71]) {
    b(x, 38, 26, 3, "o");
    b(x + 11, 39, 4, 1, "C");
  }
  b(46, 20, 34, 15, "o");
  b(47, 19, 32, 14, "#f4ddb0");
  for (const x of [46, 78]) {
    b(x, 18, 3, 16, "H");
    b(x, 18, 1, 15, "W");
    b(x + 1, 33, 1, 1, "b");
  }
  for (const x of [54, 62, 70]) b(x, 19, 1, 14, "#bb946552");
  stamp(49, 20, [
    "TTu...............uuT",
    "TUUuu............uUTT",
    "uUUUT...........uUTT.",
    "..uT....u........uT..",
    "..T....uUu...........",
    ".......Tu............",
  ]);
  stamp(62, 27, [
    ".........uUu...",
    "........uUUTT..",
    "...u....TTTTTu.",
    "..uUu.....uUTTT",
    "uuUTT....uUUTTT",
  ]);
  stamp(53, 24, [
    "...............r.r",
    "............rr..R.",
    ".........rr....r.r",
    "......rr..........",
    "R..rr.............",
  ]);
  stamp(82, 21, [
    "....bbb....",
    "..bbCHHbb..",
    ".bHCwwwHHb.",
    ".bCwwwRwhb.",
    "bHCwwRRwwHb",
    "bHwwRkdwwhb",
    "bhwwddwwwhb",
    ".ohwdwwwhb.",
    ".boHwwwhob.",
    "..bohhhob..",
    "....bbb....",
  ]);
  b(84, 33, 10, 1, "b");
  b(86, 32, 8, 1, "H");
}

function radio({ box: b, stamp }: Pen) {
  b(121, 28, 39, 13, "#34314555");
  b(120, 16, 38, 23, "k");
  b(122, 23, 34, 13, "t");
  for (const x of [123, 140]) {
    b(x, 24, 15, 11, "T");
    b(x + 1, 24, 13, 1, "u");
    b(x + 6, 27, 4, 1, "H");
    for (let i = 0; i < 3; i++) b(x + 4 + i * 3, 30, 1, 3, "t");
  }
  b(119, 19, 40, 4, "b");
  b(120, 19, 38, 2, "h");
  for (let i = 0; i < 10; i++) b(127 + i, 4 - i, 2, 2, "d");
  b(136, -6, 2, 2, "S");
  b(124, 3, 25, 16, "k");
  b(125, 4, 23, 13, "s");
  b(125, 4, 23, 1, "w");
  for (let y = 7; y < 16; y += 2) b(126, y, 8, 1, "k");
  b(135, 6, 12, 5, "k");
  b(136, 7, 10, 3, "U");
  for (let x = 137; x < 146; x += 2) b(x, 7, 1, 1, "t");
  b(142, 7, 1, 3, "r");
  for (const x of [135, 142])
    stamp(x, 12, [".kkk.", "kSHsk", "kSsdk", "ksddk", ".kkk."]);
  stamp(150, 10, [
    ".kkk.",
    "kSssk",
    "kdddk",
    "ksssk",
    ".kdk.",
    "..k..",
    "..k..",
    ".kkk.",
    "kkkkk",
  ]);
}

function stairs({ box: b, stamp }: Pen) {
  // 踏板绕立柱由左向右上升，背面的踏板先画，扶手沿外缘转折。
  b(158, 39, 33, 14, "#26314059");
  b(164, 52, 21, 4, "#26314040");
  const tread = (x: number, y: number, far: boolean) => {
    const start = Math.min(x, 175),
      w = Math.abs(x - 175) + 5;
    b(start, y, w, 6, "k");
    b(start + 1, y + 1, w - 2, 3, far ? "d" : "s");
    b(start + 1, y + 1, w - 2, 1, far ? "s" : "S");
    b(x + 1, y + 2, 3, 1, "H");
  };
  const steps = [
    156, 159, 165, 174, 183, 188, 190, 189, 184, 176, 168, 161, 158,
  ];
  for (let i = 7; i < steps.length; i++) tread(steps[i], 47 - i * 4, true);
  b(173, -12, 7, 61, "k");
  b(174, -11, 4, 59, "s");
  b(175, -11, 1, 58, "S");
  for (const y of [-10, 11, 43]) {
    b(172, y, 9, 4, "k");
    b(173, y + 1, 7, 2, "h");
    b(174, y + 1, 3, 1, "C");
  }
  for (let i = 0; i <= 6; i++) tread(steps[i], 47 - i * 4, false);
  for (let i = steps.length - 1; i >= 0; i--) {
    const x = steps[i] + 1,
      y = 33 - i * 4;
    if (i % 2 === 0) {
      b(x, y, 3, 15, "k");
      b(x + 1, y, 1, 14, "S");
    }
    if (i) {
      for (let j = 0; j < 4; j++) {
        const u = x + Math.round(((steps[i - 1] - steps[i]) * j) / 4);
        b(u, y + j, 4, 3, "b");
        b(u, y + j, 4, 1, "H");
      }
    }
  }
  stamp(156, 30, [".bbb.", "bCHHb", "bHHob", ".bob."]);
}

function fittings({ box: b, stamp }: Pen) {
  b(25, -12, 2, 10, "b");
  stamp(16, -7, [
    "......kkkkkkkk......",
    "....kkppRRRRrrkk....",
    "...kWWppRRRRrrwwk...",
    "..kWWWWpRRRrwwwwwk..",
    ".kCWWWWwkkkkwwwwwSk.",
    ".kRCWwk......kwwSRk.",
    "kppRwk........kwRRrk",
    "kpRRk..........kRRrk",
    "kpRRk..........kRRrk",
    "kpRRk..........kRRrk",
    "kRRRk..........kRRrk",
    "kRRRk..........kRrrk",
    "krRRwk........kwrrrk",
    ".krCWwk......kwwSrk.",
    ".kSWWWWwkkkkwwwwwSk.",
    "..kSWWWpRRRrwwwwSk..",
    "...kSSppRRRRrrSSk...",
    "....kkrrRRrrrrkk....",
    "......kkkkkkkk......",
  ]);
  for (const x of [42, 165]) {
    b(x, -21, 2, 12, "k");
    for (let y = -20; y < -10; y += 3) b(x, y, 1, 2, "H");
    stamp(x - 5, -11, [
      "....kkkk....",
      "...koHHok...",
      "..koHHhhok..",
      ".khooooobok.",
      "kkkkkkkkkkkk",
      "..kHCCCChk..",
      "..kCWWWWCk..",
      "..kCWWWWCk..",
      "..kHYYYYhk..",
      ".kbohhhhobk.",
      "...kkkkkk...",
    ]);
  }
}

export function drawTowerRoom(
  c: CanvasRenderingContext2D,
  left: number,
  top: number,
  ms: number,
  weather: string,
  phase: string,
  requestPending: boolean,
): void {
  const previous = c.fillStyle,
    p = pen(c, left, top);
  const night = phase === "夜晚",
    dusk = phase === "黄昏";
  room(p);
  bay(p, ms, weather, phase);
  chart(p);
  radio(p);
  stairs(p);
  if (night || dusk || weather === "小雨") {
    const shade = night ? "#1b254668" : dusk ? "#a251482b" : "#35496624";
    for (const [a, end, drop] of bands) {
      const y = drop - 30,
        bottom = 162 - Math.floor(drop / 2);
      for (const x of [a, 208 - end]) p.box(x, y, end - a, bottom - y, shade);
    }
  }
  fittings(p);
  for (const x of [42, 165]) {
    p.glow(x, -4, 10, "#ffca6833");
    if (night || dusk) {
      p.glow(x, -4, 20, "#ffbf5836");
      p.glow(x, -4, 14, "#ffbf5842");
      p.glow(x, 29, 22, "#ffc57022");
      p.glow(x, 29, 15, "#ffcf7226");
    }
  }
  // 请求灯与调谐刻度、常亮挂灯分开，时间只影响灯晕，不产生请求。
  if (requestPending) {
    p.stamp(148, 0, [
      "..kkk..",
      ".kWWWk.",
      "kCYYYCk",
      "kYYYYYk",
      "khYYYhk",
      "kkkkkkk",
      ".shhhs.",
    ]);
    p.glow(151, 3, 8 + Math.round(2 * Math.sin(ms / 350)), "#ffbe4a52");
  }
  c.fillStyle = previous;
}
