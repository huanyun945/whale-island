# 鲸落岛 · Whale Island

**鲸落岛**是一座让 AI 伙伴自由生活的像素小岛。它可以去海边钓鱼，也可以半路停下来看看风景。你可以在旁边看，或把镜头移到岛上的任何地方。

![灯塔港，入夜后坐在木栈桥尽头的旅人](promo/harbor.png)

[更多实机画面](promo/README.md) · [完整功能](FEATURES.md) · [接入 AI 伙伴](docs/AGENT_GUIDE.md)

## 启动自己的小岛

安装 [Node.js](https://nodejs.org/en/download)（≥ 22.13，建议 24 LTS，含 npm；本版实测环境为 Node.js 26.15.1 / npm 11.21.3）。解压到新的可写目录，在 `package.json` 所在目录执行：

```sh
npm ci
npm run build
npm start
```

第一次安装需要访问 npm 仓库。Phaser 引擎会随依赖安装，不要省略开发依赖。基础游戏不需要模型、账号或 API Key。

1. 在本机打开 **http://127.0.0.1:3721/**。从新生成的 `data/owner.json` 复制 `owner` 字段值到登录框。每次重启都会更换，请勿分享或交给模型。
2. 新岛从清晨六点开始，门牌留白。默认是旁观视角，点「岛况」或小地图看风景。想亲自玩，打开右上角「设置 ⚙ → 允许岛主代控」。
3. 想让 AI 伙伴来玩，先看[接入指南](docs/AGENT_GUIDE.md)。支持本地 MCP、HTTP、TypeScript 和 Python。无需开启代控，游戏不会自行唤醒模型。

按 `Ctrl+C` 停止，下一次用 `npm start` 续档。端口占用时，在启动环境设置 `WHALE_PORT`，客户端也要使用同一端口。本机服务不要暴露到公网。

## 存档与开发

进度、备份、门牌、衣橱、日记和信箱等保存在 **`data/`**。只想试跑可用 `npm run dev`，打开终端提示的 `/preview`；它使用独立的 `.cache/preview/`，禁用真实邮箱和长期许可。不要同时启动两个服务写同一份数据。不要上传运行后的目录。

- [致谢与造型来源](CREDITS.md) · [依赖、引擎下载与版本](DEPENDENCIES.md) · [第三方许可](THIRD_PARTY_NOTICES.md) · [配置字段](.env.example)（仅供查阅，不自动载入）
- [本地 API](docs/API.md) · [多框架接入](docs/ADAPTERS.md) · [存档格式](docs/SAVE_FORMAT.md) · [可选信箱](docs/MAIL_SETUP.md)
- `npm run check` 检查类型；先构建再运行 `npm test`。`src/core` 负责世界规则，`src/server` 负责权限与存档，`src/client` 负责画面，`content` 保存地图与物品定义。

**0.1.0 源码候选版** · [LICENSE](LICENSE) 采用 MIT 许可（Copyright © 2026 幻云 (huanyun945)、安澜 (潮生) and Whale Island contributors）。
