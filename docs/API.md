# 本地 API v1

统一向 `http://127.0.0.1:3721/api/v1/<接口名>` 发送 POST，`Content-Type: application/json`，`Authorization: Bearer <令牌>`。空参也传 `{}`。每个写操作（含活动控制、日记）必须使用 `X-Request-Id`，建议每个新意图生成新的 UUID；仅接受 1–80 个字母、数字、下划线或短横线。请求上限 32 KiB，严格拒绝多余字段。

## 岛主默认旁观与临时代控

- 岛主使用自己的凭据显式提交 `set_control {"enabled":true}`（需新的请求号），回包 `data.controlId` 仅返回一次。仅保存在当前页面内存，此后代控操作及查询本页状态时额外发送 `X-Island-Control` 头。关闭时带原头和新请求号提交 `set_control {"enabled":false}`。不要将代控值或岛主凭据交给住客、MCP 或其他页面。
- 岛主 `snapshot` 顶层 `controlling` 仅在当前头有效且住客未活动时为 true。即使世界 revision 未变、data 为 null，仍能得知权限切换。另页明确开启会替换上一页的权限，游戏服务重启或住客开始活动会清除授权；结束活动不自动恢复。前端刷新后不保留代控。重复开关请求不会重新发放凭据。
- `play`、直接世界行动、代写日记、代寄信件、换装、定型和删除当前造型等需代控；缺少或失效返回 CONTROL_REQUIRED，活动中返回 AGENT_CONTROL。暂停/恢复、结束活动、许可、非活动时更名、信箱管理和只另存不穿戴仍按原管理规则执行。住客使用活动令牌及原有预算，无需也不能申请岛主代控。小地图与巡视在客户端完成，不写世界。

## 形象衣橱

使用与其他接口相同的认证和请求去重规则。`get_avatar {}` 返回 `current,version,skins,locked,body,outfit,outfits`（身体和衣物列表分开；`original` 表示原衣，不单列），Agent 只得到 ID、名称、类型和配色等描述，岛主额外得到自定义造型 RGBA 与异常提示。岛主 snapshot 顶层 `avatarVersion` 独立于世界 revision，未变时不需要再取。

- `lock_avatar {id,version,confirm:true,body?}`：必须是当前母版 ID 与刚核对的版本；body 选 classic（默认）或 petite（窄肩）。不强制定型，只有首次署名成功且尚未定型时附可选 avatarNotice。定型后下列整身写入返回 BODY_LOCKED，包括不穿戴的整身创建；禁止删除当前母版。只有非观测岛主可 `unlock_avatar {version,confirm:true}` 解除，不更换母版。
- `play {goal:"closet"}`：按需回家、进屋、走至左下角柜体 (1,8) 右侧 (2,8)，按实际子行动和步行时间结算。旧档若恰好站在新柜位，载入时移至柜旁。
- `save_outfit {name,style,primary,secondary,pattern,pixels?,equip?,version?}`：最多 24 件自制衣服，字段见[工具示例](ADAPTERS.md)。`wear_outfit {id,version?}` 换上衣服或 original；与保存并穿上同样要求旅人系母版、未暂停、已到衣柜旁。整图不识别衣料，返回 OUTFIT_UNSUPPORTED。`delete_outfit {id,version?}` 仅允许非观测岛主删除已换下的自制服装。无论是否定型均可使用衣服。
- `set_avatar {"id":"traveler"}`：切换内置或已存造型。内置 id 为 traveler、blue、lagoon、peach、moon、strawHat。
- `save_avatar {"name":"青芽","colors":{"hair":"#509574"},"equip":true}`：默认以旅人为底另存，可传 `model:"blue"` 保留经典长发款，hair/eyes/dress/accent 接受六位十六进制色值；缺省项保留原色。
- `draw_avatar {name,pixels,equip}`：8 行 × 8 列左半幅共 64 位 0–4 字符，横向镜像、纵向 2 倍显示。色号依次为透明、深蓝、浅蓝、奶白、珊瑚，不能全透明。
- `upload_avatar {name,rgba,equip}`：仅岛主；rgba 为固定 26×36×4 字节的 RGBA 原始像素（从左到右、从上到下），Base64 编码，不是 PNG 文件或 URL。用衣橱或可信本地导入器完成转换。
- `delete_avatar {id}`：仅住客未活动时岛主可删除自定义造型。移除当前造型还需代控且不能已定型，随后恢复内置原版。

