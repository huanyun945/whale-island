import { execFile } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { crc32, deflateSync } from "node:zlib";
import { PNG } from "pngjs";
import { afterEach, expect, test, vi } from "vitest";
import { importPng } from "../src/client/png";
import { avatarPixels, maxPngBytes, preparePng } from "../src/core/pixels";
import { sandbox } from "./sandbox";

function chunk(type: string, data = Buffer.alloc(0)) {
  const result = Buffer.alloc(data.length + 12);
  result.writeUInt32BE(data.length);
  result.write(type, 4);
  result.set(data, 8);
  result.writeUInt32BE(crc32(result.subarray(4, -4)), result.length - 4);
  return result;
}
const red = [201, 0, 0, 255],
  blue = [0, 0, 220, 128];
const pixel = Buffer.from([0, ...red]);
function image(
  width = 1,
  height = 1,
  raw = pixel,
  extra: Buffer[] = [],
  interlace = 0,
) {
  const hdr = Buffer.alloc(13);
  hdr.writeUInt32BE(width);
  hdr.writeUInt32BE(height, 4);
  hdr.set([8, 6, 0, 0, interlace], 8);
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", hdr),
    ...extra,
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND"),
  ]);
}
const file = (png: Buffer, type = "image/png") =>
  new File([Uint8Array.from(png)], "sample.png", { type });
const at = (pixels: Buffer, x: number, y: number) => {
  const i = (y * 26 + x) * 4;
  return [...pixels.subarray(i, i + 4)];
};
afterEach(() => {
  vi.unstubAllGlobals();
});

// 在 Node 中模拟位图与画布桥接，不启动浏览器。
function mockBitmap() {
  const close = vi.fn();
  let png: PNG;
  vi.stubGlobal(
    "createImageBitmap",
    vi.fn(async (blob: Blob) => {
      png = PNG.sync.read(Buffer.from(await blob.arrayBuffer()));
      return { width: png.width, height: png.height, close };
    }),
  );
  vi.stubGlobal("document", {
    createElement: () => ({
      getContext: () => ({ drawImage() {}, getImageData: () => png }),
    }),
  });
  return close;
}

test("裁掉透明边距并最近邻放大，水平居中、脚底贴齐，输出仅含 RGBA", async () => {
  const close = mockBitmap();
  const src = new PNG({ width: 5, height: 4 });
  src.data.fill(0);
  src.data.set(red, (5 + 1) * 4);
  src.data.set(blue, (10 + 1) * 4);
  const png = PNG.sync.write(src);
  const tagged = Buffer.concat([
    png.subarray(0, 33),
    chunk("tEXt", Buffer.from("Comment\0PRIVATE")),
    png.subarray(33),
  ]);
  expect(Buffer.from((await preparePng(tagged)).png)).toEqual(png);
  const encoded = await importPng(file(tagged));
  expect(encoded).toMatch(/^[A-Za-z0-9+/]{4992}$/);
  const pixels = Buffer.from(encoded, "base64");
  expect(pixels.length).toBe(3744);
  expect(at(pixels, 3, 0)).toEqual([0, 0, 0, 0]);
  expect(at(pixels, 4, 0)).toEqual(red);
  expect(at(pixels, 4, 17)).toEqual(red);
  expect(at(pixels, 4, 18)).toEqual(blue);
  expect(at(pixels, 21, 35)).toEqual(blue);
  expect(at(pixels, 22, 35)).toEqual([0, 0, 0, 0]);
  expect(close).toHaveBeenCalledOnce();
});

test("缩小保留细线和半透明边缘，透明底颜色不混入", () => {
  const raw = Buffer.alloc(52 * 26 * 4);
  raw.set(red);
  raw.set([0, 255, 0, 0], 4);
  raw.set(blue, raw.length - 4);
  const pixels = Buffer.from(avatarPixels(52, 26, raw), "base64");
  expect(at(pixels, 0, 22)).toEqual([0, 0, 0, 0]);
  expect(at(pixels, 0, 23)).toEqual([201, 0, 0, 64]);
  expect(at(pixels, 25, 35)).toEqual([0, 0, 220, 32]);
});

