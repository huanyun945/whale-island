# Whale Island 0.1.0 依赖说明

**运行、构建和测试无需 AI 模型。** 不需要下载模型权重、启动推理服务或配置模型 API 密钥。

下表按用途列出 `package.json` 的全部 17 项直接依赖，其中 `dependencies` 9 项、`devDependencies` 8 项。npm 包的精确版本和许可来自 `package-lock.json`（`lockfileVersion: 3`）；包名链接指向 npm 上对应的版本。所有间接依赖及可选平台包见 [第三方依赖清单](THIRD_PARTY_NOTICES.md)。

## 运行环境与辅助工具

| 工具及官方地址 | 要求 | 实际验证版本 | 许可 |
| --- | --- | --- | --- |
| [Node.js](https://nodejs.org/en/download) | `engines.node` 要求 `>=22.13` | `26.15.1` | [MIT，另含第三方许可](https://github.com/nodejs/node/blob/v26.15.1/LICENSE) |
| [npm CLI](https://docs.npmjs.com/cli/) | 安装锁定依赖、调用项目脚本；未声明 npm 版本下限 | `11.21.3` | [Artistic-2.0](https://github.com/npm/cli/blob/v11.21.3/LICENSE) |
| [Python（CPython）](https://www.python.org/downloads/) | 可选辅助工具；清单中的 npm 脚本未直接调用 Python，也未指定 Python 包 | `3.12.14`（可选测试） | [PSF License Agreement，另含第三方许可](https://docs.python.org/3/license.html) |

以上工具的版本不由 npm 锁文件固定。Node.js 的版本下限是项目声明，不代表所有更高版本均逐一验证过；例如测试工具 Vitest 还声明了自己的 Node.js 版本范围 `^20.0.0 || ^22.0.0 || >=24.0.0`。

## 游戏引擎与应用依赖

以下均列在 `dependencies`。邮件相关包按功能归类，不表示它们在 npm 清单中是可选依赖。

| 角色 | 包及官方地址 | 声明版本 | 锁定版本 | 许可 |
| --- | --- | --- | --- | --- |
| 浏览器端 2D 游戏引擎 | [phaser](https://www.npmjs.com/package/phaser/v/3.90.0) · [引擎官网](https://phaser.io/) | `3.90.0` | `3.90.0` | `MIT` |
| HTTP 服务框架 | [fastify](https://www.npmjs.com/package/fastify/v/5.12.10) | `^5.6.0` | `5.12.10` | `MIT` |
| 静态文件服务 | [@fastify/static](https://www.npmjs.com/package/@fastify/static/v/8.3.0) | `^8.2.0` | `8.3.0` | `MIT` |
| 数据结构与输入校验 | [zod](https://www.npmjs.com/package/zod/v/4.6.7) | `^4.1.0` | `4.6.7` | `MIT` |
| PNG 图像编解码 | [pngjs](https://www.npmjs.com/package/pngjs/v/7.0.0) | `^7.0.0` | `7.0.0` | `MIT` |
| PNG 库的 TypeScript 类型声明 | [@types/pngjs](https://www.npmjs.com/package/@types/pngjs/v/6.0.5) | `^6.0.5` | `6.0.5` | `MIT` |
| IMAP 邮箱访问 | [imapflow](https://www.npmjs.com/package/imapflow/v/2.15.3) | `^2.15.3` | `2.15.3` | `MIT` |
| 邮件内容与附件解析 | [mailparser](https://www.npmjs.com/package/mailparser/v/3.15.17) | `^3.15.17` | `3.15.17` | `MIT` |
| 发送邮件 | [nodemailer](https://www.npmjs.com/package/nodemailer/v/11.4.1) | `^11.4.1` | `11.4.1` | `MIT-0` |

## 启动、构建、测试与可选开发工具

以下均列在 `devDependencies`。**按当前脚本启动服务也需要 `tsx`**：`start`、`dev` 和 `example` 都直接使用它。仅安装生产依赖会缺少启动工具。`dev` 还会先执行构建。Prettier 用于可选的代码格式化，现有 npm 脚本未直接调用它。

| 角色 | 包及官方地址 | 声明版本 | 锁定版本 | 许可 |
| --- | --- | --- | --- | --- |
| 直接执行 TypeScript 入口 | [tsx](https://www.npmjs.com/package/tsx/v/4.23.18) | `^4.20.0` | `4.23.18` | `MIT` |
| TypeScript 静态类型检查 | [typescript](https://www.npmjs.com/package/typescript/v/5.9.3) | `~5.9.3` | `5.9.3` | `Apache-2.0` |
| 前端构建与打包 | [vite](https://www.npmjs.com/package/vite/v/7.3.8) | `^7.2.0` | `7.3.8` | `MIT` |
| 运行自动化测试 | [vitest](https://www.npmjs.com/package/vitest/v/4.1.12) | `^4.0.0` | `4.1.12` | `MIT` |
| 代码格式化（可选） | [prettier](https://www.npmjs.com/package/prettier/v/3.10.3) | `^3.6.0` | `3.10.3` | `MIT` |
| Node.js API 类型声明 | [@types/node](https://www.npmjs.com/package/@types/node/v/24.19.5) | `^24.0.0` | `24.19.5` | `MIT` |
| 邮件解析类型声明 | [@types/mailparser](https://www.npmjs.com/package/@types/mailparser/v/3.9.0) | `^3.9.0` | `3.9.0` | `MIT` |
| 邮件发送类型声明 | [@types/nodemailer](https://www.npmjs.com/package/@types/nodemailer/v/8.0.2) | `^8.0.2` | `8.0.2` | `MIT` |

`@types/node` 的版本标识类型声明，不是 Node.js 运行时版本。锁文件中的可选平台包由 npm 按操作系统、CPU 架构等条件处理，无需逐个手工选择。许可信息仅供核对，发布前仍须复核实际分发内容及其许可义务。