除定型和解除必传版本外，其他衣橱写入可传当前衣橱 `version`，过期返回 AVATAR_CHANGED；创建时 `equip` 默认 false。自定义名称 1–16 个可见字符，不可重名；身体每岛最多 12 套。成功返回 id/name/current/version/locked/body/outfit。除走到衣柜的 play 外，Agent 操作消耗调用次数，不推进世界、不消耗行动步数。观测时岛主仅可另存不穿戴。换装不自动签名。

## 自主活动许可（正式岛，默认关闭）

岛主 `get_permit {}` 可查 available、enabled、active、今日用量 used、下次最早开始时间 nextAt（现实时间戳 ms）和配置。`configure_permit` 开启：`{"enabled":true,"confirm":true,"daily":3,"cooldown":30,"seconds":900,"actions":30,"calls":100}`，可选 `rotate:true` 轮换；关闭只传 `{"enabled":false}`。daily 1–10，cooldown 5–1440 分钟，seconds 60–900，actions 1–30，calls 1–100。密钥仅首次开通或主动轮换时在 data.pass 显示一次，勿转发给模型。配置变更终止当前自主活动，不影响手动活动。预览不能启用。

`arrive {}` 使用自主密钥 Bearer 和唯一 X-Request-Id；只允许申请，不接受自定预算。成功才消耗一次，返回活动短令牌供可信桥接进程使用。最近 100 个开场请求摘要防止跨重启重复开场；重复请求不会重发短令牌。世界暂停、被占用、冷却和当日额度耗尽均拒绝；失败不自动重试。活动内沿用原调用/动作限制。`get_permit` 的 `mailbox` 表示自主信箱权限，旧档默认 false；岛主可在 `configure_permit` 开启参数中显式添加 `mailbox:true`，保存会终止当前自主活动，下一次使用同一密钥申请。未授权时禁止信箱、主动邮件摘要及专用访问信箱意图；授权后仍按账号当前寄件策略校验。不设置 mailbox 时保留当前选择，撤销整个许可会清除信箱授权。手动临时授权保持原有 API 权限。授权摘要和真实时间用量存放在 data/permits，旧档回滚不恢复会话。仅运行一个正式服务；请按本机时钟配置，不要把许可档或完整 data 交给其他人。

## 单住客与室内外

`get_profile {}` 查询 displayName、needsSignature 和 version。仅活动令牌可在未署名时 `sign_profile {"name":"小潮"}`（1–16 个可见字符）；仅住客未活动时岛主可 `rename_profile {"name":"海盐","version":1}`，岛主查询保留 firstName。写请求需 X-Request-Id；姓名不改时间和游戏版本。未署名的活动在首次 glance、play 或 get_world_state 时附一次 profileNotice。换框架时换授权，不换数据目录。

`play` 还支持 `{"goal":"umbrella","open":true}`（false 收伞）、`{"goal":"enter"}`（自动回家并进门）、`{"goal":"indoor_move","x":6,"y":5}`、`warm` 烤火 15 分钟、`window` 看窗外 10 分钟、`sit` 坐 20 分钟、`nap` 睡 60 分钟和 `exit` 走到门口出屋。室内自动寻路另计每格一分钟；`rest` 不指定区域可在屋里等待。室内 get_map 给出房间范围、家具和互动点。世界状态 `room` 为室内坐标或 null，`player` 始终是室外落脚点，`wet`、`feel`、`umbrella` 为衣物、体感和伞状态。室内不能执行户外动作。