test("全透明拒绝并释放位图，允许合法的尺寸、体积上界及静态交错图", async () => {
  const close = mockBitmap();
  await expect(importPng(file(image(1, 1, Buffer.alloc(5))))).rejects.toThrow(
    /全透明/,
  );
  expect(close).toHaveBeenCalledOnce();
  const raw = Buffer.alloc(1 + 2048 * 4, 255);
  raw[0] = 0;
  const tag = chunk(
    "tEXt",
    Buffer.alloc(maxPngBytes - image(2048, 1, raw).length - 12, 65),
  );
  tag[9] = 0;
  tag.writeUInt32BE(crc32(tag.subarray(4, -4)), tag.length - 4);
  await expect(
    importPng(file(image(2048, 1, raw, [tag]))),
  ).resolves.toHaveLength(4992);
  await expect(
    importPng(file(image(1, 1, pixel, [], 1))),
  ).resolves.toHaveLength(4992);
});

test("伪装、截断、CRC 错误、动画、超限、异常扫描行均在解码前拒绝", async () => {
  mockBitmap();
  const oversized = file(Buffer.alloc(maxPngBytes + 1));
  const read = vi.spyOn(oversized, "arrayBuffer");
  await expect(importPng(oversized)).rejects.toThrow(/2 MiB/);
  expect(read).not.toHaveBeenCalled();
  const badCrc = image();
  badCrc[badCrc.length - 13] ^= 1;
  for (const invalid of [
    file(image(), "image/jpeg"),
    file(Buffer.from("<svg></svg>")),
    file(image().subarray(0, -1)),
    file(badCrc),
    file(image(0, 1)),
    file(image(2049, 1)),
    file(image(1, 2049)),
    file(image(1, 1, Buffer.from([5, ...red]))),
    file(image(1, 1, Buffer.alloc(4))),
    file(image(1, 1, Buffer.alloc(100000), [], 1)),
    file(Buffer.concat([image(), Buffer.from("extra")])),
    ...["acTL", "fcTL", "fdAT"].map((type) =>
      file(image(1, 1, pixel, [chunk(type, Buffer.alloc(8))])),
    ),
  ])
    await expect(importPng(invalid)).rejects.toThrow();
  expect(createImageBitmap).not.toHaveBeenCalled();
});

test("岛主 CLI 只上传造型到临时回环服务，不回显凭证、路径或正文，也不跟随跳转", async () => {
  const path = join(sandbox(), "sample.png"),
    token = "synthetic-owner-token",
    name = "合成造型";
  writeFileSync(path, image());
  const requests: Array<{
    method?: string;
    url?: string;
    auth?: string;
    id?: string | string[];
    body: string;
  }> = [];
  const server = createServer((req, res) => {
    let body = "";
    req.setEncoding("utf8").on("data", (s) => {
      body += s;
    });
    req.on("end", () => {
      requests.push({
        method: req.method,
        url: req.url,
        auth: req.headers.authorization,
        id: req.headers["x-request-id"],
        body,
      });
      if (requests.length === 2)
        res.writeHead(307, { Location: "/not-allowed" });
      res.end(
        JSON.stringify({
          ok: true,
          data: { id: "synthetic-id", name, private: token },
        }),
      );
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  try {
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("临时服务不可用");
    const run = (label: string) =>
      new Promise<{ failed: boolean; stdout: string; stderr: string }>(
        (done) => {
          execFile(
            process.execPath,
            ["--import", "tsx", "examples/import-avatar.mjs", path, label],
            {
              env: {
                ...process.env,
                WHALE_OWNER_TOKEN: token,
                WHALE_PORT: String(addr.port),
              },
              timeout: 8000,
              windowsHide: true,
            },
            (err, stdout, stderr) => done({ failed: !!err, stdout, stderr }),
          );
        },
      );
    const result = await run(name);
    expect(result.failed, result.stderr).toBe(false);
    expect(result.stderr).toBe("");
    expect(JSON.parse(result.stdout)).toEqual({ id: "synthetic-id", name });
    expect(requests[0]).toMatchObject({
      method: "POST",
      url: "/api/v1/upload_avatar",
      auth: `Bearer ${token}`,
      id: expect.stringMatching(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      ),
    });
    expect(JSON.parse(requests[0].body)).toEqual({
      name,
      rgba: avatarPixels(1, 1, Uint8Array.from(red)),
      equip: false,
    });
    for (const label of [name, "<非法>"]) {
      const failed = await run(label);
      expect(failed.failed).toBe(true);
      expect(failed.stdout).toBe("");
      expect(failed.stderr).not.toContain(token);
      expect(failed.stderr).not.toContain(path);
    }
    expect(requests).toHaveLength(2);
    expect(requests[0].id).not.toBe(requests[1].id);
  } finally {
    server.close();
  }
}, 20000);
