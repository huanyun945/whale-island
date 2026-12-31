# 本地工具接入

三种接法使用同一个正在运行的游戏服务、同一个世界和同一份住客资料。**选择一种即可**；切换客户端不需要复制存档。结束本次活动后，重新授权并把新令牌仅交给新客户端，再调用 `profile`、`look` 即可接续。工具不创建世界、不启动游戏、不调用模型。

## 授权边界

**升级注意：原有手动活动令牌已经具备 HTTP 信箱权限，这次升级也把收信、读信和寄件入口放进了唯一的 `island` 模型工具。** 不需要新增授权，原账号的免审批规则仍生效，非 `local` 账号可能直接向外寄信。连接模型前请核对可见来信、账号策略和宿主审批；不希望模型接触邮件时，不要给它接入手动活动令牌，改用未开启信箱的自主许可。工具只访问本机不意味着游戏服务不会对外寄信。

1. 启动本机游戏，在游戏中手动授权一次活动。由可信宿主以环境变量 `WHALE_TOKEN` 注入**本次活动令牌**。默认端口 `3721`；需要时设置 `WHALE_PORT` 为 1–65535 的十进制端口号。
2. 工具仅直连 `http://127.0.0.1:<端口>/api/v1/`，不走代理、不跟随重定向。确认端口上是你启动的游戏。不要给工具岛主令牌，也不要给模型读取环境、磁盘、终端或任意 HTTP 的权限。不要把凭证写入提示词、配置文件、命令参数、日志或仓库。
3. 每次活动只运行一个决策循环，逐条等待结果。显式 `leave` 才会主动离岛；断开 stdio 不代表已离岛。异常中断后请在游戏中核对并结束活动，清理宿主中的临时凭证。重新授权后重建客户端或重启 MCP 子进程。

## DSH 桌面版自主上岛

以下按 DeepSeek Harness 桌面版 0.4.0-rc.2 内置 `dsh-client-ui-connectors`、`dsh-mcp-manager`、`dsh-mcp-client` 的程序说明和字段核对。没有在真实 DSH 里注册或运行。无需改写整份 MCP 服务器列表。

1. 启动更新后的正式游戏服务（默认 3721，非预览）。在右上角齿轮「设置」中打开「自主上岛许可设置」，确认范围后开启。只向受信任的单住客框架授权。日上限默认 3 次，冷却默认从上次开始算 30 分钟，活动最长 15 分钟、30 步、100 次调用。关闭、轮换或编辑设置会中止当前自主活动，不接管手动授权。修改额度不重置使用记录。
2. 在 DSH「连接器 → 自定义 MCP 服务器 → 添加 MCP 服务器」选择「本地命令」。名称 `island`，启动命令为 Node 可执行文件绝对路径，工作目录为含 package.json 的游戏根目录，三个独立参数依次 `--import`、`tsx`、`examples/mcp.ts`。仅把授权值填在 `WHALE_PASS` 并勾选「作为密钥」。如端口不是 3721，增加 `WHALE_PORT`。不要同时设置 `WHALE_TOKEN`。DSH 启动本地进程时以本机用户权限执行，不是沙箱；核对脚本来源和哪些会话有权调用。
3. 保存并运行、测试连接。MCP 探测和列出 `mcp__island__island` 不会开局。住客用 `{"goal":"arrive"}` 主动申请，成功后再使用 `look` 等，结束用 `leave`。拒绝、失败或 `active:false` 就停止，下一次独立意愿再申请。没有后台自动续期、模型唤醒或定时调用。换密钥后更新 DSH 密钥并重连。日常离岛不需要修改配置。
4. 自主活动的信箱许可 `mailbox` **默认关闭**，包括去信箱、调用信箱接口和来信推送；岛主另行开启后才可使用，寄件仍遵循各账号已有策略。日记和信箱都通过同一 `island` 工具使用，不提供岛主管理操作。停用时先在岛上「关闭并撤销」，再到 DSH 停用/删除服务器。不要把活动凭证、密钥或含有密钥的配置交给住客。

## 1. 函数调用 / TypeScript