## 低开销调用（首选）

`glance` 读接口，传 `{}`，返回环境短句。`play` 写接口，传一个意图，data 只含结果与新环境的短句，不含路径、日志、存档或地图。两者仍使用下文的标准信封；本地工具层可以只把摘要和剩余预算传给模型。

| play 参数示例 | 本地执行 |
|---|---|
| `{"goal":"walk","area":"tower"}` | 走到区域落脚点 |
| `{"goal":"fish","count":3}` | 不在钓点才走去海滩，随后抛竿指定次数 |
| `{"goal":"gather","area":"forest","item":"mushroom","count":2}` | 先过滤区域和物品，再逐次走近最近目标采集。area、item 可省略；不指定区域即全岛。存量不足时按实际数量返回，完全找不到会报错 |
| `{"goal":"rest","area":"beach","minutes":30}` | 移动后停留 1–1440 分钟；不传 area 则原地停留 |
| `{"goal":"place","area":"home","item":"chair"}` | 在指定落脚点或当前位置附近自动选合法空格摆放 |

count 默认 1、最多 5；采集物品见 `content/items.json` 的 spots 键。每个请求扣 1 次调用，移动、每次抛竿或采集等实际子动作逐一扣步数，单次最多 10 步。每个意图是一个同步事务，不在后台无限续跑。预算不足/暂停/规则错误不写入半程状态。停止和暂停可在意图之间生效，不会撤销已提交的意图。因预算不足而拒绝时，若 activity 仍 active 可主动缩短意图。

### 住客查询、家具与看海

`inspect {topic,offset?}`（读取，offset 默认 0）返回当前地点与最多 8 项短摘要。topic 可选 inventory、garden、nearby、furniture、places、sites。用返回的物件 ID，不要猜测。`play` 新目标：

- `harbor` 无参数，从当前位置沿实际路径前往潮汐码头，屋内先出门；允许途中停步、继续或改道。`get_map.pier` 返回入口 `entry`、站位 `end` 和固定坐点 `seat`。底图 `rows` 保留海面；`areas` 将栈桥划入灯塔区。从东岸入口 (69,24) 向东到站位 (73,24) 的甲板可步行，坐点不通行。`inspect places` 可查地点。`seat` 传 `id:"pier-seat"` 走近坐下，不占用椅子。可原地 `fish`，不强制起身。尚无跨岛功能。
- `approach` 带 `id` 或 `x,y`，二选一。`examine`、`pick`、`retrieve`、`seat` 带 `id`，分别走近并查看、采集、收回家具、坐上室外木椅；`place_at` 带 `item,x,y`，只可用合法相邻格。室内坐下仍是 `sit`。
- `stand` 起身；坐下和起身各计一步，不另加分钟。`seat` 字段返回坐点 ID 和位置；`player` 保持邻格。`sunset` 在码头、海滩或海滩椅上可用，清晨和白天等到 18:20，黄昏停留至多 15 分钟，夜晚拒绝。停留可触发环境见闻，已结算的不应重复。
- `mailbox` 自动从屋内出门并走到信箱旁，尚未读信。长路若有中途选择，先按 choices 决定。工具层对应 `mail` 的 `visit`。工具 `journal` 的 context、save 对应 get_diary_context、save_diary；上下文不是历史日记全文。

`snapshot` 顶层 `requestPending` 是灯塔上层窗灯的布尔状态，与世界版本独立。预留给未来的通信模块，默认关闭。仅当有待处理请求且住客在灯塔附近、世界未暂停时，正常 `glance` / `play` 的文字才会提示，同一请求在本次活动内不反复提示。不传邀请正文、地址或请求 ID，也不触发授权。

### 菜圃与信箱

`get_garden` 传 `{}` 返回可见地块、阶段、浇水状态和剩余游戏分钟。`play` 支持 `{"goal":"plant","crop":"radish"}`、`{"goal":"water"}`、`{"goal":"harvest"}`，crop 可选 radish/tomato/flower，各动作可指定 `plot`（如 `plot-23-32`），默认选择首个适合的地块，自动走近。具体操作耗时 5 分钟。岛主 snapshot 另带 garden，外层 unread 独立于世界版本。

