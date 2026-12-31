// 门边的珊瑚红信箱。只读未读数，不接触信件正文。
export function drawMailbox(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  unread: number,
  t: number,
) {
  const rect = (dx: number, dy: number, w: number, h: number, ink: string) => {
    c.fillStyle = ink;
    c.fillRect(x + dx, y + dy, w, h);
  };
  const outline = "#573e38",
    paper = "#fff3bf";
  c.save();
  rect(-7, 4, 14, 3, "#30493555");
  rect(-3, -9, 6, 15, outline);
  rect(-2, -7, 4, 12, "#ba7948");
  rect(-2, -6, 1, 10, "#eab774");
  rect(-8, -9, 16, 3, outline);
  rect(-7, -8, 14, 1, "#e1a256");
  rect(-8, -17, 16, 9, outline);
  rect(-6, -19, 12, 3, outline);
  rect(-7, -16, 14, 7, "#b04743");
  rect(-6, -17, 12, 6, "#df6550");
  rect(-5, -18, 9, 2, "#ff9570");
  rect(-6, -15, 9, 5, "#ec765e");
  rect(-5, -14, 7, 2, outline);
  rect(-5, -15, 7, 1, paper);
  rect(4, -14, 2, 2, "#ffd885");
  if (unread) {
    rect(5, -25, 2, 11, outline);
    rect(6, -25, 6, 5, outline);
    rect(6, -24, 5, 3, "#ffc64e");
    const y0 = -29 + Math.round(Math.sin(t / 410));
    rect(-9, y0, 12, 8, outline);
    rect(-8, y0 + 1, 10, 6, paper);
    for (let i = 0; i < 5; i++) {
      rect(-8 + i, y0 + 1 + Math.floor(i * 0.65), 1, 1, "#b86d4a");
      rect(1 - i, y0 + 1 + Math.floor(i * 0.65), 1, 1, "#b86d4a");
    }
    rect(-4, y0 + 3, 2, 2, "#d7443e");
  }
  c.restore();
}