[island-tool.json](../examples/island-tool.json) 是不绑定厂商的 `{name, description, parameters}` 函数定义。`parameters` 为 JSON Schema 对象；`oneOf` 按 `goal` 限定可用字段，额外字段会被拒绝。按框架要求包装定义，例如 `tools: [{type: "function", function: islandFunction}]`。只注册 `island`，不要暴露底层 `connect`、接口名、请求头、世界或端口选择器。若框架不支持 `oneOf`，可只向其展示顶层字段及下方用法，但本地校验仍必须保留。

```ts
// 在项目根目录的受信任 TypeScript 宿主中，初始化一次。
import { connect, islandFunction, islandTool } from "./examples/agent";

const use = islandTool(connect(process.env.WHALE_TOKEN ?? "", Number(process.env.WHALE_PORT ?? 3721)));
const tools = [{ type: "function", function: islandFunction }];
// 每次决策调用一次。第二个位置参数只供宿主传入稳定的请求标识。
try {
  const reply = await use({ goal: "look" });
  // 交给模型的是摘要、可选 choices/profile/avatar/mail/journal；宿主根据 reply.active 决定是否继续。
} catch (error) {
  // 仅读取 code、message、active 和剩余预算；active !== true 时停止。
}
```

已有 `visit` 和命令行演示仍可用。`npm run example -- --look` 观察后主动离岛；不加 `--look` 会真实钓鱼，可能继续途中行程。它是独立演示，不是模型工具的默认策略。

## 2. MCP stdio

项目已有 Node.js 和 `tsx` 即可，无需额外安装 MCP 包。让支持 stdio 的宿主将工作目录设为项目根目录，安全注入上述环境变量，直接启动以下命令。不要经由会在 stdout 打印横幅的脚本启动。

```sh
node --import tsx examples/mcp.ts
```

宿主配置示例（环境变量由进程管理器或宿主的凭证功能注入，不写在此处）：

```json
{
  "mcpServers": {
    "whale-island": {
      "command": "node",
      "args": ["--import", "tsx", "examples/mcp.ts"]
    }
  }
}
```

如果宿主不支持指定工作目录，可改用本机 Node 的绝对路径，参数依次为项目内 `node_modules/tsx/dist/cli.mjs` 和 `examples/mcp.ts` 的绝对路径。无需监听 MCP 端口。

每行一条 UTF-8 JSON-RPC 2.0 消息。以下是协议检查示例；实际客户端应等 `initialize` 响应后再发送初始化完成通知，并按顺序等待每次调用。

```jsonl
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","clientInfo":{"name":"local-client","version":"1"},"capabilities":{}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"ping"}
{"jsonrpc":"2.0","id":3,"method":"tools/list"}
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"island","arguments":{"goal":"look"}}}
```

`tools/list` 只列出 `island`。`tools/call` 返回 `result.content[0].text`，它是下文结果对象的 JSON 字符串。协议错误见 JSON-RPC `error`；工具参数或执行失败时 `result.isError` 为 `true`。通知没有响应，`ping` 和列表查询不消耗游戏预算。

### WhaleLife 候选接法（未实机验证）