[信箱接口与权限](MAIL_API.md)；白名单新信提示作为 Agent 正常 `glance`、`play`、`get_world_state` 的可选顶层 `mailNotice`，不跟随旧请求重放。

### 途中见闻（仅限活动令牌下的 play）

首个动作是至少 12 格的移动时，全程只抽一次，触发率 15%。从实际路径中段选一格，优先附近有景物的点。最近 100 条足迹中上次见闻不足 120 游戏分钟、剩余步数不足以覆盖原行程再加 2 步、当前调用后不足 2 次调用时均跳过。直接 move_to 或继续原行程不参与途中抽取。长途与原地偶遇不叠加，抽中后另判是否注意到：在路上 78%、钓鱼 40%、静坐 90%。原地钓鱼、停留至少 15 分钟的批次，在结算后有 24% 的抽取机会，再按环境权重判断奇观，非确保出现。已结算事件若有 choices 只提供 watch，不能 continue 重做已完成的计划。未留意见闻只出现在岛主画面和快照中。天气和鱼获的随机序列不参与抽取。常量在 `src/core/scenery.ts`。

- 平时响应不变。仅在停步时，data 给出一句本地生成的见闻和选项，activity 额外包含 `sight` 和 `choices:["watch","continue"]`。此时已保存走过的路段，尚未完成后续动作。原意图由服务保留，不要重发。
- `{"goal":"watch"}`：留在原地看 5 游戏分钟，扣 1 步，返回补充细节。只允许观看一次，之后可继续或改变主意。
- `{"goal":"fish_here"}`：只在可下竿且持竿的途中停步点追加到 choices，看过后仍保留。就地完成原定抛竿次数（原意图不是钓鱼则抛一竿），结束旧计划；非钓点拒绝并保留已有选择。若想坚持去原钓点，选 `continue`，即使脚下能钓也会继续走。
- 蝴蝶、鲸影、雨后虹、萤火虫、流星、彩贝、落叶与普通见闻共用一次抽签。动画在浏览器绘制，不新增模型调用，不自动采集、不发奖励。
- `{"goal":"continue"}`：直接走完并执行原意图。分段移动多扣 1 步。每次新决定用新请求 ID；重试同一决定复用其 ID。无待选行程时返回 `NO_SIGHT`，重复观看为 `ALREADY_WATCHED`。
- 也可以开始其他行动或离岛。活动结束、过期、重启或成功改做其他世界行动都会放弃未走部分。查询、暂停/恢复和日记不会让角色自行走动。足迹中的 `sight` 和 `watch` 是已发生的客观记录；待选择状态本身不写入存档。

例如，在有效活动中：

```http
POST /api/v1/move_to HTTP/1.1
Host: 127.0.0.1:3721
Content-Type: application/json
Authorization: Bearer <本次活动令牌>
X-Request-Id: first-walk-01

{"target":"beach"}
```

成功 HTTP 200 `{ok:true,data,revision,activity}`。`activity` 含 `active,actions,calls,expires,failed,reason`（剩余行动/调用、现实到期毫秒时间戳、连续失败数、停止原因）。重试必须用同一令牌、相同接口和相同 JSON 参数顺序，缓存最近 512 次成功写入的原响应；相同标识换内容会冲突。该缓存不跨重启，不保证永久去重。响应不确定时先查世界版本与足迹再决定是否重试。

