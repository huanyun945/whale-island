export const maxPngBytes = 2 * 1024 * 1024;
const maxSide = 2048;
const signature = [137, 80, 78, 71, 13, 10, 26, 10];

function valid(ok: boolean): asserts ok {
  if (!ok) throw new Error("PNG 文件格式错误或已损坏");
}

const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
  return n;
});
function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// 解码器可能容忍截断或多余的行。按普通扫描或 Adam7 的实际行长限制解压量，
// 尤其不能把未经检查的交错 PNG 直接交给 pngjs 的同步解码器。
async function checkRows(
  compressed: Uint8Array,
  w: number,
  h: number,
  bits: number,
  interlaced: boolean,
) {
  const passes = interlaced
    ? [
        [0, 0, 8, 8],
        [4, 0, 8, 8],
        [0, 4, 4, 8],
        [2, 0, 4, 4],
        [0, 2, 2, 4],
        [1, 0, 2, 2],
        [0, 1, 1, 2],
      ]
    : [[0, 0, 1, 1]];
  const rows: number[] = [];
  for (const [x, y, dx, dy] of passes) {
    const pixels = Math.ceil((w - x) / dx);
    if (pixels > 0)
      for (let i = y; i < h; i += dy)
        rows.push(1 + Math.ceil((pixels * bits) / 8));
  }
  let offset = 0;
  const source = new ReadableStream<Uint8Array<ArrayBuffer>>({
    pull(controller) {
      if (offset >= compressed.length) return controller.close();
      controller.enqueue(compressed.slice(offset, offset + 2048));
      offset += 2048;
    },
  });
  const reader = source
    .pipeThrough(new DecompressionStream("deflate"))
    .getReader();
  let row = 0,
    next = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      while (next < value.length) {
        valid(row < rows.length && value[next] <= 4);
        next += rows[row++];
      }
      next -= value.length;
    }
    valid(next === 0 && row === rows.length);
  } catch {
    await reader.cancel().catch(() => {});
    throw new Error("PNG 像素数据损坏");
  }
}

// 先核对整个容器和 CRC，再仅保留解码像素必需的块，丢弃文本、EXIF、色彩配置等。
export async function preparePng(bytes: Uint8Array) {
  if (bytes.length > maxPngBytes) throw new Error("PNG 不能超过 2 MiB");
  valid(bytes.length >= 45 && signature.every((b, i) => bytes[i] === b));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const width = view.getUint32(16),
    height = view.getUint32(20);
  const depth = bytes[24],
    color = bytes[25];
  const channels = [1, 0, 3, 1, 2, 0, 4][color];
  const clean = new Uint8Array(bytes.length),
    data = new Uint8Array(bytes.length);
  clean.set(signature);
  let written = 8,
    size = 0,
    palette = 0,
    transparent = false,
    started = false,
    previous = "";
  for (let p = 8; p + 12 <= bytes.length;) {
    const length = view.getUint32(p),
      end = p + 12 + length;
    const type = String.fromCharCode(...bytes.subarray(p + 4, p + 8));
    valid(end <= bytes.length && /^[A-Za-z]{2}[A-Z][A-Za-z]$/.test(type));
    valid(crc32(bytes.subarray(p + 4, end - 4)) === view.getUint32(end - 4));
    valid((p === 8) === (type === "IHDR"));
    if (["acTL", "fcTL", "fdAT"].includes(type))
      throw new Error("不支持动画 PNG");
    if (type === "IHDR") {
      valid(length === 13 && width > 0 && height > 0);
      if (width > maxSide || height > maxSide)
        throw new Error("PNG 边长不能超过 2048 像素");
      valid(!!channels && [1, 2, 4, 8, 16].includes(depth));
      valid(color === 3 ? depth <= 8 : color === 0 || depth >= 8);
      valid(bytes[26] === 0 && bytes[27] === 0 && bytes[28] <= 1);
    } else if (type === "PLTE") {
      valid(!palette && !transparent && !started && [2, 3, 6].includes(color));
      valid(length > 0 && length <= 768 && length % 3 === 0);
      palette = length / 3;
      valid(color !== 3 || palette <= 2 ** depth);
    } else if (type === "tRNS") {
      valid(!transparent && !started && length > 0);
      valid(
        color === 3
          ? length <= palette
          : (color === 0 && length === 2) || (color === 2 && length === 6),
      );
      transparent = true;
    } else if (type === "IDAT") {
      valid((color !== 3 || !!palette) && (!started || previous === "IDAT"));
      started = true;
      data.set(bytes.subarray(p + 8, end - 4), size);
      size += length;
    } else if (type === "IEND") {
      valid(length === 0 && end === bytes.length && size > 0);
      await checkRows(
        data.subarray(0, size),
        width,
        height,
        channels * depth,
        bytes[28] === 1,
      );
    } else valid((bytes[p + 4] & 32) !== 0);
    if (["IHDR", "PLTE", "tRNS", "IDAT", "IEND"].includes(type)) {
      clean.set(bytes.subarray(p, end), written);
      written += end - p;
    }
    if (type === "IEND")
      return { width, height, png: clean.subarray(0, written) };
    previous = type;
    p = end;
  }
  throw new Error("PNG 文件不完整");
}

export function avatarPixels(
  width: number,
  height: number,
  rgba: Uint8Array | Uint8ClampedArray,
) {
  valid(rgba.length === width * height * 4);
  let left = width,
    right = -1,
    top = height,
    bottom = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (!rgba[(y * width + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  if (bottom < 0) throw new Error("PNG 不能全透明");
  const w = right - left + 1,
    h = bottom - top + 1;
  const scale = Math.min(26 / w, 36 / h);
  const tw = Math.max(1, Math.round(w * scale)),
    th = Math.max(1, Math.round(h * scale));
  const output = new Uint8Array(26 * 36 * 4);
  // 放大用最近邻保留像素边缘；缩小时按覆盖面积和透明度加权，避免细线消失或透明底染色。
  for (let y = 0; y < th; y++)
    for (let x = 0; x < tw; x++) {
      const dest = ((36 - th + y) * 26 + Math.floor((26 - tw) / 2) + x) * 4;
      if (scale >= 1) {
        const sx = left + Math.floor(((x + 0.5) * w) / tw);
        const sy = top + Math.floor(((y + 0.5) * h) / th);
        const src = (sy * width + sx) * 4;
        if (rgba[src + 3]) output.set(rgba.subarray(src, src + 4), dest);
        continue;
      }
      const x0 = (x * w) / tw,
        x1 = ((x + 1) * w) / tw;
      const y0 = (y * h) / th,
        y1 = ((y + 1) * h) / th;
      let r = 0,
        g = 0,
        b = 0,
        a = 0;
      for (let j = Math.floor(y0); j < y1; j++)
        for (let i = Math.floor(x0); i < x1; i++) {
          const src = ((top + j) * width + left + i) * 4;
          const area =
            (Math.min(x1, i + 1) - Math.max(x0, i)) *
            (Math.min(y1, j + 1) - Math.max(y0, j));
          const weight = rgba[src + 3] * area;
          r += rgba[src] * weight;
          g += rgba[src + 1] * weight;
          b += rgba[src + 2] * weight;
          a += weight;
        }
      if (a)
        output.set(
          [
            Math.round(r / a),
            Math.round(g / a),
            Math.round(b / a),
            Math.max(1, Math.round((a * tw * th) / (w * h))),
          ],
          dest,
        );
    }
  return btoa(String.fromCharCode(...output));
}
