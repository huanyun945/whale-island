// 仅供岛主手动运行，不注册为模型工具。先在环境中设置 WHALE_OWNER_TOKEN。
// node --import tsx examples/import-avatar.mjs "头像.png" "新造型"
import { randomUUID } from "node:crypto";
import { lstat, open, realpath } from "node:fs/promises";
import { request } from "node:http";
import { resolve } from "node:path";
import { PNG } from "pngjs";
import { avatarPixels, maxPngBytes, preparePng } from "../src/core/pixels.ts";

function localPng(path) {
  return (
    /\.png$/i.test(path) &&
    !/^[\\/]{2}/.test(path) &&
    !path.replace(/^[A-Za-z]:/, "").includes(":")
  );
}

async function readPixels(path) {
  const file = resolve(path);
  if (
    !localPng(file) ||
    !(await lstat(file)).isFile() ||
    !localPng(await realpath(file))
  )
    throw new Error();
  const handle = await open(file, "r");
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || !stat.size || stat.size > maxPngBytes)
      throw new Error();
    // 固定读取上限，即使文件在检查后增长也不跟随读取。
    const bytes = Buffer.alloc(stat.size + 1);
    let total = 0;
    while (total < bytes.length) {
      const { bytesRead } = await handle.read(
        bytes,
        total,
        bytes.length - total,
        total,
      );
      if (!bytesRead) break;
      total += bytesRead;
    }
    if (total !== stat.size) throw new Error();
    const { png, width, height } = await preparePng(bytes.subarray(0, total));
    const image = PNG.sync.read(Buffer.from(png));
    return avatarPixels(width, height, image.data);
  } finally {
    await handle.close();
  }
}

// 独立连接直达回环地址，不走代理，不处理重定向，也不自动重试。
function upload(port, token, name, rgba) {
  return new Promise((resolve, reject) => {
    const req = request(
      {
        hostname: "127.0.0.1",
        port,
        method: "POST",
        path: "/api/v1/upload_avatar",
        agent: false,
        signal: AbortSignal.timeout(8000),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "X-Request-Id": randomUUID(),
        },
      },
      (res) => {
        res.on("error", reject);
        if (res.statusCode !== 200) {
          res.destroy();
          return reject(new Error());
        }
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          text += chunk;
          if (text.length > 65536) res.destroy(new Error());
        });
        res.on("end", () => resolve(text));
      },
    );
    req.on("error", reject);
    req.end(JSON.stringify({ name, rgba, equip: false }));
  });
}

let failure =
  "请设置 WHALE_OWNER_TOKEN 和有效端口，并指定本机 PNG 路径与造型名（1 至 16 个可见字符）。";
try {
  const [path, raw] = process.argv.slice(2);
  const token = process.env.WHALE_OWNER_TOKEN ?? "";
  const port = process.env.WHALE_PORT ?? "3721";
  const name = raw?.trim().normalize();
  if (
    process.argv.length !== 4 ||
    !/^[\x21-\x7e]+$/.test(token) ||
    !/^\d{1,5}$/.test(port) ||
    +port < 1 ||
    +port > 65535 ||
    !name ||
    [...name].length > 16 ||
    !/[\p{L}\p{N}\p{So}]/u.test(name) ||
    /[<>\p{C}\p{Zl}\p{Zp}]/u.test(raw) ||
    name.includes(token)
  )
    throw new Error();
  failure =
    "请检查本机静态 PNG：不超过 2 MiB，边长不超过 2048 像素，不能全透明。";
  const rgba = await readPixels(path);
  failure =
    "未确认导入成功，请核对本机服务、岛主凭证、衣橱容量及造型名是否重复。";
  const result = JSON.parse(await upload(+port, token, name, rgba));
  const id = result?.data?.id;
  if (
    result?.ok !== true ||
    result.data?.name !== name ||
    typeof id !== "string" ||
    !/^[a-zA-Z0-9_-]{1,64}$/.test(id) ||
    id.includes(token)
  )
    throw new Error();
  console.log(JSON.stringify({ id, name }));
} catch {
  // 不打印原异常、路径、响应正文或凭证。
  console.error(failure);
  process.exitCode = 1;
}