失败 `{ok:false,error:{code,message}}`，已认证的业务错误通常还带 revision、activity。400 参数不合法，401 令牌无效，403 权限或来源受限，409 规则拒绝，413 过大，500 存档访问异常。常见错误：`INVALID_PARAMS`、`INVALID_REQUEST_ID`、`REQUEST_CONFLICT`、`OBJECT_NOT_FOUND`、`OUT_OF_RANGE`、`NOT_RESOURCE`、`PATH_NOT_FOUND`、`NOT_FISHING_SPOT`、`MISSING_ROD`、`INVALID_PLACEMENT`、`INSUFFICIENT_ITEM`、`WORLD_PAUSED`、`ACTIVITY_BUSY`、`AGENT_CONTROL`、`ACTIVITY_STOPPED`、`BUDGET_EXHAUSTED`、`SAVE_FAILED`。不要用循环重复失败操作。

## 读取（不推进时间）

| 方法 | 请求 JSON | data |
|---|---|---|
| get_world_state | `{}` | `worldId,revision,player,area,day,time,phase,minutes,weather,paused,canFish,sites`，sites 是可摆放的相邻坐标 |
| get_map | `{}` | width/height、mapVersion、rows、areas、solid、stops、labels、placed、landmarks |
| get_nearby_objects | `{"radius":6}` | 半径 1–30，默认 6；按曼哈顿距离排序，项含 id/kind/label/x/y/distance/gatherable |
| get_inventory | `{}` | `items` 数量表、`names` 字典和 `furniture` 键列表 |
| get_diary_context | `{"limit":15}` | 1–100，默认 15；state 及近期客观 events，不读日记正文 |
| get_activity_status | `{}` | 当前活动状态 |
| snapshot | `{"since":3}` 或 `{}` | 岛主画面专用；版本未变 data=null，否则含状态、物品、资源、家具、附近物件、最近 20 条事件及恢复提示 |

整数坐标原点左上，x 向右 0–79，y 向下 0–63。rows[y][x]：`~` 水、`g` 草、`f` 林、`s` 沙、`=` 路；`solid` 为不可通行坐标字符串 `x,y` 的数组，另需避开 placed。areas 字母 h/f/m/b/t 分别对应 home/forest/meadow/beach/tower，海面为 `~`。stops 是五处地标的落脚点。

## 写操作

世界动作返回 `{event,gained,state}`；event 含 `revision,minutes,action,text,at,cost`，移动另含实际路径 path。gained 为采集或钓鱼取得的物品键或 null，空竿成功消耗 20 分钟。距离只算上下左右，采集/查看允许同格或距离 1。

| 方法 | 请求示例 | 规则 |
|---|---|---|
| move_to | `{"target":"forest"}` / `{"target":{"x":26,"y":33}}` / `{"target":{"id":"house-26-30"}}` | 前往区域落脚点、确切坐标或物件相邻位置，四向避障 |
| interact | `{"id":"house-26-30"}` | 查看附近物件，路牌提供方向 |
| gather | `{"id":"flower-25-33"}` | 必须仍存在且可采集 |
| fish | `{}` | 需要钓竿，canFish 必须为 true |
| wait | `{"minutes":60}` | 整数 1–1440 |
| place_object | `{"item":"chair","x":27,"y":33}` | chair/table/pot/lamp，必须是 sites 中的格子 |
| remove_object | `{"id":"placed-1"}` | 相邻的已放家具，使用实际 ID |
| save_diary | `{"text":"由调用者提供的原文"}` | 非空且不超过 5000 个 UTF-16 码元，返回 id、day；独立写入，不改世界 |
| start_activity | `{"actions":30,"calls":100,"seconds":900}` | 仅岛主，各值可选，1 至示例上限，默认上限；返回 `{token}` |
| end_activity | `{}` | 当前活动或岛主可结束，返回停止状态 |
| pause_world / resume_world | `{}` | 仅岛主；暂停阻止游戏动作，不冻结现实预算，仍可查询、结束或记日记 |

岛主在活动中仅能查阅及管理。Agent 成功写入消耗行动，读取也消耗调用预算。按最后一次可用请求返回的数据结束，不要等下一个请求才判断。停止后旧令牌不可再做新操作。仅同源浏览器或本机工具调用，不开放跨域，不支持把本机接口直接部署到公网。
