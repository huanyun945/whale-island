import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { createIsland } from "./api";
import { atomic } from "./store";
const port = Number(process.env.WHALE_PORT ?? 3721);
const preview = process.argv.includes("--preview");
const root = resolve(preview ? ".cache/preview" : "data");
// 预览和冒烟测试永远不接真实邮箱。仅正式服务显式启用才载入传输层。
import { accountSettings } from "./mail/accounts";
const mailSettings = accountSettings(root, preview, preview ? {} : process.env);
const transport =
  !preview && Object.keys(mailSettings.startup).length
    ? (await import("./mail/transport")).createTransport(mailSettings.startup)
    : undefined;
const { app, owner } = createIsland(
  root,
  undefined,
  Date.now,
  Math.random,
  transport,
  !preview,
  mailSettings,
);
app.addHook("onRequest", async (req, reply) => {
  const host = `127.0.0.1:${port}`;
  if (
    req.headers.host !== host ||
    (req.headers.origin && req.headers.origin !== `http://${host}`)
  )
    return reply.code(403).send({
      ok: false,
      error: { code: "LOCAL_ONLY", message: "仅接受本机同源访问" },
    });
});
if (preview) {
  // Only available for the throwaway local visual test world, never the user's game.
  app.get("/preview", (_, reply) =>
    reply.header("Cache-Control", "no-store").redirect("/#" + owner),
  );
}
const url = await app.listen({ host: "127.0.0.1", port });
if (!preview) atomic(resolve(root, "owner.json"), { url, owner });
console.log(`鲸落岛 · ${url}${preview ? "/preview" : ""}  |  Ctrl+C 停止服务`);
if (process.argv.includes("--open"))
  spawn("cmd.exe", ["/d", "/c", "start", '""', `${url}/#${owner}`], {
    env: Object.fromEntries(
      Object.entries(process.env).filter(
        ([key]) => !key.toUpperCase().startsWith("WHALE_MAIL_"),
      ),
    ),
    windowsVerbatimArguments: true,
    stdio: "ignore",
    detached: true,
  }).unref();
if (process.env.WHALE_SMOKE === "1" && preview) {
  try {
    const page = await fetch(url);
    if (!page.ok || !(await page.text()).includes("鲸落岛游戏地图"))
      throw Error("未找到本地构建");
    const response = await fetch(url + "/api/v1/get_world_state", {
      method: "POST",
      headers: {
        authorization: `Bearer ${owner}`,
        "content-type": "application/json",
      },
      body: "{}",
    });
    if (!(await response.json()).ok) throw Error("世界读取失败");
    console.log("Portable startup OK", process.execPath);
  } finally {
    await app.close();
  }
}