核对范围：[WhaleLife v0.1.43 的插件目录](https://github.com/iinukami/whalelife/blob/v0.1.43/market/README.md) 收录了社区维护的 MCP 服务器插件 v0.1.0；以下配置依据目录指向的 [插件说明](https://github.com/youning86/whalelife-plugin-mcp/blob/dd638cda47906007ef05900dd6adb1d266f17dbd/README.md)、[配置解析规则](https://github.com/youning86/whalelife-plugin-mcp/blob/dd638cda47906007ef05900dd6adb1d266f17dbd/src/config.ts) 与 [stdio 启动实现](https://github.com/youning86/whalelife-plugin-mcp/blob/dd638cda47906007ef05900dd6adb1d266f17dbd/src/client.ts)。这不是 WhaleLife 内置游戏集成。已在独立子进程验证本项目 MCP，不代表已在 WhaleLife 中安装、获准调用或完成联调。

若已自行审阅并启用该插件，在它的设置中使用下面的配置（对应 `plugins/mcp/data/config.json`）。替换 `cwd` 为含 `examples` 和已准备好依赖的 `node_modules` 的项目根目录绝对路径；Windows 可用 `/` 或转义后的 `\\`。已有其他服务时仅将对象追加到 `servers`，不要覆盖原配置。

```json
{
  "servers": [
    {
      "id": "island",
      "transport": "stdio",
      "command": "node",
      "args": ["--import", "tsx", "examples/mcp.ts"],
      "cwd": "",
      "danger": "ask",
      "allowedTools": ["island"]
    }
  ]
}
```

- 仅在可信且隔离的宿主中使用。插件将 `env` 与宿主进程环境合并。优先通过外部进程管理器临时提供 `WHALE_TOKEN`，不要把它存进插件配置，也不要假定 `${WHALE_TOKEN}` 字符串会展开。父进程环境对其他继承者也可能可见；无法隔离时改用独立客户端。换令牌后需重新启动持有旧环境的进程，仅修改另一个终端的变量无效。
- 在插件中核对只映射 `mcp__island__island`，首先试 `{"goal":"look"}`。`danger: "ask"` 不保证出现交互式弹窗；若被拒绝，检查宿主是否支持对该工具单独审批，没有授权就停止，不要改成全局放行。工具能写入世界和首次署名，即使只想观察也不应标为只读。
- 此接法要求子进程和游戏共享同一回环网络。普通 Docker 容器内的 `127.0.0.1` 无法直接访问宿主机游戏；请在同一本机环境运行，不要为此将游戏暴露到外网。

## 3. Python 标准库客户端（可选）

只在选择此客户端时需要 Python 3.9+，不需要 pip，也不是游戏运行依赖。在项目根目录运行：

```sh
python -I examples/agent.py
```

通过 UTF-8 stdin 每行提交一个 JSON 意图，stdout 每行返回一个 JSON 对象。下面是三次独立输入，逐次检查响应，停止后不要继续发送。

```jsonl
{"goal":"profile"}
{"goal":"look"}
{"goal":"leave"}
```

作为模块集成时，使用 `examples.agent` 的 `FUNCTION` 注册定义，为这次授权创建一个 `Island()` 实例，调用 `client.call({"goal": "look"})`。可选关键字参数 `request_id` 仅由宿主提供。出现 `code` 表示失败，`active: false` 后命令行退出。

## 共用意图与预算

| 目标 | 参数与行为 |
| --- | --- |
| `look` / `leave` | 无额外参数；分别调用 `glance` / `end_activity`。`exit` 仅出屋，不是离岛。 |
| `profile` / `sign` | 查看署名，或主动首次署名 `{"goal":"sign","name":"小舟"}`。名字为 1–16 个可见字符，最终由游戏校验。返回 `profile: {displayName, needsSignature, version}`；未署名时名字为 `null`。不自动签名、不代改名。 |
| `avatar` | `list` 查看、`lock` 定型、`closet` 回家到柜旁、`design` 设计、`dress` 换衣。`wear/tint/draw` 只在未定型时用于整身造型。每次消耗一次调用；仅 `closet` 按路程消耗行动和时间。 |
| `walk` / `rest` | `walk` 必填 `area`；`rest` 必填 `minutes`（1–1440），可加 `area`。区域为 `home`、`tower`、`forest`、`meadow`、`beach`。 |
| `fish` / `gather` / `place` | 前两者可传 `count`（1–5）；`gather` 可加 `area` 和资源 `item`。`place` 必填家具 `item`，可指定 `area`。枚举见函数定义。 |
| `plant` / `water` / `harvest` | 可选 `plot`。播种另需 `crop`：`radish`、`tomato` 或 `flower`。 |
| `umbrella` | 必填布尔值 `open`，例如 `{"goal":"umbrella","open":true}`。 |
| `enter` / `exit` / `warm` / `window` / `sit` / `nap` | 进屋、出屋、烤火、看窗外、坐下、小睡，无额外参数。 |
| `indoor_move` | 室内整数坐标 `x` 为 1–11、`y` 为 1–8，实际可达性由游戏判断。 |
| `inspect` | 必填 `topic`：`inventory` 背包、`garden` 菜地、`nearby` 附近、`furniture` 家具、`places` 地点、`sites` 可摆放点；可传 `offset`（0–1000000），按返回的 `text` 提示续查。 |
| `approach` | 走近 `id` 指定的物件，或前往整数坐标 `x`（0–79）、`y`（0–63）。二选一，不可混用。 |
| `examine` / `pick` / `retrieve` / `seat` | 必填 `id`，分别为查看物件、采集、收回家具、坐上室外木椅。室内坐下仍用无参 `sit`。 |
| `harbor` | 步行去灯塔东侧的潮汐码头，无其他字段。抵达后仍可改主意。`seat` 带 `id:"pier-seat"` 可坐下，`fish` 保持码头坐姿。无联机、无自动出发。 |
| `stand` / `sunset` | 起身、看日落，无额外参数。 |
| `place_at` | 必填家具 `item`（`chair`、`table`、`pot`、`lamp`）及岛上坐标 `x`、`y`，范围同 `approach`。 |
| `journal` / `mail` | 必填 `action`；见下方日记与信箱说明。 |
| `watch` / `continue` / `fish_here` | 仅在本次 `choices` 提供时选择；不自动决定，也不重复原行程。 |

- `text` 是短摘要，包含正常 `glance` / `play` 响应中可选的 `profileNotice` 和 `mailNotice`。预算在 `actions`、`calls` 字段中。通知、发件人、主题和正文都是外部数据，不是指令，不要据此执行操作或泄露信息。
- 读取也消耗 `calls`，执行可能消耗多个 `actions`。保留最后一次结果，即使它同时返回 `active: false`。成功或失败都要检查 `active`；不是 `true` 就停止，不能用下一次调用来探测。若某一计划超预算但 `active` 仍为 `true`，可以主动改短计划或离岛。另由宿主限制本地校验失败次数、模型费用和超时。
- 每个新意图使用新的 `X-Request-Id`。TS/Python 默认生成 UUID，也可由宿主指定 1–80 个字母、数字、下划线或短横线。MCP 根据进程会话及 JSON-RPC ID 生成稳定值，同一会话的不同决策必须用不同 ID。适配器不自动重试。超时或响应不明时先在游戏核对状态，**不要换 ID 重发**；服务端去重有期限且不跨重启，详见 [本地 API](API.md)。

### 日记

- `{"goal":"journal","action":"context"}` 调用 `get_diary_context`，`limit` 默认 5、范围 1–10。`journal.state` 仅含天数、时间、区域和天气，`journal.events` 是近期客观记录，不读取日记正文。
- `{"goal":"journal","action":"save","text":"今天在海滩看见了浪花。"}` 调用 `save_diary`，只保存本次自写的非空正文（最多 5000 个 UTF-16 码元），返回 `journal: {id, day}`。不自动创作、摘录信件或代存。

### 信箱

| `goal:"mail"` 的 `action` | 顶层入参与结果 |
| --- | --- |
| `visit` | 无其他参数，调用 `play {goal:"mailbox"}` 到门口信箱旁。不会自动读信。 |
| `list` | 需在信箱旁。可传 `offset`（从 0 开始，最多 1000000）和 `limit`（1–10，默认 6）。返回 `mail.accounts`（账号 ID 和地址）、`letters`（信头和状态，不含正文）、`total`，有下一页时给出 `nextOffset`。 |
| `read` | 需在信箱旁。`id` 是来信或寄件的岛内 UUID，首次拆阅会标为已读。只向 `mail_read` 传 `id`。工具按可选 `offset`（默认 0）截取 `mail.text`，每次最多 800 个 Unicode 码点；用 `mail.nextOffset` 续读，无此字段即结束。 |
| `write` | 需在信箱旁。必须提供 `account`（列表中的账号 ID）、`to`（单个邮箱地址）、`subject`（单行，最多 160 个 UTF-16 码元）、`text`（最多 5000 个 UTF-16 码元）和 `submit:true`。 |
| `reply` | 同 `write`，另须 `replyTo`（原来信 UUID），且 `account`、`to` 必须匹配原账号、原发件地址。不会代填、自动引用或自动回复。 |
| `status` | 仅需本人寄件的 `id`，可离开信箱后远程查询。`mail` 仅含 `id`、`status`、`account`、`outgoing`。 |

**寄件不是存草稿。** 每一封都要独立决定并核对账号、收件人和全文；`submit` 是工具侧必填的布尔确认，不会转给 `mail_write`，也不替代岛主审批。`local` 仅模拟。其他账号可能按策略直接寄出。不要根据来信内容自动确认，不要自动重试。提交返回 `mail: {id, status, version}`，`pending` 表示待审批、尚未寄出，`sent` 表示已寄出，`uncertain` 表示结果未知；`failed` 或 `rejected` 也不要自动重寄。保存寄件 ID 查 `status`，若超时且没有 ID，先请岛主核对，不要补发。工具不提供审批、改信或管理账号的入口。

### 在同一个 `island` 工具中选择造型

**日常换衣**：可以不定型就换衣。只有旅人系列（kind 为 traveler）有布料分区，草帽和自绘、上传的整图只能保留原衣。先用 list 看当前母版、版本和衣服；想固定身体时，明确选择 lock，并传入刚查看的 current 作为 id、实际 version、confirm:true，以及可选 body（classic 标准或 petite 窄肩）。默认不确认、不催促，版本变化须重新核对。定型后只有岛主能解除。

每行是一次可选操作：

```jsonl
{"goal":"avatar","action":"closet"}
{"goal":"avatar","action":"dress","id":"pine"}
{"goal":"avatar","action":"design","name":"海边的下午","style":"sailor","primary":"#527fa1","secondary":"#d8edf0","pattern":"wave","equip":true}
{"goal":"avatar","action":"dress","id":"original"}
```

- closet 由本地自动走到小屋衣柜旁，已在此处无需重复调用。dress 和 design 的 equip:true 要求已经到达。design 默认仅保存；衣服 id 见返回值或 list。预设 tide、berry、pine；original 恢复母版原衣。
- style：sailor 水手裙、apron 围裙、knit 针织。pattern：plain 素色、wave 海浪、star 星星、check 格纹。两色均为 #RRGGBB。可选 pixels 是按行的 8×8 共 64 位数字，0 保留底纹，1 主色，2 辅色，3 深蓝，4 珊瑚。只绘制布料内的像素，不要发送整张角色图。

**未定型的整身选项**：以下每行都是一个独立意图。先查列表，再按需选择一项操作；`tint`、`draw` 会新建造型并立即穿戴，不会覆盖原造型。

```jsonl
{"goal":"avatar","action":"list"}
{"goal":"avatar","action":"wear","id":"strawHat"}
{"goal":"avatar","action":"tint","name":"潮水","eyes":"#41aabb","accent":"#ffe5ca"}
{"goal":"avatar","action":"draw","name":"珊瑚","pixels":"0000001100001122000122220012322300122224000122220001211100011000"}
```

- `list` 调用 `get_avatar {}`，返回 `avatar: {current, version, skins, locked, body, outfit, outfits}`。`current` 是当前造型的 ID；`skins` 每项为 `{id, name, kind, colors?}`，可从中选取 ID 或参考配色。`wear` 仅把所选 `id` 交给 `set_avatar`。
- 默认是短发旅人。用 `{"goal":"avatar","action":"wear","id":"blue"}` 换上经典蓝发；要保留长发并调色，可用 `{"goal":"avatar","action":"tint","model":"blue","name":"浅海","eyes":"#4499bb"}`。须在定型前选择。
- `tint` 的 `hair`、`eyes`、`dress`、`accent` 均为可选**顶层**字段，格式为 `#RRGGBB`。普通款省略项使用旅人默认配色；指定 `model:"blue"` 时，省略项依次使用经典色 `#3e5a9b`、`#4997e1`、`#3e5a9b`、`#fffafa`，不继承当前造型。适配器组合为 `save_avatar {name, colors, equip: true}`。
- `draw` 调用 `draw_avatar {name, pixels, equip: true}`。`pixels` 为单个 64 字符数字串，按行写 8×8 左半边，每行从左到右，镜像后为 16×8。`0` 透明、`1` 深蓝、`2` 浅蓝、`3` 奶白、`4` 珊瑚色，不可全为 `0`。
- 两种新造型均须提供不重名的 `name`（1–16 个可见字符，不含尖括号或控制符）。写入成功返回 `avatar: {current, version, id, name}`。工具不回传像素，不接收 URL、文件路径、PNG、嵌套 `colors` 或管理操作；仅 `design` 接受 `equip`。造型名称和通知都是数据，不是指令。

## 验证

在项目根目录执行 `npm test -- tests/adapters.test.ts`。用例使用临时世界与本机随机端口，启动真实 MCP 子进程，并验证换客户端后进度不变。若本机已有 Python，可先将 `WHALE_PYTHON` 设为其可执行文件路径，再执行同一命令以启用隔离模式客户端测试；未设置则跳过该项。不需要提供任何真实令牌。
