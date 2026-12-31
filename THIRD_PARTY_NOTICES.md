# Whale Island 0.1.0 第三方软件许可通知

生成日期：2026-12-31（Asia/Shanghai）。对应源码包：`Whale-Island-0.1.0`；`package-lock.json` 的 SHA-256：`8e05ec2135eec589ed0f55bc7fe6d99bd659bb8d0eedb4bcf2f45fcf7978794f`。

本文件是 `Whale-Island-0.1.0` 源码分发包的第三方 npm 依赖许可通知。以下内容由锁文件、已安装包的 `package.json` 与许可文件、以及未安装的可选包在 npm registry / unpkg 上的对应版本数据汇总生成；生成脚本放在交付包之外的临时目录，未随包分发。

## 生成方式与覆盖

- **安装方式**：把交付包复制到纯 ASCII 临时目录后执行 `npm ci`（本机 Node.js 26.15.1、npm 11.21.3、Windows x64）。npm 11 对 `esbuild@0.28.2` 的 install-scripts 告警出现，但未阻断安装，之后 `npm run build` 成功。
- **已安装包（156 条）**：读取 `node_modules/<pkg>/package.json` 的 `name`、`version`、`license`、`author`、`repository`，并读取包根目录的 `LICENSE`、`COPYING`、`NOTICE` 文件。
- **未安装的可选包（50 条，平台不匹配）**：从 npm registry 版本元数据读取上述字段，并用 unpkg 对应版本的文件清单确认和读取包根目录的许可文件。其中 24 个 `@rollup/rollup-*` 平台包和 `fsevents` 取得许可文件；25 个 `@esbuild/*` 平台包没有独立许可文件，沿用主包 `esbuild@0.28.2` 的 MIT 许可。
- **原文处理**：许可文本只统一换行符（CRLF → LF）并去掉 UTF-8 BOM，未改写其他内容。逐包元数据默认来自已安装包 `package.json`；未安装包来自 npm registry；`abstract-logging@2.0.1` 的许可文本来自其 README 链接的作者许可页（HTML 转文字，见附录来源说明）。
- **覆盖**：锁文件 `packages` 中除项目根条目外共 **206 条**记录（206 个 `name@version`、202 个不同包名）。直接依赖 17 条（`dependencies` 9 条、`devDependencies` 8 条），间接依赖 189 条；锁文件标记 `dev` 的 98 条、标记 `optional` 的 53 条。
- **许可文本覆盖**：206 条全部有许可表达式归属；**178 条**有包内或发布包内许可文件（153 条来自已安装包，25 条来自未安装包的 unpkg 文件）；**26 条** `@esbuild/*` 平台二进制包沿用主包 `esbuild@0.28.2` 的 MIT 许可（不单独附原文）；**1 条** `abstract-logging@2.0.1` 包内无许可文件，其 README 的 License 节链接到作者 MIT 许可页，已按该页补入文本；**1 条** `stackback@0.0.2` 仍无许可原文，留待人工核对。
- **本轮补齐核对**：26 个 `@esbuild/*` 平台包（含已安装的 `@esbuild/win32-x64` 和 25 个未安装平台包）的 `package.json`/registry 元数据中 `license` 均为 `MIT`、`repository` 均为 `git+https://github.com/evanw/esbuild.git`，与主包 `esbuild@0.28.2` 一致；这些平台二进制包沿用主包 MIT 许可。
- **计数口径**：许可分布按各包 `package.json`（或 registry）的 `license` 字段原样计数，不合并 `OR` 分支、不按名称去重；同一包名不同版本分别计数。

## 许可分布汇总

| SPDX 表达式（原样） | 条数 |
| --- | ---: |
| `MIT` | 178 |
| `ISC` | 11 |
| `BlueOak-1.0.0` | 8 |
| `BSD-3-Clause` | 5 |
| `Apache-2.0` | 2 |
| `(MIT OR EUPL-1.1+)` | 1 |
| `MIT-0` | 1 |
| **合计** | **206** |

说明：`vite`、`vitest`、`rollup` 的 `LICENSE.md` 还列出随发布产物附带的依赖许可，包括 BSD-2-Clause、CC0-1.0、0BSD、BSL-1.0、Unicode-3.0、Unlicense、Zlib、Apache-2.0 WITH LLVM-exception 等；这些不在上述 206 条包的 `license` 字段计数中，全文见「随包附加声明与内嵌依赖许可原文」。

## 许可原文

以下按 SPDX 表达式列出许可正文，每个正文只列一次。出现额外声明、不同条款措辞或随包附带的第三方许可时，见下一节及逐包条目。

### MIT

共 178 条。不同包的 MIT 文件在换行、缩进、标点和版权行上有差别，条款实质相同；有额外声明的包（如 `pathe`、`encoding-japanese`）以及 `vite`、`vitest`、`rollup` 的 `LICENSE.md` 已在下一节全文收录。其中 26 个 `@esbuild/*` 平台包沿用主包 `esbuild@0.28.2` 的 MIT 许可（无独立许可文件）；`abstract-logging@2.0.1` 的许可文本见附录。

原文照录自 `@fastify/accept-negotiator@2.1.4` 的 `LICENSE`（sha256 `e2d09f74a77005e85e9f9bd501e3b7599ccae19d918538461196dde42f7f1b97`）。该版权行只属于该包；所有包的版权行见「逐包条目」。

```text
MIT License

Copyright (c) 2022-present The Fastify team <https://github.com/fastify/fastify#team>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### MIT-0

共 1 条：`nodemailer@11.4.1`。该包声明的正文保留了 “subject to the following conditions:” 字样，但后面没有列出任何条件；`imapflow@2.15.3` 与 `mailparser@3.15.17` 声明 MIT，却使用与本文件相同的正文，已列入「待人工核对」。

原文照录自 `nodemailer@11.4.1` 的 `LICENSE`（sha256 `4f814dcacd2da618d62829ea1f6238701cf421f18a6b36c91c5d8212245e2c78`）。

```text
Copyright (c) 2011-2023 Andris Reinman

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### ISC

共 11 条。以下取自 `semver@7.8.6` 的 `LICENSE`；少数包为同条款的排版变体。

原文照录自 `semver@7.8.6` 的 `LICENSE`（sha256 `4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b`）。

```text
The ISC License

Copyright (c) Isaac Z. Schlueter and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

### BSD-3-Clause（常见表单）

共 5 条。以下为常见三条款表单，取自 `source-map-js@1.3.0` 的 `LICENSE`。

原文照录自 `source-map-js@1.3.0` 的 `LICENSE`（sha256 `6cb0631f71c7749763fd3dd1d5bee52dd1070ec17f2edc1710079ad070bd2fbd`）。

```text

Copyright (c) 2009-2011, Mozilla Foundation and contributors
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the names of the Mozilla Foundation nor the names of project
  contributors may be used to endorse or promote products derived from this
  software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### BSD-3-Clause（第三条款措辞变体）

`fast-uri@3.1.9`、`fast-uri@4.2.4` 与 `light-my-request@6.8.4` 的第三条款写作 “The names of any contributors may not be used to endorse or promote …”，结构仍为三条款 BSD。以下取自 `fast-uri@4.2.4` 的 `LICENSE`；`light-my-request@6.8.4` 的贡献者列表不同，全文见下一节。

原文照录自 `fast-uri@4.2.4` 的 `LICENSE`（sha256 `b010b0dfdfdb23d7396e03b82cd4621fc9bb8f95d6b0aea70b9c24e12074c786`）。

```text
Copyright (c) 2011-2021, Gary Court until https://github.com/garycourt/uri-js/commit/a1acf730b4bba3f1097c9f52e7d9d3aba8cdcaae
Copyright (c) 2021-present The Fastify team <https://github.com/fastify/fastify#team>
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:
    * Redistributions of source code must retain the above copyright
      notice, this list of conditions and the following disclaimer.
    * Redistributions in binary form must reproduce the above copyright
      notice, this list of conditions and the following disclaimer in the
      documentation and/or other materials provided with the distribution.
    * The names of any contributors may not be used to endorse or promote
      products derived from this software without specific prior written
      permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDERS AND CONTRIBUTORS BE LIABLE FOR ANY
DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

                                  *   *   *

The complete list of contributors can be found at:
- https://github.com/garycourt/uri-js/graphs/contributors
```

### Apache-2.0

共 2 条：`typescript@5.9.3` 与 `expect-type@1.4.0`。以下取自 `typescript@5.9.3` 的 `LICENSE.txt`（该文件未列版权行）。`expect-type@1.4.0` 的 `LICENSE` 在 Apache 全文前有短声明和 “Copyright 2024 Misha Kaletsky”，正文同为 Apache-2.0。

原文照录自 `typescript@5.9.3` 的 `LICENSE.txt`（sha256 `a5e9f9b1575301c7a7a03508fdaa2e05a918cc17fd21c6e898096a96d6a34f61`）。

```text
Apache License

Version 2.0, January 2004

http://www.apache.org/licenses/ 

TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

1. Definitions.

"License" shall mean the terms and conditions for use, reproduction, and distribution as defined by Sections 1 through 9 of this document.

"Licensor" shall mean the copyright owner or entity authorized by the copyright owner that is granting the License.

"Legal Entity" shall mean the union of the acting entity and all other entities that control, are controlled by, or are under common control with that entity. For the purposes of this definition, "control" means (i) the power, direct or indirect, to cause the direction or management of such entity, whether by contract or otherwise, or (ii) ownership of fifty percent (50%) or more of the outstanding shares, or (iii) beneficial ownership of such entity.

"You" (or "Your") shall mean an individual or Legal Entity exercising permissions granted by this License.

"Source" form shall mean the preferred form for making modifications, including but not limited to software source code, documentation source, and configuration files.

"Object" form shall mean any form resulting from mechanical transformation or translation of a Source form, including but not limited to compiled object code, generated documentation, and conversions to other media types.

"Work" shall mean the work of authorship, whether in Source or Object form, made available under the License, as indicated by a copyright notice that is included in or attached to the work (an example is provided in the Appendix below).

"Derivative Works" shall mean any work, whether in Source or Object form, that is based on (or derived from) the Work and for which the editorial revisions, annotations, elaborations, or other modifications represent, as a whole, an original work of authorship. For the purposes of this License, Derivative Works shall not include works that remain separable from, or merely link (or bind by name) to the interfaces of, the Work and Derivative Works thereof.

"Contribution" shall mean any work of authorship, including the original version of the Work and any modifications or additions to that Work or Derivative Works thereof, that is intentionally submitted to Licensor for inclusion in the Work by the copyright owner or by an individual or Legal Entity authorized to submit on behalf of the copyright owner. For the purposes of this definition, "submitted" means any form of electronic, verbal, or written communication sent to the Licensor or its representatives, including but not limited to communication on electronic mailing lists, source code control systems, and issue tracking systems that are managed by, or on behalf of, the Licensor for the purpose of discussing and improving the Work, but excluding communication that is conspicuously marked or otherwise designated in writing by the copyright owner as "Not a Contribution."

"Contributor" shall mean Licensor and any individual or Legal Entity on behalf of whom a Contribution has been received by Licensor and subsequently incorporated within the Work.

2. Grant of Copyright License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare Derivative Works of, publicly display, publicly perform, sublicense, and distribute the Work and such Derivative Works in Source or Object form.

3. Grant of Patent License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable (except as stated in this section) patent license to make, have made, use, offer to sell, sell, import, and otherwise transfer the Work, where such license applies only to those patent claims licensable by such Contributor that are necessarily infringed by their Contribution(s) alone or by combination of their Contribution(s) with the Work to which such Contribution(s) was submitted. If You institute patent litigation against any entity (including a cross-claim or counterclaim in a lawsuit) alleging that the Work or a Contribution incorporated within the Work constitutes direct or contributory patent infringement, then any patent licenses granted to You under this License for that Work shall terminate as of the date such litigation is filed.

4. Redistribution. You may reproduce and distribute copies of the Work or Derivative Works thereof in any medium, with or without modifications, and in Source or Object form, provided that You meet the following conditions:

You must give any other recipients of the Work or Derivative Works a copy of this License; and

You must cause any modified files to carry prominent notices stating that You changed the files; and

You must retain, in the Source form of any Derivative Works that You distribute, all copyright, patent, trademark, and attribution notices from the Source form of the Work, excluding those notices that do not pertain to any part of the Derivative Works; and

If the Work includes a "NOTICE" text file as part of its distribution, then any Derivative Works that You distribute must include a readable copy of the attribution notices contained within such NOTICE file, excluding those notices that do not pertain to any part of the Derivative Works, in at least one of the following places: within a NOTICE text file distributed as part of the Derivative Works; within the Source form or documentation, if provided along with the Derivative Works; or, within a display generated by the Derivative Works, if and wherever such third-party notices normally appear. The contents of the NOTICE file are for informational purposes only and do not modify the License. You may add Your own attribution notices within Derivative Works that You distribute, alongside or as an addendum to the NOTICE text from the Work, provided that such additional attribution notices cannot be construed as modifying the License. You may add Your own copyright statement to Your modifications and may provide additional or different license terms and conditions for use, reproduction, or distribution of Your modifications, or for any such Derivative Works as a whole, provided Your use, reproduction, and distribution of the Work otherwise complies with the conditions stated in this License.

5. Submission of Contributions. Unless You explicitly state otherwise, any Contribution intentionally submitted for inclusion in the Work by You to the Licensor shall be under the terms and conditions of this License, without any additional terms or conditions. Notwithstanding the above, nothing herein shall supersede or modify the terms of any separate license agreement you may have executed with Licensor regarding such Contributions.

6. Trademarks. This License does not grant permission to use the trade names, trademarks, service marks, or product names of the Licensor, except as required for reasonable and customary use in describing the origin of the Work and reproducing the content of the NOTICE file.

7. Disclaimer of Warranty. Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

8. Limitation of Liability. In no event and under no legal theory, whether in tort (including negligence), contract, or otherwise, unless required by applicable law (such as deliberate and grossly negligent acts) or agreed to in writing, shall any Contributor be liable to You for damages, including any direct, indirect, special, incidental, or consequential damages of any character arising as a result of this License or out of the use or inability to use the Work (including but not limited to damages for loss of goodwill, work stoppage, computer failure or malfunction, or any and all other commercial damages or losses), even if such Contributor has been advised of the possibility of such damages.

9. Accepting Warranty or Additional Liability. While redistributing the Work or Derivative Works thereof, You may choose to offer, and charge a fee for, acceptance of support, warranty, indemnity, or other liability obligations and/or rights consistent with this License. However, in accepting such obligations, You may act only on Your own behalf and on Your sole responsibility, not on behalf of any other Contributor, and only if You agree to indemnify, defend, and hold each Contributor harmless for any liability incurred by, or claims asserted against, such Contributor by reason of your accepting any such warranty or additional liability.

END OF TERMS AND CONDITIONS
```

### BlueOak-1.0.0

共 8 条。以下取自 `jackspeak@4.2.3` 的 `LICENSE.md`（纯 Blue Oak 文本；许可正文没有单独版权行）。`@isaacs/cliui@9.0.0`、`glob@11.1.0`、`package-json-from-dist@1.0.1` 的 `LICENSE.md` 带有额外前置说明，全文见下一节。

原文照录自 `jackspeak@4.2.3` 的 `LICENSE.md`（sha256 `2c7c5d22ed5a8ee968c64757710979afcd77438c48b4a265b94e615babd8a901`）。

```text
# Blue Oak Model License

Version 1.0.0

## Purpose

This license gives everyone as much permission to work with
this software as possible, while protecting contributors
from liability.

## Acceptance

In order to receive this license, you must agree to its
rules. The rules of this license are both obligations
under that agreement and conditions to your license.
You must not do anything with this software that triggers
a rule that you cannot or will not follow.

## Copyright

Each contributor licenses you to do everything with this
software that would otherwise infringe that contributor's
copyright in it.

## Notices

You must ensure that everyone who gets a copy of
any part of this software from you, with or without
changes, also gets the text of this license or a link to
<https://blueoakcouncil.org/license/1.0.0>.

## Excuse

If anyone notifies you in writing that you have not
complied with [Notices](#notices), you can keep your
license by taking all practical steps to comply within 30
days after the notice. If you do not do so, your license
ends immediately.

## Patent

Each contributor licenses you to do everything with this
software that would otherwise infringe any patent claims
they can license or become able to license.

## Reliability

No contributor can revoke this license.

## No Liability

**_As far as the law allows, this software comes as is,
without any warranty or condition, and no contributor
will be liable to anyone for any damages related to this
software or this license, under any kind of legal claim._**
```

### (MIT OR EUPL-1.1+)

共 1 条：`@zone-eu/mailsplit@5.4.34`。元数据声明为二选一，包内同时附有 `LICENSE.MIT`（与上方 MIT 正文相同）和 `LICENSE.EUPL-1.2`。声明的表达式写 `EUPL-1.1+`，所附文本为 v1.2（属于 1.1 或更高版本）；所附 EUPL 文本为爱沙尼亚语。以下为 `LICENSE.EUPL-1.2` 原文。

原文照录自 `@zone-eu/mailsplit@5.4.34` 的 `LICENSE.EUPL-1.2`（sha256 `1dc969d706e1c7f06961186aadb674ed4886a669fe91b31914ac4fd8dbec83dc`）。

```text
EUROOPA LIIDU TARKVARA VABA KASUTUSE LITSENTS v. 1.2
EUPL © Euroopa Liit 2007, 2016

Euroopa Liidu tarkvara vaba kasutuse litsents („EUPL“) kehtib allpool määratletud teose suhtes, mida levitatakse vastavalt käesoleva litsentsi tingimustele. Teost on keelatud kasutada muul viisil kui vastavalt käesoleva litsentsi tingimustele niivõrd, kuivõrd sellise kasutamise suhtes kehtivad teose autoriõiguse omaja õigused).

Teost levitatakse vastavalt käesoleva litsentsi tingimustele, kui allpool määratletud litsentsiandja paneb vahetult teose autoriõiguse märke järele järgmise märke:

Litsentsitud EUPL alusel

või on muul viisil väljendanud soovi litsentsida originaalteos EUPL alusel.

1. Mõisted
Käesolevas litsentsis kasutatakse järgmisi mõisteid:

— „litsents“ – käesolev litsents;

— „originaalteos“ – teos või tarkvara, mida litsentsiandja käesoleva litsentsi alusel levitab või edastab ning mis on kättesaadav lähtekoodina ja teatavatel juhtudel ka täitmiskoodina;

— „tuletatud teos“ – teos või tarkvara, mida litsentsisaajal on olnud võimalik luua tuginedes originaalteosele või selle muudetud versioonile. Käesolevas litsentsis ei määratleta muudatuse ulatust või sõltuvust originaalteosest, mis on vajalik selleks, et klassifitseerida teos tuletatud teoseks; selline ulatus määratakse kindlaks vastavalt artiklis 15 nimetatud riigis kehtivatele autoriõigust käsitlevatele õigusaktidele;

— „teos“ – originaalteos või sellest tuletatud teosed;

— „lähtekood“ – teose inimloetav vorm, mida inimestel on kõige lihtsam uurida ja muuta;

— „täitmiskood“ – igasugune kood, mille on tavaliselt koostanud arvuti ja mis on mõeldud arvuti poolt programmina tõlgendamiseks;

— „litsentsiandja“ – füüsiline või juriidiline isik, kes levitab või edastab teost litsentsi alusel;

— „edasiarendaja“ – füüsiline või juriidiline isik, kes muudab teost litsentsi alusel või osaleb muul moel tuletatud teose loomises;

— „litsentsisaaja“ või „Teie“ – iga füüsiline või juriidiline isik, kes kasutab teost ükskõik mis moel vastavalt litsentsi tingimustele;

— „levitamine“ või „edastamine“ – teose koopiate müümine, teisele isikule andmine, laenutamine, rentimine, levitamine, edastamine, ülekandmine või teose koopiate või selle oluliste funktsioonide muul viisil teistele füüsilistele või juriidilistele isikutele kättesaadavaks tegemine võrgus või võrguväliselt.

2. Litsentsiga antavate õiguste ulatus
Käesolevaga annab litsentsiandja Teile ülemaailmse, tasuta, all-litsentsi andmise õigusega lihtlitsentsi, mille alusel võite teha originaalteose autoriõiguse kehtivusaja jooksul järgmist:

— kasutada teost mis tahes eesmärgil ja mis tahes viisil,

— teost reprodutseerida,

— teost muuta ja luua teosel põhinevaid tuletatud teoseid,

— teost või selle koopiaid üldsusele edastada, sealhulgas neid kättesaadavaks teha või eksponeerida, samuti avalikult esitada,

— teost või selle koopiaid levitada,

— teost või selle koopiaid laenutada ja rentida,

— anda all-litsentse teose või selle koopiate suhtes kehtivate õiguste kohta.

Neid õigusi võib teostada mistahes praegu tuntud või hiljem leiutatud keskkonnas, toel või formaadis, ja sellises ulatuses, nagu lubab kohaldatav õigus.

Riikides, kus kehtivad isiklikud õigused, loobub litsentsiandja seadusega lubatud ulatuses oma õigusest teostada isiklikke õigusi, et oleks võimalik eespool loetletud varalisi õigusi litsentsida.

Litsentsiandja annab litsentsisaajale tasuta lihtlitsentsi kõigi litsentsiandjale kuuluvate patentide kasutamiseks ulatuses, mis on vajalik teose suhtes käesoleva litsentsiga antud õiguste kasutamiseks.

3. Lähtekoodi edastamine
Litsentsiandja võib teose kättesaadavaks teha kas lähtekoodi või täitmiskoodi kujul. Kui teos tehakse kättesaadavaks täitmiskoodi kujul, lisab litsentsiandja igale tema poolt levitatavale teose koopiale lähtekoodi masinloetava koopia või näitab teose autoriõiguse märke järele lisatud märkega ära hoidla, kust lähtekood on kergesti ja tasuta kättesaadav seni, kuni litsentsiandja jätkab teose levitamist või edastamist.

4. Autoriõiguse piiramine
Käesolev litsents ei võta litsentsisaajalt võimalusi, mis tulenevad teose õiguste omaja ainuõiguste suhtes kehtestatud eranditest või ainuõiguste piiramisest, nende õiguste ammendumisest või muudest nende õiguste suhtes kohaldatavatest piirangutest.

5. Litsentsisaaja kohustused
Eespool nimetatud õigused antakse litsentsisaajale tingimusel, et ta peab kinni teatavatest piirangutest ja täidab teatavaid talle pandud kohustusi. Need kohustused on järgmised:

Õigus autorsusele. Litsentsisaaja hoiab puutumatuna kõik autoriõiguse, patentide ja kaubamärkide kohta käivad märked ja kõik märked, mis viitavad litsentsile ja garantii puudumisele. Litsentsisaaja peab teose iga tema poolt levitatavale või edastatavale koopiale lisama nimetatud märgete koopiad ja litsentsi koopia. Litsentsisaaja peab tagama, et iga tuletatud teos kannab selget märget selle kohta, et teost on muudetud ja muutmise kuupäeva.
Klausel vaba kasutamise tagamise kohta (copyleft). Kui litsentsisaaja levitab või edastab originaalteose või tuletatud teoste koopiaid, toimub see levitamine või edastamine vastavalt käesoleva litsentsi tingimustele või käesoleva litsentsi hilisema versiooni tingimustele, välja arvatud juhul, kui originaalteost levitatakse ainult vastavalt litsentsi käesolevale versioonile (näiteks märkides „ainult EUPL v.1.2“). Litsentsisaaja ei tohi (litsentsiandjaks saades) teosele või tuletatud teosele lisada ega kehtestada mingeid lisatingimusi, mis muudavad või piiravad litsentsi tingimusi.
Ühilduvuse klausel. Kui litsentsisaaja levitab või edastab tuletatud teoseid või nende koopiaid, mis põhinevad nii teosel kui ka teisel, käesoleva litsentsiga ühilduva litsentsi alusel litsentsitud teosel, võib see levitamine või edastamine toimuda vastavalt nimetatud ühilduva litsentsi tingimustele. Käesolevas klauslis tähendab „ühilduv litsents“ käesoleva litsentsi lisas loetletud litsentse. Kui litsentsisaaja ühilduvale litsentsile vastavad kohustused on vastuolus tema kohustustega vastavalt käesolevale litsentsile, loetakse kehtivaks ühilduva litsentsi kohased kohustused.
Lähtekoodi lisamine. Teose koopiate levitamisel või edastamisel lisab litsentsisaaja igale koopiale lähtekoodi masinloetava koopia või näitab ära hoidla, kust lähtekood on kergesti ja tasuta kättesaadav seni, kuni litsentsisaaja jätkab teose levitamist või edastamist.
Õiguskaitse. Käesoleva litsentsiga ei anta luba kasutada litsentsiandja ärinimesid, kaubamärke, teenindusmärke või nimesid, välja arvatud juhul, kui see on vajalik mõistlikuks ja tavapäraseks kasutamiseks teose päritolu kirjeldamisel ja autoriõiguse märke sisu reprodutseerimisel.
6. Autorsuse ahel
Esialgne litsentsiandja tagab, et käesoleva litsentsiga antav autoriõigus originaalteosele kuulub talle või on talle litsentsitud ja et tal on õigus seda litsentsiga edasi anda.

Iga edasiarendaja tagab, et autoriõigus tema poolt teosele tehtavatele muudatustele kuulub talle või on talle litsentsitud ja et tal on õigus litsentsi anda.

Iga kord, kui Te võtate vastu litsentsi, annavad esialgne litsentsiandja ja hilisemad edasiarendajad Teile litsentsi nende osaluse kasutamiseks teoses vastavalt käesoleva litsentsi tingimustele.

7. Garantii puudumine
Teos on veel pooleli ja arvukad edasiarendajad parendavad seda järjepidevalt. See ei ole lõpetatud teos ja võib seetõttu sisaldada defekte ja programmivigu, mis on omased seda liiki arendustegevusele.

Seetõttu levitatakse teost litsentsi alusel „sellisena, nagu see on“ ilma teose suhtes kehtiva garantiita, muu hulgas garantiita kaubandusliku kvaliteedi kohta, garantiita sobivuse kohta mingi kindla eesmärgi jaoks, garantiita defektide ja vigade puudumise kohta, garantiita täpsuse kohta ja selle kohta, et ei ole rikutud muid intellektuaalse omandi õigusi peale käesoleva litsentsi artiklis 6 nimetatud autoriõiguse.

Käesolev garantii puudumise klausel on litsentsi oluline osa ja teosele õiguste andmise eeltingimus.

8. Vastutuse välistamine
Välja arvatud tahtliku õiguserikkumise või füüsilistele isikutele tekitatud otsese kahju puhul, ei vastuta litsentsiandja mitte mingil juhul litsentsi või teose kasutamise tagajärjel tekkinud mistahes otsese või kaudse, varalise või moraalse kahju eest, muu hulgas maineväärtuse langusest tekkinud kahju, tööseisakute, arvutirikke ja talitlushäirete, andmete kadumise ja ärikahju eest, isegi juhul kui litsentsiandjat on sellise kahju tekkimise võimalikkusest teavitatud. Litsentsiandja vastutab siiski vastavalt tootevastutust käsitlevatele õigusaktidele niivõrd, kuivõrd need õigusaktid on teose suhtes kohaldatavad.

9. Lisakokkulepped
Teose levitamisel võite Te sõlmida lisakokkuleppe, milles määratakse kindlaks käesoleva litsentsiga vastavuses olevad kohustused või teenused. Kuid kui olete nõus võtma kohustusi, võite Te tegutseda ainult iseenda nimel ja vastutusel, mitte esialgse litsentsiandja või teiste edasiarendajate nimel, ja ainult juhul, kui Te nõustute vabastama edasiarendajad vastutusest, kaitsma ja hoidma neid kahju tekkimise eest vastutuse või nõuete osas, mida nende vastu võidakse esitada selle tagajärjel, et Teie pakute garantiid või võtate lisavastutuse.

10. Litsentsiga nõustumine
Käesoleva litsentsi sätetega saab nõustuda, klõpsates ikoonile „Nõustun“ litsentsi teksti näitava akna all või väljendades nõusolekut muul sarnasel viisil vastavalt kehtivatele õigusaktidele. Sellele ikoonile klõpsates väljendate selgelt ja pöördumatult oma nõusolekut käesoleva litsentsi ja kõigi selle tingimuste suhtes.

Samuti nõustute pöördumatult käesoleva litsentsi ja kõigi selle tingimustega, kui teostate Teile käesoleva litsentsi artikliga 2 antud õigusi, näiteks kasutate teost, loote tuletatud teose või levitate või edastate teost või selle koopiaid.

11. Üldsuse teavitamine
Juhul, kui Te kasutate teose levitamiseks või edastamiseks elektroonilisi sidevahendeid (näiteks võimaldate teose allalaadimist veebisaidilt), tuleb levitamiskanalil või andmekandjal (näiteks veebisaidil) teha üldsusele kättesaadavaks vähemalt kohaldatava õiguse alusel kohustuslik teave litsentsiandja ja litsentsi kohta ning selle kohta, kuidas see on litsentsisaajale kättesaadav, litsentsilepingu sõlmimise kohta ja selle kohta, kuidas litsentsisaaja saab litsentsi säilitada ja reprodutseerida.

12. Litsentsi lõppemine
Litsents ja sellega antud õigused lõppevad automaatselt juhul, kui litsentsisaaja rikub litsentsi tingimusi.

Sellise lõppemise korral ei lõpe ühegi sellise isiku litsents, kes sai teose litsentsisaajalt vastavalt litsentsi tingimustele, juhul kui see isik täidab jätkuvalt litsentsi tingimusi.

13. Muud sätted
Ilma et see piiraks litsentsi artikli 9 kohaldamist, sisaldab litsents kogu kokkulepet, mis osapoolte vahel seose teosega on.

Kui mõni litsentsi säte on vastavalt kohaldatavatele õigusaktidele kehtetu või seda ei ole võimalik jõustada, ei mõjuta see litsentsi kui terviku kehtivust ega jõustatavust. Sellist sätet tõlgendatakse või muudetakse nii nagu vaja, et see kehtiks ja saaks tagada selle täitmise.

Euroopa Komisjon võib avaldada käesoleva litsentsi muid keeleversioone või uusi versioone või lisa uuendatud versioone, kuivõrd see on vajalik ja mõistlik, vähendamata sellega litsentsiga antavate õiguste ulatust. Litsentsi uued versioonid avaldatakse kordumatu versiooninumbriga.

Käesoleva litsentsi kõik keeleversioonid, mille Euroopa Komisjon on heaks kiitnud, on võrdväärsed. Osapooled võivad kasutada enda valitud keeleversiooni.

14. Kohtualluvus
Ilma et see piiraks konkreetse osapooltevahelise kokkuleppe kohaldamist,

— kuuluvad käesoleva litsentsi tõlgendamisest tulenevad kohtuvaidlused Euroopa Liidu institutsioonide, organite, büroode või asutuste kui litsentsiandja ja mistahes litsentsisaaja vahel Euroopa Liidu Kohtu pädevusse, nagu on sätestatud Euroopa Liidu toimimise lepingu artiklis 272,

— kuuluvad käesoleva litsentsi tõlgendamisest tulenevad kohtuvaidlused muude osapoolte vahel selle pädeva kohtu ainupädevusse, kelle tööpiirkonnas asub litsentsiandja elukoht või peamine tegevuskoht.

15. Kohaldatav õigus
Ilma et see piiraks konkreetse osapooltevahelise kokkuleppe kohaldamist,

— kohaldatakse käesoleva litsentsi suhtes selle Euroopa Liidu liikmesriigi õigust, kus paikneb litsentsiandja peakorter, elukoht või asukoht,

— kohaldatakse litsentsi suhtes Belgia õigust, kui litsentsiandja peakorter, elukoht või asukoht asub väljaspool Euroopa Liidu liikmesriike.

Liide
Euroopa Liidu tarkvara vaba kasutuse litsentsi artiklis 5 osutatud „ühilduvad litsentsid“ on järgmised:

— GNU General Public License (GPL) v. 2, v. 3

— GNU Affero General Public License (AGPL) v. 3

— Open Software License (OSL) v. 2.1, v. 3.0

— Eclipse Public License (EPL) v. 1.0

— CeCILL v. 2.0, v. 2.1

— Mozilla Public Licence (MPL) v. 2

— GNU Lesser General Public Licence (LGPL) v. 2.1, v. 3

— Creative Commons Attribution-ShareAlike v. 3.0 Unported (CC BY-SA 3.0) muude teoste puhul peale tarkvara

— European Union Public Licence (EUPL) v. 1.1, v. 1.2

— Québec Free and Open-Source Licence – Reciprocity (LiLiQ-R) or Strong Reciprocity (LiLiQ-R+)

Euroopa Komisjon võib käesolevat lisa ajakohastada loetletud litsentside hilisemate versioonidega ilma, et peaks selleks koostama EUPLi uue versiooni, eeldusel et nende litsentsidega tagatakse käesoleva litsentsi artiklis 2 sätestatud õigused ja kaitstakse hõlmatud lähtekoodi eksklusiivse omastamise eest.

Kõigi muude käesoleva liite muudatuste või täienduste jaoks on vaja koostada EUPLi uus versioon.
```

## 随包附加声明与内嵌依赖许可原文

以下按许可文件内容去重、全文照录；`abstract-logging@2.0.1` 的许可文本来自其 README 链接的作者许可页，来源在该节单独注明。它们包含锁文件包自身主要许可之外的声明，或随包附带的第三方许可；不计入上面的许可表达式分布。`vite`、`vitest`、`rollup` 的 `LICENSE.md` 明确列出了随发布产物附带的依赖许可（包括 BSD-2-Clause、CC0-1.0、0BSD、BSL-1.0、Unicode-3.0、Unlicense、Zlib、Apache-2.0 WITH LLVM-exception 等），因此完整收录。

### abstract-logging 的许可文本（README 链接页）

- 适用包：`abstract-logging@2.0.1`
- 来源：npm 包内与 GitHub 仓库（`master`、`v2.0.0`、`v2.0.1`）均无 LICENSE/COPYING/NOTICE 文件；该包 `README.md` 的 “License” 节写明 `MIT License` 并链接 `http://jsumners.mit-license.org/`。以下为 2026-12-31 抓取 `https://jsumners.mit-license.org/` 后按 HTML 转成的文本（网页邮箱经混淆，已按包内 author 字段还原为 james.sumners@gmail.com）；sha256（LF 文本）`af15a41ce02371f77476b7a201e036c0ae6c5d6d2a233b4e5f0fd5fca123457e`。该页版权年份由页面按访问年份生成，抓取时显示 2026。

```text
The MIT License (MIT)

Copyright © 2026 James Sumners <james.sumners@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the “Software”), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

### @isaacs/cliui 的 `LICENSE.md`

- 适用包：`@isaacs/cliui@9.0.0`
- 来源：来自已安装包的 `node_modules`；sha256（LF 文本）`c58416e852f7603cc1c7c5f7582e8cc7b1934d7bcb5456d64ada379d6770da45`。

```text
Several modules are vendored under `./src`, which are used and
distributed according to their respective licenses, each provided
in the same directory as the code.

Everything else is released under the following license.

----

# Blue Oak Model License

Version 1.0.0

## Purpose

This license gives everyone as much permission to work with
this software as possible, while protecting contributors
from liability.

## Acceptance

In order to receive this license, you must agree to its
rules. The rules of this license are both obligations
under that agreement and conditions to your license.
You must not do anything with this software that triggers
a rule that you cannot or will not follow.

## Copyright

Each contributor licenses you to do everything with this
software that would otherwise infringe that contributor's
copyright in it.

## Notices

You must ensure that everyone who gets a copy of
any part of this software from you, with or without
changes, also gets the text of this license or a link to
<https://blueoakcouncil.org/license/1.0.0>.

## Excuse

If anyone notifies you in writing that you have not
complied with [Notices](#notices), you can keep your
license by taking all practical steps to comply within 30
days after the notice. If you do not do so, your license
ends immediately.

## Patent

Each contributor licenses you to do everything with this
software that would otherwise infringe any patent claims
they can license or become able to license.

## Reliability

No contributor can revoke this license.

## No Liability

**_As far as the law allows, this software comes as is,
without any warranty or condition, and no contributor
will be liable to anyone for any damages related to this
software or this license, under any kind of legal claim._**
```

### encoding-japanese 的 `LICENSE`

- 适用包：`encoding-japanese@2.5.0`
- 来源：来自已安装包的 `node_modules`；sha256（LF 文本）`a0977543d7fb164a7bd5e3cb317161ca8a8f679a4e4b9dcecb93c1c499e6dceb`。

```text
MIT License

Copyright (c) 2012-present polygonplanet

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

-----

Third-Party Licenses and Credits

TypeScript declarations and type tests are based on the type definitions for
encoding-japanese from DefinitelyTyped, licensed under the MIT License.

Upstream package: @types/encoding-japanese 2.2.1

The LICENSE distributed with @types/encoding-japanese states:

  Copyright (c) Microsoft Corporation.

The LICENSE in the DefinitelyTyped repository states:

  Copyrights are respective of each contributor listed at the beginning of
  each definition file.

The contributors credited in the upstream package are:
  rhysd (https://github.com/rhysd)
  Piotr Błażejewicz (https://github.com/peterblazejewicz)

The MIT License terms stated above apply equally to these files.
```

### glob / package-json-from-dist 的 `LICENSE.md`

- 适用包：`glob@11.1.0`、`package-json-from-dist@1.0.1`
- 来源：来自已安装包的 `node_modules`；sha256（LF 文本）`a49c9ba464796f65b59fca3f1e6ca40912df1e859f575383223f7ec6c5baae09`。

```text
All packages under `src/` are licensed according to the terms in
their respective `LICENSE` or `LICENSE.md` files.

The remainder of this project is licensed under the Blue Oak
Model License, as follows:

-----

# Blue Oak Model License

Version 1.0.0

## Purpose

This license gives everyone as much permission to work with
this software as possible, while protecting contributors
from liability.

## Acceptance

In order to receive this license, you must agree to its
rules.  The rules of this license are both obligations
under that agreement and conditions to your license.
You must not do anything with this software that triggers
a rule that you cannot or will not follow.

## Copyright

Each contributor licenses you to do everything with this
software that would otherwise infringe that contributor's
copyright in it.

## Notices

You must ensure that everyone who gets a copy of
any part of this software from you, with or without
changes, also gets the text of this license or a link to
<https://blueoakcouncil.org/license/1.0.0>.

## Excuse

If anyone notifies you in writing that you have not
complied with [Notices](#notices), you can keep your
license by taking all practical steps to comply within 30
days after the notice.  If you do not do so, your license
ends immediately.

## Patent

Each contributor licenses you to do everything with this
software that would otherwise infringe any patent claims
they can license or become able to license.

## Reliability

No contributor can revoke this license.

## No Liability

***As far as the law allows, this software comes as is,
without any warranty or condition, and no contributor
will be liable to anyone for any damages related to this
software or this license, under any kind of legal claim.***
```

### light-my-request 的 `LICENSE`

- 适用包：`light-my-request@6.8.4`
- 来源：来自已安装包的 `node_modules`；sha256（LF 文本）`a46f56efbbd8ee5b8f80c8e60b3340f253714e010803b2671180f860222e1317`。

```text
Copyright (c) 2012-2014, Walmart
Copyright (c) 2012-2017, Project contributors
Copyright (c) 2017-present The Fastify team <https://github.com/fastify/fastify#team>
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:
    * Redistributions of source code must retain the above copyright
      notice, this list of conditions and the following disclaimer.
    * Redistributions in binary form must reproduce the above copyright
      notice, this list of conditions and the following disclaimer in the
      documentation and/or other materials provided with the distribution.
    * The names of any contributors may not be used to endorse or promote
      products derived from this software without specific prior written
      permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDERS AND CONTRIBUTORS BE LIABLE FOR ANY
DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

                                  *   *   *

The complete list of contributors can be found at:
- https://github.com/hapijs/shot/graphs/contributors
- https://github.com/fastify/light-my-request/graphs/contributors
```

### pathe 的 `LICENSE`

- 适用包：`pathe@2.0.3`
- 来源：来自已安装包的 `node_modules`；sha256（LF 文本）`52e92576851154bad7737e90cc72818936f43665cb0e3f7428ed8edc8cc5709b`。

```text
MIT License

Copyright (c) Pooya Parsa <pooya@pi0.io> - Daniel Roe <daniel@roe.dev>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

Copyright Joyent, Inc. and other Node contributors.

Permission is hereby granted, free of charge, to any person obtaining a
copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to permit
persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included
in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
USE OR OTHER DEALINGS IN THE SOFTWARE.

---

Bundled zeptomatch (https://github.com/fabiospampinato/zeptomatch)

The MIT License (MIT)

Copyright (c) 2023-present Fabio Spampinato

Permission is hereby granted, free of charge, to any person obtaining a
copy of this software and associated documentation files (the "Software"),
to deal in the Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
DEALINGS IN THE SOFTWARE.
```

### rollup 及全部 @rollup/rollup-* 平台包的 `LICENSE.md`

- 适用包：`rollup@4.71.1` 以及全部 26 个 `@rollup/rollup-*@4.71.1` 平台包（2 个已安装，24 个未安装并从 unpkg 取得文件；内容逐字相同）
- 来源：已安装包取自 `node_modules`；未安装平台包取自 unpkg 对应版本；sha256（LF 文本）`63d64ad3bf0a31ef49103cfff03ad56d42793f00749bff5fd0cdea1c44d5dbb6`。

```text
# Rollup core license
Rollup is released under the MIT license:

The MIT License (MIT)

Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

# Licenses of bundled dependencies
The published Rollup artifact additionally contains code with the following licenses:
0BSD, Apache-2.0, Apache-2.0 WITH LLVM-exception, BSD-3-Clause, BSL-1.0, ISC, MIT, Unicode-3.0, Unlicense, Zlib

# Bundled JavaScript dependencies
## @jridgewell/sourcemap-codec
License: MIT
By: Justin Ridgewell
Repository: git+https://github.com/jridgewell/sourcemaps.git
License text: see MIT (1) below

> Copyright 2024 Justin Ridgewell <justin@ridgewell.name>

---------------------------------------

## @rollup/pluginutils
License: MIT
By: Rich Harris
Repository: rollup/plugins
License text: see MIT (1) below

> Copyright (c) 2019 RollupJS Plugin Contributors (https://github.com/rollup/plugins/graphs/contributors)

---------------------------------------

## anymatch
License: ISC
By: Elan Shanker
Repository: https://github.com/micromatch/anymatch
License text: see ISC below

> Copyright (c) 2019 Elan Shanker, Paul Miller (https://paulmillr.com)

---------------------------------------

## binary-extensions
License: MIT
By: Sindre Sorhus
Repository: sindresorhus/binary-extensions
License text: see MIT (1) below

> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
> Copyright (c) Paul Miller (https://paulmillr.com)

---------------------------------------

## braces
License: MIT
By: Jon Schlinkert, Brian Woodward, Elan Shanker, Eugene Sharygin, hemanth.hm
Repository: micromatch/braces
License text: see MIT (1) below

> Copyright (c) 2014-present, Jon Schlinkert.

---------------------------------------

## builtin-modules
License: MIT
By: Sindre Sorhus
Repository: sindresorhus/builtin-modules
License text: see MIT (1) below

> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)

---------------------------------------

## chokidar
License: MIT
By: Paul Miller, Elan Shanker
Repository: git+https://github.com/paulmillr/chokidar.git
License text: see MIT (4) below

> Copyright (c) 2012-2019 Paul Miller (https://paulmillr.com), Elan Shanker

---------------------------------------

## date-time
License: MIT
By: Sindre Sorhus
Repository: sindresorhus/date-time
License text: see MIT (1) below

> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)

---------------------------------------

## fill-range
License: MIT
By: Jon Schlinkert, Edo Rivai, Paul Miller, Rouven Weßling
Repository: jonschlinkert/fill-range
License text: see MIT (1) below

> Copyright (c) 2014-present, Jon Schlinkert.

---------------------------------------

## flru
License: MIT
By: Luke Edwards
Repository: lukeed/flru
License text: see MIT (1) below

> Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com)

---------------------------------------

## glob-parent
License: ISC
By: Gulp Team, Elan Shanker, Blaine Bublitz
Repository: gulpjs/glob-parent
License text: see ISC below

> Copyright (c) 2015, 2019 Elan Shanker

---------------------------------------

## is-binary-path
License: MIT
By: Sindre Sorhus
Repository: sindresorhus/is-binary-path
License text: see MIT (1) below

> Copyright (c) 2019 Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com), Paul Miller (https://paulmillr.com)

---------------------------------------

## is-extglob
License: MIT
By: Jon Schlinkert
Repository: jonschlinkert/is-extglob
License text: see MIT (1) below

> Copyright (c) 2014-2016, Jon Schlinkert

---------------------------------------

## is-glob
License: MIT
By: Jon Schlinkert, Brian Woodward, Daniel Perez
Repository: micromatch/is-glob
License text: see MIT (1) below

> Copyright (c) 2014-2017, Jon Schlinkert.

---------------------------------------

## is-number
License: MIT
By: Jon Schlinkert, Olsten Larck, Rouven Weßling
Repository: jonschlinkert/is-number
License text: see MIT (1) below

> Copyright (c) 2014-present, Jon Schlinkert.

---------------------------------------

## is-reference
License: MIT
By: Rich Harris
Repository: git+https://github.com/Rich-Harris/is-reference.git

---------------------------------------

## locate-character
License: MIT
By: Rich Harris
Repository: git+https://gitlab.com/Rich-Harris/locate-character.git

---------------------------------------

## magic-string
License: MIT
By: Rich Harris
Repository: git+https://github.com/Rich-Harris/magic-string.git
License text: see MIT (1) below

> Copyright 2018 Rich Harris

---------------------------------------

## normalize-path
License: MIT
By: Jon Schlinkert, Blaine Bublitz
Repository: jonschlinkert/normalize-path
License text: see MIT (1) below

> Copyright (c) 2014-2018, Jon Schlinkert.

---------------------------------------

## parse-ms
License: MIT
By: Sindre Sorhus
Repository: sindresorhus/parse-ms
License text: see MIT (1) below

> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)

---------------------------------------

## picocolors
License: ISC
By: Alexey Raspopov
Repository: alexeyraspopov/picocolors
License text: see ISC below

> Copyright (c) 2021-2024 Oleksii Raspopov, Kostiantyn Denysov, Anton Verinov

---------------------------------------

## picomatch
License: MIT
By: Jon Schlinkert
Repository: micromatch/picomatch
License text: see MIT (1) below

> Copyright (c) 2017-present, Jon Schlinkert.

---------------------------------------

## pretty-bytes
License: MIT
By: Sindre Sorhus
Repository: sindresorhus/pretty-bytes
License text: see MIT (1) below

> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)

---------------------------------------

## pretty-ms
License: MIT
By: Sindre Sorhus
Repository: sindresorhus/pretty-ms
License text: see MIT (1) below

> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)

---------------------------------------

## readdirp
License: MIT
By: Thorsten Lorenz, Paul Miller
Repository: git://github.com/paulmillr/readdirp.git
License text: see MIT (1) below

> Copyright (c) 2012-2019 Thorsten Lorenz, Paul Miller (https://paulmillr.com)

---------------------------------------

## signal-exit
License: ISC
By: Ben Coe
Repository: https://github.com/tapjs/signal-exit.git
License text: see ISC below

> Copyright (c) 2015-2023 Benjamin Coe, Isaac Z. Schlueter, and Contributors

---------------------------------------

## time-zone
License: MIT
By: Sindre Sorhus
Repository: sindresorhus/time-zone
License text: see MIT (1) below

> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)

---------------------------------------

## to-regex-range
License: MIT
By: Jon Schlinkert, Rouven Weßling
Repository: micromatch/to-regex-range
License text: see MIT (1) below

> Copyright (c) 2015-present, Jon Schlinkert.

---------------------------------------

## tslib
License: 0BSD
By: Microsoft Corp.
Repository: https://github.com/Microsoft/tslib.git
License text: see 0BSD below

> Copyright (c) Microsoft Corporation.

---------------------------------------

## yargs-parser
License: ISC
By: Ben Coe
Repository: https://github.com/yargs/yargs-parser.git
License text: see ISC below

> Copyright (c) 2016, Contributors

# Bundled Rust dependencies
## aho-corasick
License: Unlicense OR MIT
By: Andrew Gallant
Repository: https://github.com/BurntSushi/aho-corasick
License text: see MIT (1) below, see Unlicense below

> Copyright (c) 2015 Andrew Gallant

> This project is dual-licensed under the Unlicense and MIT licenses.
> 
> You may use this code under the terms of either license.

---------------------------------------

## allocator-api2
License: MIT OR Apache-2.0
By: Zakarum
Repository: https://github.com/zakarumych/allocator-api2
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## anyhow
License: MIT OR Apache-2.0
By: David Tolnay
Repository: https://github.com/dtolnay/anyhow
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## arrayvec
License: MIT OR Apache-2.0
By: bluss
Repository: https://github.com/bluss/arrayvec
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) Ulrik Sverdrup "bluss" 2015-2023

---------------------------------------

## ascii
License: Apache-2.0 OR MIT
By: Thomas Bahn, Torbjørn Birch Moltu, Simon Sapin
Repository: https://github.com/tomprogrammer/rust-ascii
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2017 Thomas Bahn and contributors
> Copyright (c) 2014 The Rust Project Developers

---------------------------------------

## base-encode
License: MIT
By: Janis Pritzkau
Repository: https://github.com/janispritzkau/rust-base-encode
License text: see MIT (1) below

> Copyright (c) 2019 Janis Pritzkau

---------------------------------------

## base64
License: MIT OR Apache-2.0
By: Marshall Pierce
Repository: https://github.com/marshallpierce/rust-base64
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2025 Alice Maz, Marshall Pierce

---------------------------------------

## base64-simd
License: MIT
Repository: https://github.com/Nugine/simd
License text: see MIT (1) below

> Copyright (c) 2021 Nugine

---------------------------------------

## better_scoped_tls
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## bitflags
License: MIT OR Apache-2.0
By: The Rust Project Developers
Repository: https://github.com/bitflags/bitflags
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 The Rust Project Developers

---------------------------------------

## bitvec
License: MIT
Repository: https://github.com/bitvecto-rs/bitvec
License text: see MIT (1) below

> Copyright (c) 2018 myrrlyn (Alexander Payne)

---------------------------------------

## bstr
License: MIT OR Apache-2.0
By: Andrew Gallant
Repository: https://github.com/BurntSushi/bstr
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2018-2019 Andrew Gallant

> This project is licensed under either of
> 
> * Apache License, Version 2.0, ([LICENSE-APACHE](LICENSE-APACHE) or
> https://www.apache.org/licenses/LICENSE-2.0)
> * MIT license ([LICENSE-MIT](LICENSE-MIT) or
> https://opensource.org/licenses/MIT)
> 
> at your option.

---------------------------------------

## bytes
License: MIT
By: Carl Lerche, Sean McArthur
Repository: https://github.com/tokio-rs/bytes
License text: see MIT (1) below

> Copyright (c) 2018 Carl Lerche

---------------------------------------

## bytes-str
License: Apache-2.0
By: Donny
Repository: https://github.com/dudykr/ddbase.git
License text: see Apache-2.0 below

---------------------------------------

## castaway
License: MIT
By: Stephen M. Coakley
Repository: https://github.com/sagebind/castaway
License text: see MIT (1) below

> Copyright (c) 2021 Stephen M. Coakley

---------------------------------------

## cfg-if
License: MIT OR Apache-2.0
By: Alex Crichton
Repository: https://github.com/rust-lang/cfg-if
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 Alex Crichton

---------------------------------------

## compact_str
License: MIT
By: Parker Timmerman
Repository: https://github.com/ParkMyCar/compact_str
License text: see MIT (1) below

> Copyright (c) 2021 Parker Timmerman

---------------------------------------

## console_error_panic_hook
License: Apache-2.0/MIT
By: Nick Fitzgerald
Repository: https://github.com/rustwasm/console_error_panic_hook
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2018 Nick Fitzgerald

---------------------------------------

## crossbeam-utils
License: MIT OR Apache-2.0
Repository: https://github.com/crossbeam-rs/crossbeam
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2019 The Crossbeam Project Developers

---------------------------------------

## ctor
License: Apache-2.0 OR MIT
By: Matt Mastracci
Repository: https://github.com/mmastrac/linktime
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## dashmap
License: MIT
By: Acrimon
Repository: https://github.com/xacrimon/dashmap
License text: see MIT (1) below

> Copyright (c) 2019 Acrimon

---------------------------------------

## data-encoding
License: MIT
Repository: https://github.com/ia0/data-encoding
License text: see MIT (1) below

> Copyright (c) 2015-2020 Julien Cretin
> Copyright (c) 2017-2020 Google Inc.

---------------------------------------

## debugid
License: Apache-2.0
By: Sentry
Repository: https://github.com/getsentry/rust-debugid
License text: see Apache-2.0 below

---------------------------------------

## dragonbox_ecma
License: Apache-2.0 WITH LLVM-exception OR BSL-1.0
By: David Tolnay, magic-akari
Repository: https://github.com/magic-akari/dragonbox
License text: see Apache-2.0 WITH LLVM-exception below, see BSL-1.0 below

---------------------------------------

## either
License: MIT OR Apache-2.0
Repository: https://github.com/rayon-rs/either
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2015

---------------------------------------

## equivalent
License: Apache-2.0 OR MIT
Repository: https://github.com/indexmap-rs/equivalent
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016--2023

---------------------------------------

## fixedbitset
License: MIT OR Apache-2.0
By: bluss
Repository: https://github.com/petgraph/fixedbitset
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2015-2017

---------------------------------------

## foldhash
License: Zlib
By: Orson Peters
Repository: https://github.com/orlp/foldhash
License text: see Zlib below

> Copyright (c) 2024 Orson Peters

---------------------------------------

## form_urlencoded
License: MIT OR Apache-2.0
By: The rust-url developers
Repository: https://github.com/servo/rust-url
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2013-2016 The rust-url developers

---------------------------------------

## funty
License: MIT
By: myrrlyn
Repository: https://github.com/myrrlyn/funty
License text: see MIT (1) below

> Copyright (c) 2020 myrrlyn (Alexander Payne)

---------------------------------------

## futures
License: MIT OR Apache-2.0
Repository: https://github.com/rust-lang/futures-rs
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 Alex Crichton
> Copyright (c) 2017 The Tokio Authors

---------------------------------------

## futures-channel
License: MIT OR Apache-2.0
Repository: https://github.com/rust-lang/futures-rs
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 Alex Crichton
> Copyright (c) 2017 The Tokio Authors

---------------------------------------

## futures-core
License: MIT OR Apache-2.0
Repository: https://github.com/rust-lang/futures-rs
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 Alex Crichton
> Copyright (c) 2017 The Tokio Authors

---------------------------------------

## futures-executor
License: MIT OR Apache-2.0
Repository: https://github.com/rust-lang/futures-rs
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 Alex Crichton
> Copyright (c) 2017 The Tokio Authors

---------------------------------------

## futures-io
License: MIT OR Apache-2.0
Repository: https://github.com/rust-lang/futures-rs
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 Alex Crichton
> Copyright (c) 2017 The Tokio Authors

---------------------------------------

## futures-sink
License: MIT OR Apache-2.0
Repository: https://github.com/rust-lang/futures-rs
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 Alex Crichton
> Copyright (c) 2017 The Tokio Authors

---------------------------------------

## futures-task
License: MIT OR Apache-2.0
Repository: https://github.com/rust-lang/futures-rs
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 Alex Crichton
> Copyright (c) 2017 The Tokio Authors

---------------------------------------

## futures-util
License: MIT OR Apache-2.0
Repository: https://github.com/rust-lang/futures-rs
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 Alex Crichton
> Copyright (c) 2017 The Tokio Authors

---------------------------------------

## globset
License: Unlicense OR MIT
By: Andrew Gallant
Repository: https://github.com/BurntSushi/ripgrep/tree/master/crates/globset
License text: see MIT (1) below, see Unlicense below

> Copyright (c) 2015 Andrew Gallant

> This project is dual-licensed under the Unlicense and MIT licenses.
> 
> You may use this code under the terms of either license.

---------------------------------------

## hashbrown
License: MIT OR Apache-2.0
By: Amanieu d'Antras
Repository: https://github.com/rust-lang/hashbrown
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 Amanieu d'Antras

---------------------------------------

## hermit-abi
License: MIT OR Apache-2.0
Repository: https://github.com/hermit-os/hermit-rs
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## hstr
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## icu_collections
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## icu_locale_core
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## icu_normalizer
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## icu_normalizer_data
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## icu_properties
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## icu_properties_data
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## icu_provider
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## idna
License: MIT OR Apache-2.0
By: The rust-url developers
Repository: https://github.com/servo/rust-url/
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2013-2025 The rust-url developers

---------------------------------------

## idna_adapter
License: Apache-2.0 OR MIT
By: The rust-url developers
Repository: https://github.com/hsivonen/idna_adapter
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) The rust-url developers

---------------------------------------

## if_chain
License: MIT/Apache-2.0
By: Chris Wong
Repository: https://github.com/lambda-fairy/if_chain
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2018 Chris Wong

---------------------------------------

## indexmap
License: Apache-2.0 OR MIT
Repository: https://github.com/indexmap-rs/indexmap
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016--2017

---------------------------------------

## itoa
License: MIT OR Apache-2.0
By: David Tolnay
Repository: https://github.com/dtolnay/itoa
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## js-sys
License: MIT OR Apache-2.0
By: The wasm-bindgen Developers
Repository: https://github.com/wasm-bindgen/wasm-bindgen/tree/master/crates/js-sys
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 Alex Crichton

---------------------------------------

## libc
License: MIT OR Apache-2.0
Repository: https://github.com/rust-lang/libc
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) The Rust Project Developers

---------------------------------------

## libloading
License: ISC
By: Simonas Kazlauskas
Repository: https://github.com/nagisa/rust_libloading/
License text: see ISC below

> Copyright © 2015, Simonas Kazlauskas

---------------------------------------

## libmimalloc-sys2
License: MIT
By: Octavian Oncescu, Long Yinan
Repository: https://github.com/napi-rs/mimalloc-safe/tree/master/libmimalloc-sys
License text: see MIT (1) below, see MIT (1) below

> Copyright 2019 Octavian Oncescu
> Copyright (c) 2018-2025 Microsoft Corporation, Daan Leijen

---------------------------------------

## link-section
License: Apache-2.0 OR MIT
By: Matt Mastracci
Repository: https://github.com/mmastrac/linktime
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## litemap
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## lock_api
License: MIT OR Apache-2.0
By: Amanieu d'Antras
Repository: https://github.com/Amanieu/parking_lot
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 The Rust Project Developers

---------------------------------------

## memchr
License: Unlicense OR MIT
By: Andrew Gallant, bluss
Repository: https://github.com/BurntSushi/memchr
License text: see MIT (1) below, see Unlicense below

> Copyright (c) 2015 Andrew Gallant

> This project is dual-licensed under the Unlicense and MIT licenses.
> 
> You may use this code under the terms of either license.

---------------------------------------

## mimalloc-safe
License: MIT
By: Octavian Oncescu, Vincent Rouillé, Thom Chiovoloni, Long Yinan
Repository: https://github.com/napi-rs/mimalloc-safe
License text: see MIT (1) below

> Copyright 2019 Octavian Oncescu

---------------------------------------

## napi
License: MIT
By: Nathan Sobo, Yinan Long
Repository: https://github.com/napi-rs/napi-rs
License text: see MIT (3) below

> Copyright (c) 2020-present LongYinan
> Copyright (c) 2018 GitHub

---------------------------------------

## napi-sys
License: MIT
By: LongYinan
Repository: https://github.com/napi-rs/napi-rs
License text: see MIT (3) below

> Copyright (c) 2020-present LongYinan
> Copyright (c) 2018 GitHub

---------------------------------------

## new_debug_unreachable
License: MIT
By: Matt Brubeck, Jonathan Reem
Repository: https://github.com/mbrubeck/rust-debug-unreachable
License text: see MIT (1) below

> Copyright (c) 2015 Jonathan Reem

---------------------------------------

## nohash-hasher
License: Apache-2.0 OR MIT
By: Parity Technologies
Repository: https://github.com/paritytech/nohash-hasher
License text: see Apache-2.0 below, see MIT (1) below

> Copyright 2018 Parity Technologies (UK) Ltd.

---------------------------------------

## num-bigint
License: MIT OR Apache-2.0
By: The Rust Project Developers
Repository: https://github.com/rust-num/num-bigint
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 The Rust Project Developers

---------------------------------------

## num-integer
License: MIT OR Apache-2.0
By: The Rust Project Developers
Repository: https://github.com/rust-num/num-integer
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 The Rust Project Developers

---------------------------------------

## num-traits
License: MIT OR Apache-2.0
By: The Rust Project Developers
Repository: https://github.com/rust-num/num-traits
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 The Rust Project Developers

---------------------------------------

## num_cpus
License: MIT OR Apache-2.0
By: Sean McArthur
Repository: https://github.com/seanmonstar/num_cpus
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2015-2025 Sean McArthur

---------------------------------------

## once_cell
License: MIT OR Apache-2.0
By: Aleksey Kladov
Repository: https://github.com/matklad/once_cell
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## outref
License: MIT
Repository: https://github.com/Nugine/outref
License text: see MIT (1) below

> Copyright (c) 2022 Nugine

---------------------------------------

## par-core
License: Apache-2.0
By: 강동윤
Repository: https://github.com/dudykr/ddbase.git
License text: see Apache-2.0 below

---------------------------------------

## par-iter
License: Apache-2.0
Repository: https://github.com/dudykr/ddbase.git
License text: see Apache-2.0 below

---------------------------------------

## parking_lot
License: MIT OR Apache-2.0
By: Amanieu d'Antras
Repository: https://github.com/Amanieu/parking_lot
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 The Rust Project Developers

---------------------------------------

## parking_lot_core
License: MIT OR Apache-2.0
By: Amanieu d'Antras
Repository: https://github.com/Amanieu/parking_lot
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016 The Rust Project Developers

---------------------------------------

## pathdiff
License: MIT/Apache-2.0
By: Manish Goregaokar
Repository: https://github.com/Manishearth/pathdiff
License text: see Apache-2.0 below, see MIT (1) below

> Copyright 2017 The Rust Project Developers

---------------------------------------

## percent-encoding
License: MIT OR Apache-2.0
By: The rust-url developers
Repository: https://github.com/servo/rust-url/
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2013-2025 The rust-url developers

---------------------------------------

## petgraph
License: MIT OR Apache-2.0
By: bluss, mitchmindtree
Repository: https://github.com/petgraph/petgraph
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2015

---------------------------------------

## phf
License: MIT
By: Steven Fackler
Repository: https://github.com/rust-phf/rust-phf
License text: see MIT (1) below

> Copyright (c) 2014-2022 Steven Fackler, Yuki Okushi

---------------------------------------

## phf_shared
License: MIT
By: Steven Fackler
Repository: https://github.com/rust-phf/rust-phf
License text: see MIT (1) below

> Copyright (c) 2014-2022 Steven Fackler, Yuki Okushi

---------------------------------------

## pin-project-lite
License: Apache-2.0 OR MIT
Repository: https://github.com/taiki-e/pin-project-lite
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## potential_utf
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## psm
License: MIT OR Apache-2.0
By: Simonas Kazlauskas
Repository: https://github.com/rust-lang/stacker/
License text: see Apache-2.0 below, see MIT (1) below

> Copyright © 2018, Simonas Kazlauskas

---------------------------------------

## radium
License: MIT
By: Nika Layzell, myrrlyn
Repository: https://github.com/bitvecto-rs/radium
License text: see MIT (1) below

> Copyright (c) 2019 kneecaw (Nika Layzell)

---------------------------------------

## radix_fmt
License: Apache-2.0
By: Félix
Repository: https://gitlab.com/Boiethios/radix_fmt_rs
License text: see Apache-2.0 below

> Copyright 2018 Boiethios

---------------------------------------

## redox_syscall
License: MIT
By: Jeremy Soller
Repository: https://gitlab.redox-os.org/redox-os/syscall
License text: see MIT (1) below

> Copyright (c) 2017 Redox OS Developers

---------------------------------------

## regex
License: MIT OR Apache-2.0
By: The Rust Project Developers, Andrew Gallant
Repository: https://github.com/rust-lang/regex
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 The Rust Project Developers

---------------------------------------

## regex-automata
License: MIT OR Apache-2.0
By: The Rust Project Developers, Andrew Gallant
Repository: https://github.com/rust-lang/regex
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 The Rust Project Developers

---------------------------------------

## regex-syntax
License: MIT OR Apache-2.0
By: The Rust Project Developers, Andrew Gallant
Repository: https://github.com/rust-lang/regex
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 The Rust Project Developers

---------------------------------------

## regress
License: MIT OR Apache-2.0
By: ridiculousfish
Repository: https://github.com/ridiculousfish/regress
License text: see Apache-2.0 below, see MIT (1) below

> Copyright 2020 ridiculous_fish
> Copyright (c) 2020 ridiculous_fish

---------------------------------------

## rust-std
License: MIT OR Apache-2.0
By: The Rust Project Developers
Repository: https://github.com/rust-lang/rust
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) The Rust Project Contributors

---------------------------------------

## rustc-hash
License: Apache-2.0 OR MIT
By: The Rust Project Developers
Repository: https://github.com/rust-lang/rustc-hash
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## ryu-js
License: Apache-2.0 OR BSL-1.0
By: David Tolnay, boa-dev
Repository: https://github.com/boa-dev/ryu-js
License text: see Apache-2.0 below, see BSL-1.0 below

---------------------------------------

## scoped-tls
License: MIT/Apache-2.0
By: Alex Crichton
Repository: https://github.com/alexcrichton/scoped-tls
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 Alex Crichton

---------------------------------------

## scopeguard
License: MIT OR Apache-2.0
By: bluss
Repository: https://github.com/bluss/scopeguard
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2016-2019 Ulrik Sverdrup "bluss" and scopeguard developers

---------------------------------------

## serde
License: MIT OR Apache-2.0
By: Erick Tryzelaar, David Tolnay
Repository: https://github.com/serde-rs/serde
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## serde_core
License: MIT OR Apache-2.0
By: Erick Tryzelaar, David Tolnay
Repository: https://github.com/serde-rs/serde
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## serde_json
License: MIT OR Apache-2.0
Repository: https://github.com/serde-rs/json
License text: see Apache-2.0 below, see MIT (1) below

---------------------------------------

## siphasher
License: MIT OR Apache-2.0
By: Frank Denis
Repository: https://github.com/jedisct1/rust-siphash
License text: see Apache-2.0 below, see MIT (1) below

> Copyright 2012-2016 The Rust Project Developers.
> Copyright 2016-2026 Frank Denis.

> Licensed under the Apache License, Version 2.0 <LICENSE-APACHE or
> http://www.apache.org/licenses/LICENSE-2.0> or the MIT license
> <LICENSE-MIT or http://opensource.org/licenses/MIT>, at your
> option.

---------------------------------------

## slab
License: MIT
By: Carl Lerche
Repository: https://github.com/tokio-rs/slab
License text: see MIT (1) below

> Copyright (c) 2019 Carl Lerche

---------------------------------------

## smallvec
License: MIT OR Apache-2.0
By: The Servo Project Developers
Repository: https://github.com/smallvec/smallvec
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2018 The Servo Project Developers

---------------------------------------

## stable_deref_trait
License: MIT OR Apache-2.0
By: Robert Grosse
Repository: https://github.com/storyyeller/stable_deref_trait
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2017 Robert Grosse

---------------------------------------

## stacker
License: MIT OR Apache-2.0
By: Alex Crichton, Simonas Kazlauskas
Repository: https://github.com/rust-lang/stacker
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 Alex Crichton

---------------------------------------

## static_assertions
License: MIT OR Apache-2.0
By: Nikolai Vazquez
Repository: https://github.com/nvzqz/static-assertions-rs
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2017 Nikolai Vazquez

---------------------------------------

## swc_atoms
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_common
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_compiler_base
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_config
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_ecma_ast
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_ecma_codegen
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_ecma_hooks
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_ecma_minifier
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_ecma_parser
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_ecma_transforms_base
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_ecma_transforms_optimization
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_ecma_utils
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_ecma_visit
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## swc_sourcemap
License: BSD-3-Clause
By: Sentry, swc-project
Repository: https://github.com/swc-project/swc.git
License text: see BSD-3-Clause below

> Copyright (c) 2016 by Armin Ronacher.

---------------------------------------

## swc_visit
License: Apache-2.0
By: 강동윤
Repository: https://github.com/swc-project/swc.git
License text: see Apache-2.0 below

---------------------------------------

## tap
License: MIT
By: Elliott Linder, myrrlyn
Repository: https://github.com/myrrlyn/tap
License text: see MIT (1) below

> Copyright (c) 2017 Elliot Linder <darfink@gmail.com>

---------------------------------------

## tinystr
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## tracing
License: MIT
By: Eliza Weisman, Tokio Contributors
Repository: https://github.com/tokio-rs/tracing
License text: see MIT (1) below

> Copyright (c) 2019 Tokio Contributors

---------------------------------------

## tracing-core
License: MIT
By: Tokio Contributors
Repository: https://github.com/tokio-rs/tracing
License text: see MIT (1) below

> Copyright (c) 2019 Tokio Contributors

---------------------------------------

## triomphe
License: MIT OR Apache-2.0
By: Manish Goregaokar, The Servo Project Developers
Repository: https://github.com/Manishearth/triomphe
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2019 Manish Goregaokar

---------------------------------------

## unicode-id-start
License: (MIT OR Apache-2.0) AND Unicode-3.0
By: David Tolnay, Boshen
Repository: https://github.com/Boshen/unicode-id-start
License text: see Apache-2.0 below, see MIT (1) below, see Unicode-3.0 (1) below

> Copyright © 1991-2023 Unicode, Inc.

---------------------------------------

## unicode-ident
License: (MIT OR Apache-2.0) AND Unicode-3.0
By: David Tolnay
Repository: https://github.com/dtolnay/unicode-ident
License text: see Apache-2.0 below, see MIT (1) below, see Unicode-3.0 (1) below

> Copyright © 1991-2023 Unicode, Inc.

---------------------------------------

## unicode-width
License: MIT OR Apache-2.0
By: kwantam, Manish Goregaokar
Repository: https://github.com/unicode-rs/unicode-width
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2015 The Rust Project Developers

> Licensed under the Apache License, Version 2.0
> <LICENSE-APACHE or
> http://www.apache.org/licenses/LICENSE-2.0> or the MIT
> license <LICENSE-MIT or http://opensource.org/licenses/MIT>,
> at your option. All files in the project carrying such
> notice may not be copied, modified, or distributed except
> according to those terms.

---------------------------------------

## url
License: MIT OR Apache-2.0
By: The rust-url developers
Repository: https://github.com/servo/rust-url
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2013-2025 The rust-url developers

---------------------------------------

## utf8_iter
License: Apache-2.0 OR MIT
By: Henri Sivonen
Repository: https://github.com/hsivonen/utf8_iter
License text: see Apache-2.0 below, see MIT (1) below

> Copyright Mozilla Foundation

> Licensed under the Apache License (Version 2.0), or the MIT license,
> (the "Licenses") at your option. You may not use this file except in
> compliance with one of the Licenses. You may obtain copies of the
> Licenses at:
> 
> https://www.apache.org/licenses/LICENSE-2.0
> https://opensource.org/licenses/MIT
> 
> Unless required by applicable law or agreed to in writing, software
> distributed under the Licenses is distributed on an "AS IS" BASIS,
> WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
> See the Licenses for the specific language governing permissions and
> limitations under the Licenses.
> 
> --
> 
> Test code is dedicated to the Public Domain when so designated (see
> the individual files for PD/CC0-dedicated sections).
> 
> --
> 
> The implementation for Utf8CharIndices was adapted from the
> CharIndices implementation of the Rust standard library at revision
> ab32548539ec38a939c1b58599249f3b54130026
> (https://github.com/rust-lang/rust/blob/ab32548539ec38a939c1b58599249f3b54130026/library/core/src/str/iter.rs).
> 
> Excerpt from https://github.com/rust-lang/rust/blob/ab32548539ec38a939c1b58599249f3b54130026/COPYRIGHT ,
> which refers to
> https://github.com/rust-lang/rust/blob/ab32548539ec38a939c1b58599249f3b54130026/LICENSE-APACHE
> and
> https://github.com/rust-lang/rust/blob/ab32548539ec38a939c1b58599249f3b54130026/LICENSE-MIT
> :
> 
> For full authorship information, see the version control history or
> https://thanks.rust-lang.org
> 
> Except as otherwise noted (below and/or in individual files), Rust is
> licensed under the Apache License, Version 2.0 <LICENSE-APACHE> or
> <http://www.apache.org/licenses/LICENSE-2.0> or the MIT license
> <LICENSE-MIT> or <http://opensource.org/licenses/MIT>, at your option.

---------------------------------------

## utf_types
License: Apache-2.0 OR MIT
By: Henri Sivonen
Repository: https://github.com/hsivonen/utf_types
License text: see Apache-2.0 below, see MIT (1) below

> Copyright Mozilla Foundation

> Licensed under the Apache License (Version 2.0), or the MIT license,
> (the "Licenses") at your option. You may not use this file except in
> compliance with one of the Licenses. You may obtain copies of the
> Licenses at:
> 
> https://www.apache.org/licenses/LICENSE-2.0
> https://opensource.org/licenses/MIT
> 
> Unless required by applicable law or agreed to in writing, software
> distributed under the Licenses is distributed on an "AS IS" BASIS,
> WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
> See the Licenses for the specific language governing permissions and
> limitations under the Licenses.
> 
> --
> 
> Test code is dedicated to the Public Domain when so designated (see
> the individual files for PD/CC0-dedicated sections).

---------------------------------------

## uuid
License: Apache-2.0 OR MIT
Repository: https://github.com/uuid-rs/uuid
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 The Rust Project Developers
> Copyright (c) 2018 Ashley Mannix, Christopher Armstrong, Dylan DPC, Hunar Roop Kahlon

---------------------------------------

## vsimd
License: MIT
Repository: https://github.com/Nugine/simd
License text: see MIT (1) below

> Copyright (c) 2021 Nugine

---------------------------------------

## wasm-bindgen
License: MIT OR Apache-2.0
By: The wasm-bindgen Developers
Repository: https://github.com/wasm-bindgen/wasm-bindgen
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 Alex Crichton

---------------------------------------

## wasm-bindgen-shared
License: MIT OR Apache-2.0
By: The wasm-bindgen Developers
Repository: https://github.com/wasm-bindgen/wasm-bindgen/tree/master/crates/shared
License text: see Apache-2.0 below, see MIT (1) below

> Copyright (c) 2014 Alex Crichton

---------------------------------------

## windows-link
License: MIT OR Apache-2.0
Repository: https://github.com/microsoft/windows-rs
License text: see Apache-2.0 below, see MIT (2) below

> Copyright (c) Microsoft Corporation.

---------------------------------------

## windows-sys
License: MIT OR Apache-2.0
Repository: https://github.com/microsoft/windows-rs
License text: see Apache-2.0 below, see MIT (2) below

> Copyright (c) Microsoft Corporation.

---------------------------------------

## writeable
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## wyz
License: MIT
By: myrrlyn
Repository: https://github.com/myrrlyn/wyz
License text: see MIT (1) below

> Copyright (c) 2018 myrrlyn (Alexander Payne)

---------------------------------------

## xxhash-rust
License: BSL-1.0
By: Douman
Repository: https://github.com/DoumanAsh/xxhash-rust
License text: see BSL-1.0 below

---------------------------------------

## yoke
License: Unicode-3.0
By: Manish Goregaokar
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## zerofrom
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## zerotrie
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## zerovec
License: Unicode-3.0
By: The ICU4X Project Developers
Repository: https://github.com/unicode-org/icu4x
License text: see Unicode-3.0 (2) below

> Copyright © 2020-2024 Unicode, Inc.

---------------------------------------

## zmij
License: MIT
By: David Tolnay
Repository: https://github.com/dtolnay/zmij
License text: see MIT (1) below

# License texts
## 0BSD

> Permission to use, copy, modify, and/or distribute this software for any
> purpose with or without fee is hereby granted.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
> REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
> AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
> INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
> LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
> OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
> PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## Apache-2.0

> Apache License
> Version 2.0, January 2004
> http://www.apache.org/licenses/
> 
> TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
> 
> 1. Definitions.
> 
> "License" shall mean the terms and conditions for use, reproduction,
> and distribution as defined by Sections 1 through 9 of this document.
> 
> "Licensor" shall mean the copyright owner or entity authorized by
> the copyright owner that is granting the License.
> 
> "Legal Entity" shall mean the union of the acting entity and all
> other entities that control, are controlled by, or are under common
> control with that entity. For the purposes of this definition,
> "control" means (i) the power, direct or indirect, to cause the
> direction or management of such entity, whether by contract or
> otherwise, or (ii) ownership of fifty percent (50%) or more of the
> outstanding shares, or (iii) beneficial ownership of such entity.
> 
> "You" (or "Your") shall mean an individual or Legal Entity
> exercising permissions granted by this License.
> 
> "Source" form shall mean the preferred form for making modifications,
> including but not limited to software source code, documentation
> source, and configuration files.
> 
> "Object" form shall mean any form resulting from mechanical
> transformation or translation of a Source form, including but
> not limited to compiled object code, generated documentation,
> and conversions to other media types.
> 
> "Work" shall mean the work of authorship, whether in Source or
> Object form, made available under the License, as indicated by a
> copyright notice that is included in or attached to the work
> (an example is provided in the Appendix below).
> 
> "Derivative Works" shall mean any work, whether in Source or Object
> form, that is based on (or derived from) the Work and for which the
> editorial revisions, annotations, elaborations, or other modifications
> represent, as a whole, an original work of authorship. For the purposes
> of this License, Derivative Works shall not include works that remain
> separable from, or merely link (or bind by name) to the interfaces of,
> the Work and Derivative Works thereof.
> 
> "Contribution" shall mean any work of authorship, including
> the original version of the Work and any modifications or additions
> to that Work or Derivative Works thereof, that is intentionally
> submitted to Licensor for inclusion in the Work by the copyright owner
> or by an individual or Legal Entity authorized to submit on behalf of
> the copyright owner. For the purposes of this definition, "submitted"
> means any form of electronic, verbal, or written communication sent
> to the Licensor or its representatives, including but not limited to
> communication on electronic mailing lists, source code control systems,
> and issue tracking systems that are managed by, or on behalf of, the
> Licensor for the purpose of discussing and improving the Work, but
> excluding communication that is conspicuously marked or otherwise
> designated in writing by the copyright owner as "Not a Contribution."
> 
> "Contributor" shall mean Licensor and any individual or Legal Entity
> on behalf of whom a Contribution has been received by Licensor and
> subsequently incorporated within the Work.
> 
> 2. Grant of Copyright License. Subject to the terms and conditions of
> this License, each Contributor hereby grants to You a perpetual,
> worldwide, non-exclusive, no-charge, royalty-free, irrevocable
> copyright license to reproduce, prepare Derivative Works of,
> publicly display, publicly perform, sublicense, and distribute the
> Work and such Derivative Works in Source or Object form.
> 
> 3. Grant of Patent License. Subject to the terms and conditions of
> this License, each Contributor hereby grants to You a perpetual,
> worldwide, non-exclusive, no-charge, royalty-free, irrevocable
> (except as stated in this section) patent license to make, have made,
> use, offer to sell, sell, import, and otherwise transfer the Work,
> where such license applies only to those patent claims licensable
> by such Contributor that are necessarily infringed by their
> Contribution(s) alone or by combination of their Contribution(s)
> with the Work to which such Contribution(s) was submitted. If You
> institute patent litigation against any entity (including a
> cross-claim or counterclaim in a lawsuit) alleging that the Work
> or a Contribution incorporated within the Work constitutes direct
> or contributory patent infringement, then any patent licenses
> granted to You under this License for that Work shall terminate
> as of the date such litigation is filed.
> 
> 4. Redistribution. You may reproduce and distribute copies of the
> Work or Derivative Works thereof in any medium, with or without
> modifications, and in Source or Object form, provided that You
> meet the following conditions:
> 
> (a) You must give any other recipients of the Work or
> Derivative Works a copy of this License; and
> 
> (b) You must cause any modified files to carry prominent notices
> stating that You changed the files; and
> 
> (c) You must retain, in the Source form of any Derivative Works
> that You distribute, all copyright, patent, trademark, and
> attribution notices from the Source form of the Work,
> excluding those notices that do not pertain to any part of
> the Derivative Works; and
> 
> (d) If the Work includes a "NOTICE" text file as part of its
> distribution, then any Derivative Works that You distribute must
> include a readable copy of the attribution notices contained
> within such NOTICE file, excluding those notices that do not
> pertain to any part of the Derivative Works, in at least one
> of the following places: within a NOTICE text file distributed
> as part of the Derivative Works; within the Source form or
> documentation, if provided along with the Derivative Works; or,
> within a display generated by the Derivative Works, if and
> wherever such third-party notices normally appear. The contents
> of the NOTICE file are for informational purposes only and
> do not modify the License. You may add Your own attribution
> notices within Derivative Works that You distribute, alongside
> or as an addendum to the NOTICE text from the Work, provided
> that such additional attribution notices cannot be construed
> as modifying the License.
> 
> You may add Your own copyright statement to Your modifications and
> may provide additional or different license terms and conditions
> for use, reproduction, or distribution of Your modifications, or
> for any such Derivative Works as a whole, provided Your use,
> reproduction, and distribution of the Work otherwise complies with
> the conditions stated in this License.
> 
> 5. Submission of Contributions. Unless You explicitly state otherwise,
> any Contribution intentionally submitted for inclusion in the Work
> by You to the Licensor shall be under the terms and conditions of
> this License, without any additional terms or conditions.
> Notwithstanding the above, nothing herein shall supersede or modify
> the terms of any separate license agreement you may have executed
> with Licensor regarding such Contributions.
> 
> 6. Trademarks. This License does not grant permission to use the trade
> names, trademarks, service marks, or product names of the Licensor,
> except as required for reasonable and customary use in describing the
> origin of the Work and reproducing the content of the NOTICE file.
> 
> 7. Disclaimer of Warranty. Unless required by applicable law or
> agreed to in writing, Licensor provides the Work (and each
> Contributor provides its Contributions) on an "AS IS" BASIS,
> WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
> implied, including, without limitation, any warranties or conditions
> of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
> PARTICULAR PURPOSE. You are solely responsible for determining the
> appropriateness of using or redistributing the Work and assume any
> risks associated with Your exercise of permissions under this License.
> 
> 8. Limitation of Liability. In no event and under no legal theory,
> whether in tort (including negligence), contract, or otherwise,
> unless required by applicable law (such as deliberate and grossly
> negligent acts) or agreed to in writing, shall any Contributor be
> liable to You for damages, including any direct, indirect, special,
> incidental, or consequential damages of any character arising as a
> result of this License or out of the use or inability to use the
> Work (including but not limited to damages for loss of goodwill,
> work stoppage, computer failure or malfunction, or any and all
> other commercial damages or losses), even if such Contributor
> has been advised of the possibility of such damages.
> 
> 9. Accepting Warranty or Additional Liability. While redistributing
> the Work or Derivative Works thereof, You may choose to offer,
> and charge a fee for, acceptance of support, warranty, indemnity,
> or other liability obligations and/or rights consistent with this
> License. However, in accepting such obligations, You may act only
> on Your own behalf and on Your sole responsibility, not on behalf
> of any other Contributor, and only if You agree to indemnify,
> defend, and hold each Contributor harmless for any liability
> incurred by, or claims asserted against, such Contributor by reason
> of your accepting any such warranty or additional liability.
> 
> END OF TERMS AND CONDITIONS

---------------------------------------

## Apache-2.0 WITH LLVM-exception

> Apache License
> Version 2.0, January 2004
> http://www.apache.org/licenses/
> 
> TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
> 
> 1. Definitions.
> 
> "License" shall mean the terms and conditions for use, reproduction,
> and distribution as defined by Sections 1 through 9 of this document.
> 
> "Licensor" shall mean the copyright owner or entity authorized by
> the copyright owner that is granting the License.
> 
> "Legal Entity" shall mean the union of the acting entity and all
> other entities that control, are controlled by, or are under common
> control with that entity. For the purposes of this definition,
> "control" means (i) the power, direct or indirect, to cause the
> direction or management of such entity, whether by contract or
> otherwise, or (ii) ownership of fifty percent (50%) or more of the
> outstanding shares, or (iii) beneficial ownership of such entity.
> 
> "You" (or "Your") shall mean an individual or Legal Entity
> exercising permissions granted by this License.
> 
> "Source" form shall mean the preferred form for making modifications,
> including but not limited to software source code, documentation
> source, and configuration files.
> 
> "Object" form shall mean any form resulting from mechanical
> transformation or translation of a Source form, including but
> not limited to compiled object code, generated documentation,
> and conversions to other media types.
> 
> "Work" shall mean the work of authorship, whether in Source or
> Object form, made available under the License, as indicated by a
> copyright notice that is included in or attached to the work
> (an example is provided in the Appendix below).
> 
> "Derivative Works" shall mean any work, whether in Source or Object
> form, that is based on (or derived from) the Work and for which the
> editorial revisions, annotations, elaborations, or other modifications
> represent, as a whole, an original work of authorship. For the purposes
> of this License, Derivative Works shall not include works that remain
> separable from, or merely link (or bind by name) to the interfaces of,
> the Work and Derivative Works thereof.
> 
> "Contribution" shall mean any work of authorship, including
> the original version of the Work and any modifications or additions
> to that Work or Derivative Works thereof, that is intentionally
> submitted to Licensor for inclusion in the Work by the copyright owner
> or by an individual or Legal Entity authorized to submit on behalf of
> the copyright owner. For the purposes of this definition, "submitted"
> means any form of electronic, verbal, or written communication sent
> to the Licensor or its representatives, including but not limited to
> communication on electronic mailing lists, source code control systems,
> and issue tracking systems that are managed by, or on behalf of, the
> Licensor for the purpose of discussing and improving the Work, but
> excluding communication that is conspicuously marked or otherwise
> designated in writing by the copyright owner as "Not a Contribution."
> 
> "Contributor" shall mean Licensor and any individual or Legal Entity
> on behalf of whom a Contribution has been received by Licensor and
> subsequently incorporated within the Work.
> 
> 2. Grant of Copyright License. Subject to the terms and conditions of
> this License, each Contributor hereby grants to You a perpetual,
> worldwide, non-exclusive, no-charge, royalty-free, irrevocable
> copyright license to reproduce, prepare Derivative Works of,
> publicly display, publicly perform, sublicense, and distribute the
> Work and such Derivative Works in Source or Object form.
> 
> 3. Grant of Patent License. Subject to the terms and conditions of
> this License, each Contributor hereby grants to You a perpetual,
> worldwide, non-exclusive, no-charge, royalty-free, irrevocable
> (except as stated in this section) patent license to make, have made,
> use, offer to sell, sell, import, and otherwise transfer the Work,
> where such license applies only to those patent claims licensable
> by such Contributor that are necessarily infringed by their
> Contribution(s) alone or by combination of their Contribution(s)
> with the Work to which such Contribution(s) was submitted. If You
> institute patent litigation against any entity (including a
> cross-claim or counterclaim in a lawsuit) alleging that the Work
> or a Contribution incorporated within the Work constitutes direct
> or contributory patent infringement, then any patent licenses
> granted to You under this License for that Work shall terminate
> as of the date such litigation is filed.
> 
> 4. Redistribution. You may reproduce and distribute copies of the
> Work or Derivative Works thereof in any medium, with or without
> modifications, and in Source or Object form, provided that You
> meet the following conditions:
> 
> (a) You must give any other recipients of the Work or
> Derivative Works a copy of this License; and
> 
> (b) You must cause any modified files to carry prominent notices
> stating that You changed the files; and
> 
> (c) You must retain, in the Source form of any Derivative Works
> that You distribute, all copyright, patent, trademark, and
> attribution notices from the Source form of the Work,
> excluding those notices that do not pertain to any part of
> the Derivative Works; and
> 
> (d) If the Work includes a "NOTICE" text file as part of its
> distribution, then any Derivative Works that You distribute must
> include a readable copy of the attribution notices contained
> within such NOTICE file, excluding those notices that do not
> pertain to any part of the Derivative Works, in at least one
> of the following places: within a NOTICE text file distributed
> as part of the Derivative Works; within the Source form or
> documentation, if provided along with the Derivative Works; or,
> within a display generated by the Derivative Works, if and
> wherever such third-party notices normally appear. The contents
> of the NOTICE file are for informational purposes only and
> do not modify the License. You may add Your own attribution
> notices within Derivative Works that You distribute, alongside
> or as an addendum to the NOTICE text from the Work, provided
> that such additional attribution notices cannot be construed
> as modifying the License.
> 
> You may add Your own copyright statement to Your modifications and
> may provide additional or different license terms and conditions
> for use, reproduction, or distribution of Your modifications, or
> for any such Derivative Works as a whole, provided Your use,
> reproduction, and distribution of the Work otherwise complies with
> the conditions stated in this License.
> 
> 5. Submission of Contributions. Unless You explicitly state otherwise,
> any Contribution intentionally submitted for inclusion in the Work
> by You to the Licensor shall be under the terms and conditions of
> this License, without any additional terms or conditions.
> Notwithstanding the above, nothing herein shall supersede or modify
> the terms of any separate license agreement you may have executed
> with Licensor regarding such Contributions.
> 
> 6. Trademarks. This License does not grant permission to use the trade
> names, trademarks, service marks, or product names of the Licensor,
> except as required for reasonable and customary use in describing the
> origin of the Work and reproducing the content of the NOTICE file.
> 
> 7. Disclaimer of Warranty. Unless required by applicable law or
> agreed to in writing, Licensor provides the Work (and each
> Contributor provides its Contributions) on an "AS IS" BASIS,
> WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
> implied, including, without limitation, any warranties or conditions
> of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
> PARTICULAR PURPOSE. You are solely responsible for determining the
> appropriateness of using or redistributing the Work and assume any
> risks associated with Your exercise of permissions under this License.
> 
> 8. Limitation of Liability. In no event and under no legal theory,
> whether in tort (including negligence), contract, or otherwise,
> unless required by applicable law (such as deliberate and grossly
> negligent acts) or agreed to in writing, shall any Contributor be
> liable to You for damages, including any direct, indirect, special,
> incidental, or consequential damages of any character arising as a
> result of this License or out of the use or inability to use the
> Work (including but not limited to damages for loss of goodwill,
> work stoppage, computer failure or malfunction, or any and all
> other commercial damages or losses), even if such Contributor
> has been advised of the possibility of such damages.
> 
> 9. Accepting Warranty or Additional Liability. While redistributing
> the Work or Derivative Works thereof, You may choose to offer,
> and charge a fee for, acceptance of support, warranty, indemnity,
> or other liability obligations and/or rights consistent with this
> License. However, in accepting such obligations, You may act only
> on Your own behalf and on Your sole responsibility, not on behalf
> of any other Contributor, and only if You agree to indemnify,
> defend, and hold each Contributor harmless for any liability
> incurred by, or claims asserted against, such Contributor by reason
> of your accepting any such warranty or additional liability.
> 
> END OF TERMS AND CONDITIONS
> 
> --- LLVM Exceptions to the Apache 2.0 License ----
> 
> As an exception, if, as a result of your compiling your source code, portions
> of this Software are embedded into an Object form of such source code, you
> may redistribute such embedded portions in such Object form without complying
> with the conditions of Sections 4(a), 4(b) and 4(d) of the License.
> 
> In addition, if you combine or link compiled forms of this Software with
> software that is licensed under the GPLv2 ("Combined Software") and if a
> court of competent jurisdiction determines that the patent provision (Section
> 3), the indemnity provision (Section 9) or other Section of the License
> conflicts with the conditions of the GPLv2, you may retroactively and
> prospectively choose to deem waived or otherwise exclude such Section(s) of
> the License, but only in their entirety and only with respect to the Combined
> Software.

---------------------------------------

## BSD-3-Clause

> Some rights reserved.
> 
> Redistribution and use in source and binary forms, with or without
> modification, are permitted provided that the following conditions are
> met:
> 
> * Redistributions of source code must retain the above copyright
> notice, this list of conditions and the following disclaimer.
> 
> * Redistributions in binary form must reproduce the above
> copyright notice, this list of conditions and the following
> disclaimer in the documentation and/or other materials provided
> with the distribution.
> 
> * The names of the contributors may not be used to endorse or
> promote products derived from this software without specific
> prior written permission.
> 
> THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
> "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
> LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
> A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
> OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
> SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
> LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
> DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
> THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
> (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
> OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---------------------------------------

## BSL-1.0

> Boost Software License - Version 1.0 - August 17th, 2003
> 
> Permission is hereby granted, free of charge, to any person or organization
> obtaining a copy of the software and accompanying documentation covered by
> this license (the "Software") to use, reproduce, display, distribute,
> execute, and transmit the Software, and to prepare derivative works of the
> Software, and to permit third-parties to whom the Software is furnished to
> do so, all subject to the following:
> 
> The copyright notices in the Software and this entire statement, including
> the above license grant, this restriction and the following disclaimer,
> must be included in all copies of the Software, in whole or in part, and
> all derivative works of the Software, unless such copies or derivative
> works are solely in the form of machine-executable object code generated by
> a source language processor.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE, TITLE AND NON-INFRINGEMENT. IN NO EVENT
> SHALL THE COPYRIGHT HOLDERS OR ANYONE DISTRIBUTING THE SOFTWARE BE LIABLE
> FOR ANY DAMAGES OR OTHER LIABILITY, WHETHER IN CONTRACT, TORT OR OTHERWISE,
> ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
> DEALINGS IN THE SOFTWARE.

---------------------------------------

## ISC

> Permission to use, copy, modify, and/or distribute this software for any
> purpose with or without fee is hereby granted, provided that the above
> copyright notice and this permission notice appear in all copies.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
> WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
> MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
> ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
> WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
> ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
> IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## MIT (1)

> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## MIT (2)

> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE

---------------------------------------

## MIT (3)

> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## MIT (4)

> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the “Software”), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## Unicode-3.0 (1)

> UNICODE LICENSE V3
> 
> COPYRIGHT AND PERMISSION NOTICE
> 
> NOTICE TO USER: Carefully read the following legal agreement. BY
> DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
> SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
> TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
> DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.
> 
> Permission is hereby granted, free of charge, to any person obtaining a
> copy of data files and any associated documentation (the "Data Files") or
> software and any associated documentation (the "Software") to deal in the
> Data Files or Software without restriction, including without limitation
> the rights to use, copy, modify, merge, publish, distribute, and/or sell
> copies of the Data Files or Software, and to permit persons to whom the
> Data Files or Software are furnished to do so, provided that either (a)
> this copyright and permission notice appear with all copies of the Data
> Files or Software, or (b) this copyright and permission notice appear in
> associated Documentation.
> 
> THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
> KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
> THIRD PARTY RIGHTS.
> 
> IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
> BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
> OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
> WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
> ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
> FILES OR SOFTWARE.
> 
> Except as contained in this notice, the name of a copyright holder shall
> not be used in advertising or otherwise to promote the sale, use or other
> dealings in these Data Files or Software without prior written
> authorization of the copyright holder.

---------------------------------------

## Unicode-3.0 (2)

> UNICODE LICENSE V3
> 
> COPYRIGHT AND PERMISSION NOTICE
> 
> NOTICE TO USER: Carefully read the following legal agreement. BY
> DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
> SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
> TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
> DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.
> 
> Permission is hereby granted, free of charge, to any person obtaining a
> copy of data files and any associated documentation (the "Data Files") or
> software and any associated documentation (the "Software") to deal in the
> Data Files or Software without restriction, including without limitation
> the rights to use, copy, modify, merge, publish, distribute, and/or sell
> copies of the Data Files or Software, and to permit persons to whom the
> Data Files or Software are furnished to do so, provided that either (a)
> this copyright and permission notice appear with all copies of the Data
> Files or Software, or (b) this copyright and permission notice appear in
> associated Documentation.
> 
> THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
> KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
> THIRD PARTY RIGHTS.
> 
> IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
> BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
> OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
> WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
> ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
> FILES OR SOFTWARE.
> 
> Except as contained in this notice, the name of a copyright holder shall
> not be used in advertising or otherwise to promote the sale, use or other
> dealings in these Data Files or Software without prior written
> authorization of the copyright holder.
> 
> SPDX-License-Identifier: Unicode-3.0
> 
> —
> 
> Portions of ICU4X may have been adapted from ICU4C and/or ICU4J.
> ICU 1.8.1 to ICU 57.1 © 1995-2016 International Business Machines Corporation and others.

---------------------------------------

## Unlicense

> This is free and unencumbered software released into the public domain.
> 
> Anyone is free to copy, modify, publish, use, compile, sell, or
> distribute this software, either in source code form or as a compiled
> binary, for any purpose, commercial or non-commercial, and by any
> means.
> 
> In jurisdictions that recognize copyright laws, the author or authors
> of this software dedicate any and all copyright interest in the
> software to the public domain. We make this dedication for the benefit
> of the public at large and to the detriment of our heirs and
> successors. We intend this dedication to be an overt act of
> relinquishment in perpetuity of all present and future rights to this
> software under copyright law.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR
> OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
> ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
> OTHER DEALINGS IN THE SOFTWARE.
> 
> For more information, please refer to <http://unlicense.org/>

---------------------------------------

## Zlib

> This software is provided 'as-is', without any express or implied warranty. In
> no event will the authors be held liable for any damages arising from the use of
> this software.
> 
> Permission is granted to anyone to use this software for any purpose, including
> commercial applications, and to alter it and redistribute it freely, subject to
> the following restrictions:
> 
> 1. The origin of this software must not be misrepresented; you must not claim
> that you wrote the original software. If you use this software in a product,
> an acknowledgment in the product documentation would be appreciated but is
> not required.
> 
> 2. Altered source versions must be plainly marked as such, and must not be
> misrepresented as being the original software.
> 
> 3. This notice may not be removed or altered from any source distribution.
```

### secure-json-parse 的 `LICENSE`

- 适用包：`secure-json-parse@4.1.1`
- 来源：来自已安装包的 `node_modules`；sha256（LF 文本）`354dacd69de5070d69b2e4c5598bd1f51d980775422c3ee663160f9da88ebf63`。

```text
Copyright (c) 2019, Sideway Inc, and project contributors
Copyright (c) 2019-present The Fastify team <https://github.com/fastify/fastify#team>
All rights reserved.

The complete list of contributors can be found at:
- https://github.com/hapijs/bourne/graphs/contributors
- https://github.com/fastify/secure-json-parse/graphs/contributors

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### vite 的 `LICENSE.md`

- 适用包：`vite@7.3.8`
- 来源：来自已安装包的 `node_modules`；sha256（LF 文本）`a77a1c089806b39ad339535bdf3677f636c91d96693e8ad7b11fe733f650ea64`。

```text
# Vite core license
Vite is released under the MIT license:

MIT License

Copyright (c) 2019-present, VoidZero Inc. and Vite contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

# Licenses of bundled dependencies
The published Vite artifact additionally contains code with the following licenses:
BSD-2-Clause, CC0-1.0, ISC, MIT

# Bundled dependencies:
## @jridgewell/gen-mapping, @jridgewell/remapping, @jridgewell/sourcemap-codec, @jridgewell/trace-mapping
License: MIT
By: Justin Ridgewell
Repositories: https://github.com/jridgewell/sourcemaps, https://github.com/jridgewell/sourcemaps, https://github.com/jridgewell/sourcemaps, https://github.com/jridgewell/sourcemaps

> Copyright 2024 Justin Ridgewell <justin@ridgewell.name>
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## @jridgewell/resolve-uri
License: MIT
By: Justin Ridgewell
Repository: https://github.com/jridgewell/resolve-uri

> Copyright 2019 Justin Ridgewell <jridgewell@google.com>
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## @polka/compression
License: MIT
Repository: https://github.com/lukeed/polka

---------------------------------------

## @polka/url
License: MIT
By: Luke Edwards
Repository: https://github.com/lukeed/polka

---------------------------------------

## @rolldown/pluginutils
License: MIT
Repository: https://github.com/rolldown/rolldown

> MIT License
> 
> Copyright (c) 2024-present VoidZero Inc. & Contributors
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
> 
> end of terms and conditions
> 
> The licenses of externally maintained libraries from which parts of the Software is derived are listed [here](https://github.com/rolldown/rolldown/blob/main/THIRD-PARTY-LICENSE).

---------------------------------------

## @rollup/plugin-alias, @rollup/plugin-commonjs, @rollup/plugin-dynamic-import-vars, @rollup/pluginutils
License: MIT
By: Johannes Stein
Repository: https://github.com/rollup/plugins

License: MIT
By: Rich Harris
Repository: https://github.com/rollup/plugins

License: MIT
By: LarsDenBakker
Repository: https://github.com/rollup/plugins

License: MIT
By: Rich Harris
Repository: https://github.com/rollup/plugins

> The MIT License (MIT)
> 
> Copyright (c) 2019 RollupJS Plugin Contributors (https://github.com/rollup/plugins/graphs/contributors)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## anymatch
License: ISC
By: Elan Shanker
Repository: https://github.com/micromatch/anymatch

> The ISC License
> 
> Copyright (c) 2019 Elan Shanker, Paul Miller (https://paulmillr.com)
> 
> Permission to use, copy, modify, and/or distribute this software for any
> purpose with or without fee is hereby granted, provided that the above
> copyright notice and this permission notice appear in all copies.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
> WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
> MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
> ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
> WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
> ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
> IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## artichokie
License: MIT
By: sapphi-red, Evan You
Repository: https://github.com/sapphi-red/artichokie

> MIT License
> 
> Copyright (c) 2020-present, Yuxi (Evan) You
> Copyright (c) 2023-present, sapphi-red
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## binary-extensions
License: MIT
By: Sindre Sorhus
Repository: https://github.com/sindresorhus/binary-extensions

> MIT License
> 
> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
> Copyright (c) Paul Miller (https://paulmillr.com)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## braces, fill-range, is-number
License: MIT
By: Jon Schlinkert, Brian Woodward, Elan Shanker, Eugene Sharygin, hemanth.hm
Repository: https://github.com/micromatch/braces

License: MIT
By: Jon Schlinkert, Edo Rivai, Paul Miller, Rouven Weßling
Repository: https://github.com/jonschlinkert/fill-range

License: MIT
By: Jon Schlinkert, Olsten Larck, Rouven Weßling
Repository: https://github.com/jonschlinkert/is-number

> The MIT License (MIT)
> 
> Copyright (c) 2014-present, Jon Schlinkert.
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## bundle-name, default-browser, default-browser-id, define-lazy-prop, is-docker, is-inside-container, is-wsl, open, run-applescript, wsl-utils
License: MIT
By: Sindre Sorhus
Repositories: https://github.com/sindresorhus/bundle-name, https://github.com/sindresorhus/default-browser, https://github.com/sindresorhus/default-browser-id, https://github.com/sindresorhus/define-lazy-prop, https://github.com/sindresorhus/is-docker, https://github.com/sindresorhus/is-inside-container, https://github.com/sindresorhus/is-wsl, https://github.com/sindresorhus/open, https://github.com/sindresorhus/run-applescript, https://github.com/sindresorhus/wsl-utils

> MIT License
> 
> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## cac
License: MIT
By: egoist
Repository: https://github.com/egoist/cac

> The MIT License (MIT)
> 
> Copyright (c) EGOIST <0x142857@gmail.com> (https://github.com/egoist)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## chokidar
License: MIT
By: Paul Miller, Elan Shanker
Repository: https://github.com/paulmillr/chokidar

> The MIT License (MIT)
> 
> Copyright (c) 2012-2019 Paul Miller (https://paulmillr.com), Elan Shanker
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the “Software”), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## commondir, shell-quote
License: MIT
By: James Halliday
Repositories: http://github.com/substack/node-commondir, http://github.com/ljharb/shell-quote

> The MIT License
> 
> Copyright (c) 2013 James Halliday (mail@substack.net)
> 
> Permission is hereby granted, free of charge, 
> to any person obtaining a copy of this software and 
> associated documentation files (the "Software"), to 
> deal in the Software without restriction, including 
> without limitation the rights to use, copy, modify, 
> merge, publish, distribute, sublicense, and/or sell 
> copies of the Software, and to permit persons to whom 
> the Software is furnished to do so, 
> subject to the following conditions:
> 
> The above copyright notice and this permission notice 
> shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, 
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES 
> OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. 
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR 
> ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, 
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE 
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## connect
License: MIT
By: TJ Holowaychuk, Douglas Christopher Wilson, Jonathan Ong, Tim Caswell
Repository: https://github.com/senchalabs/connect

> (The MIT License)
> 
> Copyright (c) 2010 Sencha Inc.
> Copyright (c) 2011 LearnBoost
> Copyright (c) 2011-2014 TJ Holowaychuk
> Copyright (c) 2015 Douglas Christopher Wilson
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## convert-source-map
License: MIT
By: Thorsten Lorenz
Repository: https://github.com/thlorenz/convert-source-map

> Copyright 2013 Thorsten Lorenz. 
> All rights reserved.
> 
> Permission is hereby granted, free of charge, to any person
> obtaining a copy of this software and associated documentation
> files (the "Software"), to deal in the Software without
> restriction, including without limitation the rights to use,
> copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the
> Software is furnished to do so, subject to the following
> conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
> OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
> HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
> WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
> FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
> OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## cors
License: MIT
By: Troy Goode
Repository: https://github.com/expressjs/cors

> (The MIT License)
> 
> Copyright (c) 2013 Troy Goode <troygoode@gmail.com>
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## cross-spawn
License: MIT
By: André Cruz
Repository: https://github.com/moxystudio/node-cross-spawn

> The MIT License (MIT)
> 
> Copyright (c) 2018 Made With MOXY Lda <hello@moxy.studio>
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## cssesc
License: MIT
By: Mathias Bynens
Repository: https://github.com/mathiasbynens/cssesc

> Copyright Mathias Bynens <https://mathiasbynens.be/>
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> "Software"), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
> LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
> OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
> WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## dotenv
License: BSD-2-Clause
Repository: https://github.com/motdotla/dotenv

> Copyright (c) 2015, Scott Motte
> All rights reserved.
> 
> Redistribution and use in source and binary forms, with or without
> modification, are permitted provided that the following conditions are met:
> 
> * Redistributions of source code must retain the above copyright notice, this
>   list of conditions and the following disclaimer.
> 
> * Redistributions in binary form must reproduce the above copyright notice,
>   this list of conditions and the following disclaimer in the documentation
>   and/or other materials provided with the distribution.
> 
> THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
> AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
> IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
> DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
> FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
> DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
> SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
> CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
> OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
> OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---------------------------------------

## dotenv-expand
License: BSD-2-Clause
By: motdotla
Repository: https://github.com/motdotla/dotenv-expand

> Copyright (c) 2016, Scott Motte
> All rights reserved.
> 
> Redistribution and use in source and binary forms, with or without
> modification, are permitted provided that the following conditions are met:
> 
> * Redistributions of source code must retain the above copyright notice, this
>   list of conditions and the following disclaimer.
> 
> * Redistributions in binary form must reproduce the above copyright notice,
>   this list of conditions and the following disclaimer in the documentation
>   and/or other materials provided with the distribution.
> 
> THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
> AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
> IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
> DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
> FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
> DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
> SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
> CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
> OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
> OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---------------------------------------

## ee-first
License: MIT
By: Jonathan Ong, Douglas Christopher Wilson
Repository: https://github.com/jonathanong/ee-first

> The MIT License (MIT)
> 
> Copyright (c) 2014 Jonathan Ong me@jongleberry.com
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## encodeurl
License: MIT
By: Douglas Christopher Wilson
Repository: https://github.com/pillarjs/encodeurl

> (The MIT License)
> 
> Copyright (c) 2016 Douglas Christopher Wilson
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## entities
License: BSD-2-Clause
By: Felix Boehm
Repository: https://github.com/fb55/entities

> Copyright (c) Felix Böhm
> All rights reserved.
> 
> Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:
> 
> Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
> 
> Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
> 
> THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS,
> EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---------------------------------------

## es-module-lexer
License: MIT
By: Guy Bedford
Repository: https://github.com/guybedford/es-module-lexer

> MIT License
> -----------
> 
> Copyright (C) 2018-2022 Guy Bedford
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## escape-html
License: MIT
Repository: https://github.com/component/escape-html

> (The MIT License)
> 
> Copyright (c) 2012-2013 TJ Holowaychuk
> Copyright (c) 2015 Andreas Lubbe
> Copyright (c) 2015 Tiancheng "Timothy" Gu
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## estree-walker
License: MIT
By: Rich Harris
Repository: https://github.com/Rich-Harris/estree-walker

> Copyright (c) 2015-20 [these people](https://github.com/Rich-Harris/estree-walker/graphs/contributors)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## etag
License: MIT
By: Douglas Christopher Wilson, David Björklund
Repository: https://github.com/jshttp/etag

> (The MIT License)
> 
> Copyright (c) 2014-2016 Douglas Christopher Wilson
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## finalhandler
License: MIT
By: Douglas Christopher Wilson
Repository: https://github.com/pillarjs/finalhandler

> (The MIT License)
> 
> Copyright (c) 2014-2017 Douglas Christopher Wilson <doug@somethingdoug.com>
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## follow-redirects
License: MIT
By: Ruben Verborgh, Olivier Lalonde, James Talmage
Repository: https://github.com/follow-redirects/follow-redirects

> Copyright 2014–present Olivier Lalonde <olalonde@gmail.com>, James Talmage <james@talmage.io>, Ruben Verborgh
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of
> this software and associated documentation files (the "Software"), to deal in
> the Software without restriction, including without limitation the rights to
> use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
> of the Software, and to permit persons to whom the Software is furnished to do
> so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
> WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR
> IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## generic-names
License: MIT
By: Alexey Litvinov
Repository: https://github.com/css-modules/generic-names

> The MIT License (MIT)
> 
> Copyright (c) 2015 Alexey Litvinov
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## glob-parent
License: ISC
By: Gulp Team, Elan Shanker, Blaine Bublitz
Repository: https://github.com/gulpjs/glob-parent

> The ISC License
> 
> Copyright (c) 2015, 2019 Elan Shanker
> 
> Permission to use, copy, modify, and/or distribute this software for any
> purpose with or without fee is hereby granted, provided that the above
> copyright notice and this permission notice appear in all copies.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
> WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
> MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
> ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
> WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
> ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
> IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## host-validation-middleware
License: MIT
By: sapphi-red
Repository: https://github.com/sapphi-red/host-validation-middleware

> MIT License
> 
> Copyright (c) 2025 sapphi-red
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## http-proxy-3
License: MIT
By: William Stein, Charlie Robbins, Jimb Esser, jcrugzz
Repository: https://github.com/sagemathinc/http-proxy-3

> node-http-3
> 
> Copyright (c) 2010-2025 William Stein, Charlie Robbins, Jarrett Cruger & the Contributors.
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> "Software"), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
> LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
> OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
> WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## icss-utils
License: ISC
By: Glen Maddern
Repository: https://github.com/css-modules/icss-utils

> ISC License (ISC)
> Copyright 2018 Glen Maddern
> 
> Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## is-binary-path
License: MIT
By: Sindre Sorhus
Repository: https://github.com/sindresorhus/is-binary-path

> MIT License
> 
> Copyright (c) 2019 Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com), Paul Miller (https://paulmillr.com)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## is-extglob
License: MIT
By: Jon Schlinkert
Repository: https://github.com/jonschlinkert/is-extglob

> The MIT License (MIT)
> 
> Copyright (c) 2014-2016, Jon Schlinkert
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## is-glob
License: MIT
By: Jon Schlinkert, Brian Woodward, Daniel Perez
Repository: https://github.com/micromatch/is-glob

> The MIT License (MIT)
> 
> Copyright (c) 2014-2017, Jon Schlinkert.
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## is-reference
License: MIT
By: Rich Harris
Repository: https://github.com/Rich-Harris/is-reference

---------------------------------------

## isexe, which
License: ISC
By: Isaac Z. Schlueter
Repositories: https://github.com/isaacs/isexe, https://github.com/isaacs/node-which

> The ISC License
> 
> Copyright (c) Isaac Z. Schlueter and Contributors
> 
> Permission to use, copy, modify, and/or distribute this software for any
> purpose with or without fee is hereby granted, provided that the above
> copyright notice and this permission notice appear in all copies.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
> WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
> MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
> ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
> WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
> ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
> IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## js-tokens
License: MIT
By: Simon Lydell
Repository: https://github.com/lydell/js-tokens

> The MIT License (MIT)
> 
> Copyright (c) 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024 Simon Lydell
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## launch-editor, launch-editor-middleware
License: MIT
By: Evan You
Repositories: https://github.com/vitejs/launch-editor, https://github.com/vitejs/launch-editor

> The MIT License (MIT)
> 
> Copyright (c) 2017-present, Yuxi (Evan) You
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## lilconfig
License: MIT
By: antonk52
Repository: https://github.com/antonk52/lilconfig

> MIT License
> 
> Copyright (c) 2022 Anton Kastritskiy
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## loader-utils
License: MIT
By: Tobias Koppers @sokra
Repository: https://github.com/webpack/loader-utils

> Copyright JS Foundation and other contributors
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## lodash.camelcase
License: MIT
By: John-David Dalton, Blaine Bublitz, Mathias Bynens
Repository: https://github.com/lodash/lodash

> Copyright jQuery Foundation and other contributors <https://jquery.org/>
> 
> Based on Underscore.js, copyright Jeremy Ashkenas,
> DocumentCloud and Investigative Reporters & Editors <http://underscorejs.org/>
> 
> This software consists of voluntary contributions made by many
> individuals. For exact contribution history, see the revision history
> available at https://github.com/lodash/lodash
> 
> The following license applies to all parts of this software except as
> documented below:
> 
> ====
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> "Software"), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
> LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
> OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
> WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
> 
> ====
> 
> Copyright and related rights for sample code are waived via CC0. Sample
> code is defined as all source code displayed within the prose of the
> documentation.
> 
> CC0: http://creativecommons.org/publicdomain/zero/1.0/
> 
> ====
> 
> Files located in the node_modules and vendor directories are externally
> maintained libraries used by this software which have their own
> licenses; we recommend you read them, as their terms may differ from the
> terms above.

---------------------------------------

## magic-string
License: MIT
By: Rich Harris
Repository: https://github.com/Rich-Harris/magic-string

> Copyright 2018 Rich Harris
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## mlly, ufo
License: MIT
Repositories: https://github.com/unjs/mlly, https://github.com/unjs/ufo

> MIT License
> 
> Copyright (c) Pooya Parsa <pooya@pi0.io>
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## mrmime
License: MIT
By: Luke Edwards
Repository: https://github.com/lukeed/mrmime

> The MIT License (MIT)
> 
> Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (https://lukeed.com)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## normalize-path
License: MIT
By: Jon Schlinkert, Blaine Bublitz
Repository: https://github.com/jonschlinkert/normalize-path

> The MIT License (MIT)
> 
> Copyright (c) 2014-2018, Jon Schlinkert.
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## object-assign
License: MIT
By: Sindre Sorhus
Repository: https://github.com/sindresorhus/object-assign

> The MIT License (MIT)
> 
> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## obug
License: MIT
By: Kevin Deng
Repository: https://github.com/sxzz/obug

> The MIT License (MIT)
> 
> Copyright © 2025-PRESENT Kevin Deng (https://github.com/sxzz)
> Copyright (c) 2014-2017 TJ Holowaychuk <tj@vision-media.ca>
> Copyright (c) 2018-2021 Josh Junon
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## on-finished
License: MIT
By: Douglas Christopher Wilson, Jonathan Ong
Repository: https://github.com/jshttp/on-finished

> (The MIT License)
> 
> Copyright (c) 2013 Jonathan Ong <me@jongleberry.com>
> Copyright (c) 2014 Douglas Christopher Wilson <doug@somethingdoug.com>
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## parse5
License: MIT
By: Ivan Nikulin, https://github.com/inikulin/parse5/graphs/contributors
Repository: https://github.com/inikulin/parse5

> Copyright (c) 2013-2019 Ivan Nikulin (ifaaan@gmail.com, https://github.com/inikulin)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## parseurl
License: MIT
By: Douglas Christopher Wilson, Jonathan Ong
Repository: https://github.com/pillarjs/parseurl

> (The MIT License)
> 
> Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
> Copyright (c) 2014-2017 Douglas Christopher Wilson <doug@somethingdoug.com>
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## path-key, shebang-regex
License: MIT
By: Sindre Sorhus
Repositories: https://github.com/sindresorhus/path-key, https://github.com/sindresorhus/shebang-regex

> MIT License
> 
> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## periscopic
License: MIT
Repository: https://github.com/Rich-Harris/periscopic

> Copyright (c) 2019 Rich Harris
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## picocolors
License: ISC
By: Alexey Raspopov
Repository: https://github.com/alexeyraspopov/picocolors

> ISC License
> 
> Copyright (c) 2021-2024 Oleksii Raspopov, Kostiantyn Denysov, Anton Verinov
> 
> Permission to use, copy, modify, and/or distribute this software for any
> purpose with or without fee is hereby granted, provided that the above
> copyright notice and this permission notice appear in all copies.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
> WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
> MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
> ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
> WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
> ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
> OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## postcss-import
License: MIT
By: Maxime Thirouin
Repository: https://github.com/postcss/postcss-import

> The MIT License (MIT)
> 
> Copyright (c) 2014 Maxime Thirouin, Jason Campbell & Kevin Mårtensson
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of
> this software and associated documentation files (the "Software"), to deal in
> the Software without restriction, including without limitation the rights to
> use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
> the Software, and to permit persons to whom the Software is furnished to do so,
> subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
> FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
> IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
> CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## postcss-load-config
License: MIT
By: Michael Ciniawky, Ryan Dunckel, Mateusz Derks, Dalton Santos, Patrick Gilday, François Wouts
Repository: https://github.com/postcss/postcss-load-config

> The MIT License (MIT)
> 
> Copyright Michael Ciniawsky <michael.ciniawsky@gmail.com>
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of
> this software and associated documentation files (the "Software"), to deal in
> the Software without restriction, including without limitation the rights to
> use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
> the Software, and to permit persons to whom the Software is furnished to do so,
> subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
> FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
> IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
> CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## postcss-modules
License: MIT
By: Alexander Madyankin
Repository: https://github.com/css-modules/postcss-modules

> The MIT License (MIT)
> 
> Copyright 2015-present Alexander Madyankin <alexander@madyankin.name>
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of
> this software and associated documentation files (the "Software"), to deal in
> the Software without restriction, including without limitation the rights to
> use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
> the Software, and to permit persons to whom the Software is furnished to do so,
> subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
> FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
> IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
> CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## postcss-modules-extract-imports
License: ISC
By: Glen Maddern
Repository: https://github.com/css-modules/postcss-modules-extract-imports

> Copyright 2015 Glen Maddern
> 
> Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## postcss-modules-local-by-default
License: MIT
By: Mark Dalgleish
Repository: https://github.com/css-modules/postcss-modules-local-by-default

> The MIT License (MIT)
> 
> Copyright 2015 Mark Dalgleish <mark.john.dalgleish@gmail.com>
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of
> this software and associated documentation files (the "Software"), to deal in
> the Software without restriction, including without limitation the rights to
> use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
> the Software, and to permit persons to whom the Software is furnished to do so,
> subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
> FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
> IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
> CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## postcss-modules-scope
License: ISC
By: Glen Maddern
Repository: https://github.com/css-modules/postcss-modules-scope

> ISC License (ISC)
> 
> Copyright (c) 2015, Glen Maddern
> 
> Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## postcss-modules-values
License: ISC
By: Glen Maddern
Repository: https://github.com/css-modules/postcss-modules-values

> ISC License (ISC)
> 
> Copyright (c) 2015, Glen Maddern
> 
> Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.
> 
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## postcss-selector-parser
License: MIT
By: Ben Briggs, Chris Eppstein
Repository: https://github.com/postcss/postcss-selector-parser

> Copyright (c) Ben Briggs <beneb.info@gmail.com> (http://beneb.info)
> 
> Permission is hereby granted, free of charge, to any person
> obtaining a copy of this software and associated documentation
> files (the "Software"), to deal in the Software without
> restriction, including without limitation the rights to use,
> copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the
> Software is furnished to do so, subject to the following
> conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
> OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
> HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
> WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
> FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
> OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## postcss-value-parser
License: MIT
By: Bogdan Chadkin
Repository: https://github.com/TrySound/postcss-value-parser

> Copyright (c) Bogdan Chadkin <trysound@yandex.ru>
> 
> Permission is hereby granted, free of charge, to any person
> obtaining a copy of this software and associated documentation
> files (the "Software"), to deal in the Software without
> restriction, including without limitation the rights to use,
> copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the
> Software is furnished to do so, subject to the following
> conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
> OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
> HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
> WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
> FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
> OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## readdirp
License: MIT
By: Thorsten Lorenz, Paul Miller
Repository: https://github.com/paulmillr/readdirp

> MIT License
> 
> Copyright (c) 2012-2019 Thorsten Lorenz, Paul Miller (https://paulmillr.com)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## resolve.exports, totalist
License: MIT
By: Luke Edwards
Repositories: https://github.com/lukeed/resolve.exports, https://github.com/lukeed/totalist

> The MIT License (MIT)
> 
> Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## shebang-command
License: MIT
By: Kevin Mårtensson
Repository: https://github.com/kevva/shebang-command

> MIT License
> 
> Copyright (c) Kevin Mårtensson <kevinmartensson@gmail.com> (github.com/kevva)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## sirv
License: MIT
By: Luke Edwards
Repository: https://github.com/lukeed/sirv

---------------------------------------

## statuses
License: MIT
By: Douglas Christopher Wilson, Jonathan Ong
Repository: https://github.com/jshttp/statuses

> The MIT License (MIT)
> 
> Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
> Copyright (c) 2016 Douglas Christopher Wilson <doug@somethingdoug.com>
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## string-hash
License: CC0-1.0
By: The Dark Sky Company
Repository: https://github.com/darkskyapp/string-hash

---------------------------------------

## strip-literal
License: MIT
By: Anthony Fu
Repository: https://github.com/antfu/strip-literal

> MIT License
> 
> Copyright (c) 2022 Anthony Fu <https://github.com/antfu>
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## to-regex-range
License: MIT
By: Jon Schlinkert, Rouven Weßling
Repository: https://github.com/micromatch/to-regex-range

> The MIT License (MIT)
> 
> Copyright (c) 2015-present, Jon Schlinkert.
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## tsconfck
License: MIT
By: dominikg
Repository: https://github.com/dominikg/tsconfck

> MIT License
> 
> Copyright (c) 2021-present dominikg and [contributors](https://github.com/dominikg/tsconfck/graphs/contributors)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
> 
> -- Licenses for 3rd-party code included in tsconfck --
> 
> # strip-bom and strip-json-comments
> MIT License
> 
> Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## unpipe
License: MIT
By: Douglas Christopher Wilson
Repository: https://github.com/stream-utils/unpipe

> (The MIT License)
> 
> Copyright (c) 2015 Douglas Christopher Wilson <doug@somethingdoug.com>
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## util-deprecate
License: MIT
By: Nathan Rajlich
Repository: https://github.com/TooTallNate/util-deprecate

> (The MIT License)
> 
> Copyright (c) 2014 Nathan Rajlich <nathan@tootallnate.net>
> 
> Permission is hereby granted, free of charge, to any person
> obtaining a copy of this software and associated documentation
> files (the "Software"), to deal in the Software without
> restriction, including without limitation the rights to use,
> copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the
> Software is furnished to do so, subject to the following
> conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
> OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
> HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
> WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
> FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
> OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## utils-merge
License: MIT
By: Jared Hanson
Repository: https://github.com/jaredhanson/utils-merge

> The MIT License (MIT)
> 
> Copyright (c) 2013-2017 Jared Hanson
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of
> this software and associated documentation files (the "Software"), to deal in
> the Software without restriction, including without limitation the rights to
> use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
> the Software, and to permit persons to whom the Software is furnished to do so,
> subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
> FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
> IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
> CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## vary
License: MIT
By: Douglas Christopher Wilson
Repository: https://github.com/jshttp/vary

> (The MIT License)
> 
> Copyright (c) 2014-2017 Douglas Christopher Wilson
> 
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> 'Software'), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
> 
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
> IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## ws
License: MIT
By: Einar Otto Stangvik
Repository: https://github.com/websockets/ws

> Copyright (c) 2011 Einar Otto Stangvik <einaros@gmail.com>
> Copyright (c) 2013 Arnout Kazemier and contributors
> Copyright (c) 2016 Luigi Pinca and contributors
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of
> this software and associated documentation files (the "Software"), to deal in
> the Software without restriction, including without limitation the rights to
> use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
> the Software, and to permit persons to whom the Software is furnished to do so,
> subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
> FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
> IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
> CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

### vitest 的 `LICENSE.md`

- 适用包：`vitest@4.1.12`
- 来源：来自已安装包的 `node_modules`；sha256（LF 文本）`881d660c26831481b697e39724d4a35c9f86e07b67156d4aeb693a0b39910435`。

```text
# Vitest core license
Vitest is released under the MIT license:

MIT License

Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

# Licenses of bundled dependencies
The published Vitest artifact additionally contains code with the following licenses:
BSD-3-Clause, ISC, MIT

# Bundled dependencies:
## @antfu/install-pkg
License: MIT
By: Anthony Fu
Repository: git+https://github.com/antfu/install-pkg.git

> MIT License
>
> Copyright (c) 2021 Anthony Fu <https://github.com/antfu>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## @bomb.sh/tab
License: MIT
By: Bombshell Authors
Repository: git+https://github.com/bombshell-dev/tab.git

---------------------------------------

## @jridgewell/resolve-uri
License: MIT
By: Justin Ridgewell
Repository: https://github.com/jridgewell/resolve-uri

> Copyright 2019 Justin Ridgewell <jridgewell@google.com>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## @jridgewell/sourcemap-codec
License: MIT
By: Justin Ridgewell
Repository: git+https://github.com/jridgewell/sourcemaps.git

> Copyright 2024 Justin Ridgewell <justin@ridgewell.name>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## @jridgewell/trace-mapping
License: MIT
By: Justin Ridgewell
Repository: git+https://github.com/jridgewell/sourcemaps.git

> Copyright 2024 Justin Ridgewell <justin@ridgewell.name>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## @sinonjs/commons
License: BSD-3-Clause
Repository: git+https://github.com/sinonjs/commons.git

> BSD 3-Clause License
>
> Copyright (c) 2018, Sinon.JS
> All rights reserved.
>
> Redistribution and use in source and binary forms, with or without
> modification, are permitted provided that the following conditions are met:
>
> * Redistributions of source code must retain the above copyright notice, this
>   list of conditions and the following disclaimer.
>
> * Redistributions in binary form must reproduce the above copyright notice,
>   this list of conditions and the following disclaimer in the documentation
>   and/or other materials provided with the distribution.
>
> * Neither the name of the copyright holder nor the names of its
>   contributors may be used to endorse or promote products derived from
>   this software without specific prior written permission.
>
> THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
> AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
> IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
> DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
> FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
> DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
> SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
> CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
> OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
> OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---------------------------------------

## @sinonjs/fake-timers
License: BSD-3-Clause
By: Christian Johansen
Repository: git+https://github.com/sinonjs/fake-timers.git

> Copyright (c) 2010-2014, Christian Johansen, christian@cjohansen.no. All rights reserved.
>
> Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:
>
> 1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
>
> 2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
>
> 3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.
>
> THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---------------------------------------

## acorn
License: MIT
By: Marijn Haverbeke, Ingvar Stepanyan, Adrian Heine
Repository: https://github.com/acornjs/acorn.git

> MIT License
>
> Copyright (C) 2012-2022 by various contributors (see AUTHORS)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## acorn-walk
License: MIT
By: Marijn Haverbeke, Ingvar Stepanyan, Adrian Heine
Repository: https://github.com/acornjs/acorn.git

> MIT License
>
> Copyright (C) 2012-2020 by various contributors (see AUTHORS)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## birpc
License: MIT
By: Anthony Fu
Repository: git+https://github.com/antfu-collective/birpc.git

> MIT License
>
> Copyright (c) 2021 Anthony Fu <https://github.com/antfu>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## cac
License: MIT
By: egoist
Repository: egoist/cac

> The MIT License (MIT)
>
> Copyright (c) EGOIST <0x142857@gmail.com> (https://github.com/egoist)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## empathic
License: MIT
By: Luke Edwards
Repository: lukeed/empathic

> MIT License
>
> Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## flatted
License: ISC
By: Andrea Giammarchi
Repository: git+https://github.com/WebReflection/flatted.git

> ISC License
>
> Copyright (c) 2018-2020, Andrea Giammarchi, @WebReflection
>
> Permission to use, copy, modify, and/or distribute this software for any
> purpose with or without fee is hereby granted, provided that the above
> copyright notice and this permission notice appear in all copies.
>
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
> REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
> AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
> INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
> LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE
> OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
> PERFORMANCE OF THIS SOFTWARE.

---------------------------------------

## js-tokens
License: MIT
By: Simon Lydell
Repository: lydell/js-tokens

> The MIT License (MIT)
>
> Copyright (c) 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023 Simon Lydell
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## kleur
License: MIT
By: Luke Edwards
Repository: lukeed/kleur

> The MIT License (MIT)
>
> Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## local-pkg
License: MIT
By: Anthony Fu
Repository: git+https://github.com/antfu-collective/local-pkg.git

> MIT License
>
> Copyright (c) 2021 Anthony Fu <https://github.com/antfu>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## mime
License: MIT
By: Robert Kieffer
Repository: https://github.com/broofa/mime

> MIT License
>
> Copyright (c) 2023 Robert Kieffer
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## mlly
License: MIT
Repository: unjs/mlly

> MIT License
>
> Copyright (c) Pooya Parsa <pooya@pi0.io>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## package-manager-detector
License: MIT
By: Anthony Fu
Repository: git+https://github.com/antfu-collective/package-manager-detector.git

> MIT License
>
> Copyright (c) 2020-PRESENT Anthony Fu <https://github.com/antfu>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## prompts
License: MIT
By: Terkel Gjervig
Repository: terkelg/prompts

> MIT License
>
> Copyright (c) 2018 Terkel Gjervig Nielsen
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## quansync
License: MIT
By: Anthony Fu, 三咲智子 Kevin Deng
Repository: git+https://github.com/quansync-dev/quansync.git

> MIT License
>
> Copyright (c) 2025-PRESENT Anthony Fu <https://github.com/antfu> and Kevin Deng <https://github.com/sxzz>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## sisteransi
License: MIT
By: Terkel Gjervig
Repository: https://github.com/terkelg/sisteransi

> MIT License
>
> Copyright (c) 2018 Terkel Gjervig Nielsen
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## strip-literal
License: MIT
By: Anthony Fu
Repository: git+https://github.com/antfu/strip-literal.git

> MIT License
>
> Copyright (c) 2022 Anthony Fu <https://github.com/antfu>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## tinyhighlight
License: MIT
Repository: git+https://github.com/tinylibs/tinyhighlight.git

> # Tinyhighlight core license
>
> MIT License
>
> Copyright (c) 2023 Tinylibs
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
>
> # Additionaly Tinyhighlight modifies code with the following licenses:
>
> MIT
>
> ## @babel/highlight
>
> MIT License
>
> Copyright (c) 2014-present Sebastian McKenzie and other contributors
>
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> "Software"), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
>
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
> LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
> OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
> WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
>
> ## @babel/helper-validator-identifier
>
> MIT License
>
> Copyright (c) 2014-present Sebastian McKenzie and other contributors
>
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> "Software"), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
>
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
> LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
> OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
> WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---------------------------------------

## type-detect
License: MIT
By: Jake Luer, Keith Cirkel, David Losert, Aleksey Shvayka, Lucas Fernandes da Costa, Grant Snodgrass, Jeremy Tice, Edward Betts, dvlsg, Amila Welihinda, Jake Champion, Miroslav Bajtoš
Repository: git+ssh://git@github.com/chaijs/type-detect.git

> Copyright (c) 2013 Jake Luer <jake@alogicalparadox.com> (http://alogicalparadox.com)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

---------------------------------------

## ufo
License: MIT
Repository: unjs/ufo

> MIT License
>
> Copyright (c) Pooya Parsa <pooya@pi0.io>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

---------------------------------------

## ws
License: MIT
By: Einar Otto Stangvik
Repository: git+https://github.com/websockets/ws.git

> Copyright (c) 2011 Einar Otto Stangvik <einaros@gmail.com>
> Copyright (c) 2013 Arnout Kazemier and contributors
> Copyright (c) 2016 Luigi Pinca and contributors
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of
> this software and associated documentation files (the "Software"), to deal in
> the Software without restriction, including without limitation the rights to
> use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
> the Software, and to permit persons to whom the Software is furnished to do so,
> subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
> FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
> IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
> CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## 逐包条目（206 条）

按包名字母序、同包按版本排序。每条依次为 `name@version`、许可表达式、仓库、作者（元数据提供时）、版权行（许可文件提供时）。标注「许可文件来源 unpkg」的包未在本机安装，许可文件取自 unpkg 对应版本；其余有许可文件的条目均来自已安装包的 `node_modules`。

- `@esbuild/aix-ppc64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/android-arm@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/android-arm64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/android-x64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/darwin-arm64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/darwin-x64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/freebsd-arm64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/freebsd-x64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/linux-arm@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/linux-arm64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/linux-ia32@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/linux-loong64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/linux-mips64el@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/linux-ppc64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/linux-riscv64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/linux-s390x@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/linux-x64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/netbsd-arm64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/netbsd-x64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/openbsd-arm64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/openbsd-x64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/openharmony-arm64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/sunos-x64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/win32-arm64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/win32-ia32@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@esbuild/win32-x64@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 （无独立许可文件） · 平台二进制包沿用主包 esbuild@0.28.2 的 MIT 许可
- `@fastify/accept-negotiator@2.1.4` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/accept-negotiator.git` · 作者 Aras Abbasi &lt;aras.abbasi@gmail.com&gt; · 版权 `Copyright (c) 2022-present The Fastify team <https://github.com/fastify/fastify#team>`
- `@fastify/ajv-compiler@4.0.9` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/ajv-compiler.git` · 作者 Manuel Spigolon &lt;behemoth89@gmail.com&gt; (https://github.com/Eomm) · 版权 `Copyright (c) 2022-present The Fastify team <https://github.com/fastify/fastify#team>`
- `@fastify/deepmerge@3.2.4` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/deepmerge.git` · 作者 Aras Abbasi &lt;aras.abbasi@gmail.com&gt; · 版权 `Copyright (c) 2022-present The Fastify team <https://github.com/fastify/fastify#team>`
- `@fastify/error@4.3.0` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/fastify-error.git` · 作者 Tomas Della Vedova · 版权 `Copyright (c) 2020-present The Fastify team <https://github.com/fastify/fastify#team>`
- `@fastify/fast-json-stringify-compiler@5.2.0` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/fast-json-stringify-compiler.git` · 作者 Manuel Spigolon &lt;manuel.spigolon@nearform.com&gt; (https://github.com/Eomm) · 版权 `Copyright (c) 2022-present The Fastify team <https://github.com/fastify/fastify#team>`
- `@fastify/forwarded@3.1.2` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/forwarded.git` · 作者 Douglas Christopher Wilson &lt;doug@somethingdoug.com&gt; · 版权 `Copyright (c) 2014-2017 Douglas Christopher Wilson`；`Copyright (c) 2021-present The Fastify team <https://github.com/fastify/fastify#team>`
- `@fastify/merge-json-schemas@0.2.2` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/merge-json-schemas.git` · 作者 Ivan Tymoshenko &lt;ivan@tymoshenko.me&gt; · 版权 `Copyright (c) 2024-present The Fastify team <https://github.com/fastify/fastify#team>`
- `@fastify/proxy-addr@5.1.3` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/proxy-addr.git` · 作者 Douglas Christopher Wilson &lt;doug@somethingdoug.com&gt; · 版权 `Copyright (c) 2014-2016 Douglas Christopher Wilson`；`Copyright (c) 2021-present The Fastify team <https://github.com/fastify/fastify#team>`
- `@fastify/send@4.2.1` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/send.git` · 作者 TJ Holowaychuk &lt;tj@vision-media.ca&gt; · 版权 `Copyright (c) 2012 TJ Holowaychuk`；`Copyright (c) 2014-2022 Douglas Christopher Wilson`；`Copyright (c) 2023-present The Fastify team <https://github.com/fastify/fastify#team>`
- `@fastify/static@8.3.0` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/fastify-static.git` · 作者 Tommaso Allevi - @allevo · 版权 `Copyright (c) 2017-present The Fastify team`
- `@isaacs/cliui@9.0.0` · 许可 `BlueOak-1.0.0` · 仓库 `git+ssh://git@github.com:isaacs/cliui` · 版权 （许可文件未列版权行）
- `@jridgewell/sourcemap-codec@1.6.0` · 许可 `MIT` · 仓库 `git+https://github.com/jridgewell/sourcemaps.git` · 作者 Justin Ridgewell &lt;justin@ridgewell.name&gt; · 版权 `Copyright 2024 Justin Ridgewell <justin@ridgewell.name>`
- `@lukeed/ms@2.0.2` · 许可 `MIT` · 仓库 `lukeed/ms` · 作者 Luke Edwards &lt;luke.edwards05@gmail.com&gt; (https://lukeed.com) · 版权 `Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com)`
- `@pinojs/redact@0.4.0` · 许可 `MIT` · 仓库 `git+https://github.com/pinojs/redact.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2025 pinojs contributors`
- `@rollup/rollup-android-arm-eabi@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-android-arm64@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-android-x64@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-darwin-arm64@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-darwin-x64@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-freebsd-arm64@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-freebsd-x64@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-arm-gnueabihf@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-arm-musleabihf@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-arm64-gnu@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-arm64-musl@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-loong64-gnu@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-loong64-musl@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-ppc64-gnu@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-ppc64-musl@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-riscv64-gnu@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-riscv64-musl@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-s390x-gnu@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-x64-gnu@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-linux-x64-musl@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-openbsd-x64@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-openharmony-arm64@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-win32-arm64-msvc@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-win32-ia32-msvc@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)` · 许可文件来源 unpkg
- `@rollup/rollup-win32-x64-gnu@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)`
- `@rollup/rollup-win32-x64-msvc@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Lukas Taegert-Atkinson · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)`
- `@standard-schema/spec@1.1.0` · 许可 `MIT` · 仓库 `https://github.com/standard-schema/standard-schema` · 作者 Colin McDonnell · 版权 `Copyright (c) 2024 Colin McDonnell`
- `@types/chai@5.2.3` · 许可 `MIT` · 仓库 `https://github.com/DefinitelyTyped/DefinitelyTyped.git` · 版权 `Copyright (c) Microsoft Corporation.`
- `@types/deep-eql@4.0.2` · 许可 `MIT` · 仓库 `https://github.com/DefinitelyTyped/DefinitelyTyped.git` · 版权 `Copyright (c) Microsoft Corporation.`
- `@types/estree@1.0.11` · 许可 `MIT` · 仓库 `https://github.com/DefinitelyTyped/DefinitelyTyped.git` · 版权 `Copyright (c) Microsoft Corporation.`
- `@types/mailparser@3.9.0` · 许可 `MIT` · 仓库 `https://github.com/DefinitelyTyped/DefinitelyTyped.git` · 版权 `Copyright (c) Microsoft Corporation.`
- `@types/node@24.19.5` · 许可 `MIT` · 仓库 `https://github.com/DefinitelyTyped/DefinitelyTyped.git` · 版权 `Copyright (c) Microsoft Corporation.`
- `@types/nodemailer@8.0.2` · 许可 `MIT` · 仓库 `https://github.com/DefinitelyTyped/DefinitelyTyped.git` · 版权 `Copyright (c) Microsoft Corporation.`
- `@types/pngjs@6.0.5` · 许可 `MIT` · 仓库 `https://github.com/DefinitelyTyped/DefinitelyTyped.git` · 版权 `Copyright (c) Microsoft Corporation.`
- `@vitest/expect@4.1.12` · 许可 `MIT` · 仓库 `git+https://github.com/vitest-dev/vitest.git` · 版权 `Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors`
- `@vitest/mocker@4.1.12` · 许可 `MIT` · 仓库 `git+https://github.com/vitest-dev/vitest.git` · 版权 `Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors`
- `@vitest/pretty-format@4.1.12` · 许可 `MIT` · 仓库 `git+https://github.com/vitest-dev/vitest.git` · 版权 `Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors`
- `@vitest/runner@4.1.12` · 许可 `MIT` · 仓库 `git+https://github.com/vitest-dev/vitest.git` · 版权 `Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors`
- `@vitest/snapshot@4.1.12` · 许可 `MIT` · 仓库 `git+https://github.com/vitest-dev/vitest.git` · 版权 `Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors`
- `@vitest/spy@4.1.12` · 许可 `MIT` · 仓库 `git+https://github.com/vitest-dev/vitest.git` · 版权 `Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors`
- `@vitest/utils@4.1.12` · 许可 `MIT` · 仓库 `git+https://github.com/vitest-dev/vitest.git` · 版权 `Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors`
- `@zone-eu/mailsplit@5.4.34` · 许可 `(MIT OR EUPL-1.1+)` · 仓库 `https://github.com/zone-eu/mailsplit.git` · 作者 Andris Reinman · 版权 `Copyright (c) 2011-2019, 2024 Andris Reinman and Zone Media OÜ`
- `abstract-logging@2.0.1` · 许可 `MIT` · 仓库 `git+https://github.com/jsumners/abstract-logging.git` · 作者 James Sumners &lt;james.sumners@gmail.com&gt; · 版权 （无包内版权行） · 许可文本来源 README 链接页（见附录）
- `ajv@8.21.0` · 许可 `MIT` · 仓库 `https://github.com/ajv-validator/ajv.git` · 作者 Evgeny Poberezkin · 版权 `Copyright (c) 2015-2021 Evgeny Poberezkin`
- `ajv-formats@3.0.1` · 许可 `MIT` · 仓库 `git+https://github.com/ajv-validator/ajv-formats.git` · 作者 Evgeny Poberezkin · 版权 `Copyright (c) 2020 Evgeny Poberezkin`
- `assertion-error@2.0.1` · 许可 `MIT` · 仓库 `git@github.com:chaijs/assertion-error.git` · 作者 Jake Luer &lt;jake@qualiancy.com&gt; (http://qualiancy.com) · 版权 `Copyright (c) 2013 Jake Luer jake@qualiancy.com (http://qualiancy.com)`
- `atomic-sleep@1.0.0` · 许可 `MIT` · 仓库 `git+https://github.com/davidmarkclements/atomic-sleep.git` · 作者 David Mark Clements (@davidmarkclem) · 版权 `Copyright (c) 2020 David Mark Clements`
- `avvio@9.3.1` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/avvio.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2016-2020 Matteo Collina`；`Copyright (c) 2020-present The Fastify team <https://github.com/fastify/fastify#team>`
- `balanced-match@4.0.4` · 许可 `MIT` · 仓库 `git://github.com/juliangruber/balanced-match.git` · 版权 `Original code Copyright Julian Gruber <julian@juliangruber.com>`；`Port to TypeScript Copyright Isaac Z. Schlueter <i@izs.me>`
- `brace-expansion@5.1.6` · 许可 `MIT` · 仓库 `git+https://github.com/juliangruber/brace-expansion.git` · 版权 `Copyright Julian Gruber <julian@juliangruber.com>`；`TypeScript port Copyright Isaac Z. Schlueter <i@izs.me>`
- `chai@6.3.0` · 许可 `MIT` · 仓库 `https://github.com/chaijs/chai` · 作者 Jake Luer &lt;jake@alogicalparadox.com&gt; · 版权 `Copyright (c) 2017 Chai.js Assertion Library`
- `content-disposition@0.5.4` · 许可 `MIT` · 仓库 `jshttp/content-disposition` · 作者 Douglas Christopher Wilson &lt;doug@somethingdoug.com&gt; · 版权 `Copyright (c) 2014-2017 Douglas Christopher Wilson`
- `convert-source-map@2.0.0` · 许可 `MIT` · 仓库 `git://github.com/thlorenz/convert-source-map.git` · 作者 Thorsten Lorenz &lt;thlorenz@gmx.de&gt; (http://thlorenz.com) · 版权 `Copyright 2013 Thorsten Lorenz.`
- `cookie@2.0.2` · 许可 `MIT` · 仓库 `jshttp/cookie` · 作者 Roman Shtylman &lt;shtylman@gmail.com&gt; · 版权 `Copyright (c) 2012-2014 Roman Shtylman <shtylman@gmail.com>`；`Copyright (c) 2015 Douglas Christopher Wilson <doug@somethingdoug.com>`
- `cross-spawn@7.1.2` · 许可 `MIT` · 仓库 `git@github.com:moxystudio/node-cross-spawn.git` · 作者 André Cruz &lt;andre@moxy.studio&gt; · 版权 `Copyright (c) 2018 Made With MOXY Lda <hello@moxy.studio>`
- `depd@2.0.0` · 许可 `MIT` · 仓库 `dougwilson/nodejs-depd` · 作者 Douglas Christopher Wilson &lt;doug@somethingdoug.com&gt; · 版权 `Copyright (c) 2014-2018 Douglas Christopher Wilson`
- `dequal@2.0.3` · 许可 `MIT` · 仓库 `lukeed/dequal` · 作者 Luke Edwards &lt;luke.edwards05@gmail.com&gt; (https://lukeed.com) · 版权 `Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com)`
- `encoding-japanese@2.5.0` · 许可 `MIT` · 仓库 `https://github.com/polygonplanet/encoding.js.git` · 作者 polygonplanet · 版权 `Copyright (c) 2012-present polygonplanet`
- `es-module-lexer@2.3.2` · 许可 `MIT` · 仓库 `git+https://github.com/guybedford/es-module-lexer.git` · 作者 Guy Bedford · 版权 `Copyright (C) 2018-2022 Guy Bedford`
- `esbuild@0.28.2` · 许可 `MIT` · 仓库 `git+https://github.com/evanw/esbuild.git` · 版权 `Copyright (c) 2020 Evan Wallace`
- `escape-html@1.0.3` · 许可 `MIT` · 仓库 `component/escape-html` · 版权 `Copyright (c) 2012-2013 TJ Holowaychuk`；`Copyright (c) 2015 Andreas Lubbe`；`Copyright (c) 2015 Tiancheng "Timothy" Gu`
- `estree-walker@3.0.3` · 许可 `MIT` · 仓库 `https://github.com/Rich-Harris/estree-walker` · 作者 Rich Harris · 版权 `Copyright (c) 2015-20 [these people](https://github.com/Rich-Harris/estree-walker/graphs/contributors)`
- `eventemitter3@5.0.4` · 许可 `MIT` · 仓库 `git://github.com/primus/eventemitter3.git` · 作者 Arnout Kazemier · 版权 `Copyright (c) 2014 Arnout Kazemier`
- `expect-type@1.4.0` · 许可 `Apache-2.0` · 仓库 `https://github.com/mmkal/expect-type.git` · 版权 `Copyright 2024 Misha Kaletsky`
- `fast-decode-uri-component@1.0.1` · 许可 `MIT` · 仓库 `git+https://github.com/delvedor/fast-decode-uri-component.git` · 作者 Tomas Della Vedova - @delvedor (http://delved.org) · 版权 `Copyright (c) 2018 Tomas Della Vedova`；`Copyright (c) 2017 Justin Ridgewell`；`Copyright (c) 2008-2009 Bjoern Hoehrmann <bjoern@hoehrmann.de>`
- `fast-deep-equal@3.1.5` · 许可 `MIT` · 仓库 `git+https://github.com/epoberezkin/fast-deep-equal.git` · 作者 Evgeny Poberezkin · 版权 `Copyright (c) 2017 Evgeny Poberezkin`
- `fast-json-stringify@7.4.3` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/fast-json-stringify.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2016-present Matteo Collina`；`Copyright (c) 2016-present The Fastify team <https://github.com/fastify/fastify#team>`
- `fast-querystring@1.1.2` · 许可 `MIT` · 仓库 `git+https://github.com/anonrig/fast-querystring.git` · 作者 Yagiz Nizipli &lt;yagiz@nizipli.com&gt; · 版权 `Copyright (c) 2022 Yagiz Nizipli`
- `fast-uri@3.1.9` · 许可 `BSD-3-Clause` · 仓库 `git+https://github.com/fastify/fast-uri.git` · 作者 Vincent Le Goff &lt;vince.legoff@gmail.com&gt; (https://github.com/zekth) · 版权 `Copyright (c) 2011-2021, Gary Court until https://github.com/garycourt/uri-js/commit/a1acf730b4bba3f1097c9f52e7d9d3aba8cdcaae`；`Copyright (c) 2021-present The Fastify team <https://github.com/fastify/fastify#team>`
- `fast-uri@4.2.4` · 许可 `BSD-3-Clause` · 仓库 `git+https://github.com/fastify/fast-uri.git` · 作者 Vincent Le Goff &lt;vince.legoff@gmail.com&gt; (https://github.com/zekth) · 版权 `Copyright (c) 2011-2021, Gary Court until https://github.com/garycourt/uri-js/commit/a1acf730b4bba3f1097c9f52e7d9d3aba8cdcaae`；`Copyright (c) 2021-present The Fastify team <https://github.com/fastify/fastify#team>`
- `fastify@5.12.10` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/fastify.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2016-present The Fastify team <https://github.com/fastify/fastify#team>`
- `fastify-plugin@5.1.0` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/fastify-plugin.git` · 作者 Tomas Della Vedova - @delvedor (http://delved.org) · 版权 `Copyright (c) 2017-present The Fastify team`
- `fastq@1.20.5` · 许可 `ISC` · 仓库 `git+https://github.com/mcollina/fastq.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2015-2020, Matteo Collina <matteo.collina@gmail.com>`
- `fdir@6.5.0` · 许可 `MIT` · 仓库 `git+https://github.com/thecodrr/fdir.git` · 作者 thecodrr &lt;thecodrr@protonmail.com&gt; · 版权 `Copyright 2023 Abdullah Atta`
- `find-my-way@9.11.0` · 许可 `MIT` · 仓库 `git+https://github.com/delvedor/find-my-way.git` · 作者 Tomas Della Vedova - @delvedor (http://delved.org) · 版权 `Copyright (c) 2017-2019 Tomas Della Vedova`
- `foreground-child@3.3.1` · 许可 `ISC` · 仓库 `git+https://github.com/tapjs/foreground-child.git` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; (http://blog.izs.me/) · 版权 `Copyright (c) 2015-2023 Isaac Z. Schlueter and Contributors`
- `fsevents@2.3.3` · 许可 `MIT` · 仓库 `git+https://github.com/fsevents/fsevents.git` · 版权 `Copyright (C) 2010-2020 by Philipp Dunkel, Ben Noordhuis, Elan Shankar, Paul Miller` · 许可文件来源 unpkg
- `glob@11.1.0` · 许可 `BlueOak-1.0.0` · 仓库 `git@github.com:isaacs/node-glob.git` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; (https://blog.izs.me/) · 版权 （许可文件未列版权行）
- `he@1.2.0` · 许可 `MIT` · 仓库 `https://github.com/mathiasbynens/he.git` · 作者 Mathias Bynens (https://mathiasbynens.be/) · 版权 `Copyright Mathias Bynens <https://mathiasbynens.be/>`
- `http-errors@2.0.1` · 许可 `MIT` · 仓库 `jshttp/http-errors` · 作者 Jonathan Ong &lt;me@jongleberry.com&gt; (http://jongleberry.com) · 版权 `Copyright (c) 2014 Jonathan Ong me@jongleberry.com`；`Copyright (c) 2016 Douglas Christopher Wilson doug@somethingdoug.com`
- `iconv-lite@0.6.3` · 许可 `MIT` · 仓库 `git://github.com/ashtuchkin/iconv-lite.git` · 作者 Alexander Shtuchkin &lt;ashtuchkin@gmail.com&gt; · 版权 `Copyright (c) 2011 Alexander Shtuchkin`
- `iconv-lite@0.7.4` · 许可 `MIT` · 仓库 `https://github.com/pillarjs/iconv-lite.git` · 作者 Alexander Shtuchkin &lt;ashtuchkin@gmail.com&gt; · 版权 `Copyright (c) 2011 Alexander Shtuchkin`
- `imapflow@2.15.3` · 许可 `MIT` · 仓库 `git+https://github.com/postalsys/imapflow.git` · 作者 Postal Systems OÜ · 版权 `Copyright (c) 2020-2024 Postal Systems OÜ`
- `inherits@2.0.4` · 许可 `ISC` · 仓库 `git://github.com/isaacs/inherits` · 版权 `Copyright (c) Isaac Z. Schlueter`
- `ip-address@10.7.8` · 许可 `MIT` · 仓库 `https://github.com/beaugunderson/ip-address.git` · 作者 Beau Gunderson &lt;beau@beaugunderson.com&gt; (https://beaugunderson.com/) · 版权 `Copyright (C) 2011 by Beau Gunderson`
- `ipaddr.js@2.5.0` · 许可 `MIT` · 仓库 `git+https://github.com/whitequark/ipaddr.js.git` · 作者 whitequark &lt;whitequark@whitequark.org&gt; · 版权 `Copyright (C) 2011-2017 whitequark <whitequark@whitequark.org>`
- `isexe@2.0.0` · 许可 `ISC` · 仓库 `git+https://github.com/isaacs/isexe.git` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; (http://blog.izs.me/) · 版权 `Copyright (c) Isaac Z. Schlueter and Contributors`
- `jackspeak@4.2.3` · 许可 `BlueOak-1.0.0` · 仓库 `git+https://github.com/isaacs/jackspeak.git` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; · 版权 （许可文件未列版权行）
- `json-schema-ref-resolver@3.0.1` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/json-schema-ref-resolver.git` · 作者 Ivan Tymoshenko &lt;ivan@tymoshenko.me&gt; · 版权 `Copyright (c) 2023-present The Fastify team <https://github.com/fastify/fastify#team>`
- `json-schema-traverse@1.1.0` · 许可 `MIT` · 仓库 `git+https://github.com/epoberezkin/json-schema-traverse.git` · 作者 Evgeny Poberezkin · 版权 `Copyright (c) 2017 Evgeny Poberezkin`
- `libbase64@1.4.1` · 许可 `MIT` · 仓库 `git+https://github.com/nodemailer/libbase64.git` · 作者 Andris Reinman · 版权 `Copyright (c) 2014-2017 Andris Reinman`
- `libmime@5.6.6` · 许可 `MIT` · 仓库 `git+https://github.com/nodemailer/libmime.git` · 作者 Andris Reinman &lt;andris@kreata.ee&gt; · 版权 `Copyright (c) 2014-2016 Andris Reinman`
- `libqp@3.0.2` · 许可 `MIT` · 仓库 `git://github.com/nodemailer/libqp.git` · 作者 Andris Reinman · 版权 `Copyright (c) 2014-2022 Andris Reinman`
- `light-my-request@6.8.4` · 许可 `BSD-3-Clause` · 仓库 `git+https://github.com/fastify/light-my-request.git` · 作者 Tomas Della Vedova - @delvedor (https://delvedor.dev) · 版权 `Copyright (c) 2012-2014, Walmart`；`Copyright (c) 2012-2017, Project contributors`；`Copyright (c) 2017-present The Fastify team <https://github.com/fastify/fastify#team>`
- `linkify-it@6.1.3` · 许可 `MIT` · 仓库 `git+https://github.com/markdown-it/linkify-it.git` · 版权 `Copyright (c) 2015 Vitaly Puzrin.`
- `lru-cache@11.6.8` · 许可 `BlueOak-1.0.0` · 仓库 `git+ssh://git@github.com/isaacs/node-lru-cache.git` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; · 版权 （许可文件未列版权行）
- `magic-string@0.30.21` · 许可 `MIT` · 仓库 `git+https://github.com/Rich-Harris/magic-string.git` · 作者 Rich Harris · 版权 `Copyright 2018 Rich Harris`
- `mailparser@3.15.17` · 许可 `MIT` · 仓库 `https://github.com/nodemailer/mailparser.git` · 作者 Andris Reinman · 版权 `Copyright (c) 2020 - 2025 Andris Reinman`
- `mime@3.0.0` · 许可 `MIT` · 仓库 `https://github.com/broofa/mime` · 作者 Robert Kieffer &lt;robert@broofa.com&gt; (http://github.com/broofa) · 版权 `Copyright (c) 2010 Benjamin Thomas, Robert Kieffer`
- `minimatch@10.2.6` · 许可 `BlueOak-1.0.0` · 仓库 `git@github.com:isaacs/minimatch` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; (http://blog.izs.me) · 版权 （许可文件未列版权行）
- `minipass@7.1.3` · 许可 `BlueOak-1.0.0` · 仓库 `https://github.com/isaacs/minipass` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; (http://blog.izs.me/) · 版权 （许可文件未列版权行）
- `nanoid@3.3.20` · 许可 `MIT` · 仓库 `ai/nanoid` · 作者 Andrey Sitnik &lt;andrey@sitnik.ru&gt; · 版权 `Copyright 2017 Andrey Sitnik <andrey@sitnik.ru>`
- `nodemailer@11.4.1` · 许可 `MIT-0` · 仓库 `https://github.com/nodemailer/nodemailer.git` · 作者 Andris Reinman · 版权 `Copyright (c) 2011-2023 Andris Reinman`
- `obug@2.2.1` · 许可 `MIT` · 仓库 `git+https://github.com/sxzz/obug.git` · 作者 Kevin Deng &lt;sxzz@sxzz.moe&gt; · 版权 `Copyright © 2025-PRESENT Kevin Deng (https://github.com/sxzz)`；`Copyright (c) 2014-2017 TJ Holowaychuk <tj@vision-media.ca>`；`Copyright (c) 2018-2021 Josh Junon`
- `on-exit-leak-free@2.1.2` · 许可 `MIT` · 仓库 `git+https://github.com/mcollina/on-exit-or-gc.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2021 Matteo Collina`
- `package-json-from-dist@1.0.1` · 许可 `BlueOak-1.0.0` · 仓库 `git+https://github.com/isaacs/package-json-from-dist.git` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; (https://izs.me) · 版权 （许可文件未列版权行）
- `path-key@3.1.1` · 许可 `MIT` · 仓库 `sindresorhus/path-key` · 作者 Sindre Sorhus &lt;sindresorhus@gmail.com&gt; (sindresorhus.com) · 版权 `Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)`
- `path-scurry@2.0.2` · 许可 `BlueOak-1.0.0` · 仓库 `git+https://github.com/isaacs/path-scurry` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; (https://blog.izs.me) · 版权 （许可文件未列版权行）
- `pathe@2.0.3` · 许可 `MIT` · 仓库 `unjs/pathe` · 版权 `Copyright (c) Pooya Parsa <pooya@pi0.io> - Daniel Roe <daniel@roe.dev>`
- `phaser@3.90.0` · 许可 `MIT` · 仓库 `https://phaserjs@github.com/phaserjs/phaser.git` · 作者 Richard Davey &lt;rich@phaser.io&gt; (https://www.phaser.io) · 版权 `Copyright (c) 2024 Richard Davey, Phaser Studio Inc.`
- `picocolors@1.1.1` · 许可 `ISC` · 仓库 `alexeyraspopov/picocolors` · 作者 Alexey Raspopov · 版权 `Copyright (c) 2021-2024 Oleksii Raspopov, Kostiantyn Denysov, Anton Verinov`
- `picomatch@4.0.7` · 许可 `MIT` · 仓库 `micromatch/picomatch` · 作者 Jon Schlinkert (https://github.com/jonschlinkert) · 版权 `Copyright (c) 2017-present, Jon Schlinkert.`
- `pino@10.3.1` · 许可 `MIT` · 仓库 `git+https://github.com/pinojs/pino.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2016-2025 Matteo Collina, David Mark Clements and the Pino contributors listed at <https://github.com/pinojs/pino#the-team> and in the README file.`
- `pino@10.4.0` · 许可 `MIT` · 仓库 `git+https://github.com/pinojs/pino.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2016-present Matteo Collina, David Mark Clements and the Pino contributors listed at <https://github.com/pinojs/pino#the-team> and in the README file.`
- `pino-abstract-transport@3.0.0` · 许可 `MIT` · 仓库 `git+https://github.com/pinojs/pino-abstract-transport.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2021 pino`
- `pino-std-serializers@7.1.0` · 许可 `MIT` · 仓库 `git+ssh://git@github.com/pinojs/pino-std-serializers.git` · 作者 James Sumners &lt;james.sumners@gmail.com&gt; · 版权 `Copyright Mateo Collina, David Mark Clements, James Sumners`
- `pngjs@7.0.0` · 许可 `MIT` · 仓库 `git://github.com/pngjs/pngjs.git` · 版权 `pngjs original work Copyright (c) 2015 Luke Page & Original Contributors`；`pngjs derived work Copyright (c) 2012 Kuba Niegowski`
- `postcss@8.5.35` · 许可 `MIT` · 仓库 `postcss/postcss` · 作者 Andrey Sitnik &lt;andrey@sitnik.es&gt; · 版权 `Copyright 2013 Andrey Sitnik <andrey@sitnik.es>`
- `prettier@3.10.3` · 许可 `MIT` · 仓库 `prettier/prettier` · 作者 James Long · 版权 `Copyright © James Long and contributors`
- `process-warning@5.1.1` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/process-warning.git` · 作者 Tomas Della Vedova · 版权 `Copyright (c) 2020-present The Fastify team <https://github.com/fastify/fastify#team>`
- `punycode.js@2.3.1` · 许可 `MIT` · 仓库 `https://github.com/mathiasbynens/punycode.js.git` · 作者 Mathias Bynens (https://mathiasbynens.be/) · 版权 `Copyright Mathias Bynens <https://mathiasbynens.be/>`
- `quick-format-unescaped@4.0.4` · 许可 `MIT` · 仓库 `git+https://github.com/davidmarkclements/quick-format.git` · 作者 David Mark Clements · 版权 `Copyright (c) 2016-2019 David Mark Clements`
- `real-require@0.2.0` · 许可 `MIT` · 仓库 `git+https://github.com/pinojs/real-require.git` · 作者 Paolo Insogna &lt;shogun@cowtech.it&gt; · 版权 `Copyright (c) 2021 Paolo Insogna and the real-require contributors`
- `real-require@1.0.0` · 许可 `MIT` · 仓库 `git+https://github.com/pinojs/real-require.git` · 作者 Paolo Insogna &lt;shogun@cowtech.it&gt; · 版权 `Copyright (c) 2021 Paolo Insogna and the real-require contributors`
- `require-from-string@2.0.2` · 许可 `MIT` · 仓库 `floatdrop/require-from-string` · 作者 Vsevolod Strukchinsky &lt;floatdrop@gmail.com&gt; (github.com/floatdrop) · 版权 `Copyright (c) Vsevolod Strukchinsky <floatdrop@gmail.com> (github.com/floatdrop)`
- `ret@0.5.1` · 许可 `MIT` · 仓库 `git://github.com/fent/ret.js.git` · 作者 fent &lt;fentbox@gmail.com&gt; (https://github.com/fent) · 版权 `Copyright (C) 2011 by fent`
- `reusify@1.1.0` · 许可 `MIT` · 仓库 `git+https://github.com/mcollina/reusify.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2015-2024 Matteo Collina`
- `rfdc@1.4.1` · 许可 `MIT` · 仓库 `git+https://github.com/davidmarkclements/rfdc.git` · 作者 David Mark Clements &lt;david.clements@nearform.com&gt; · 版权 `Copyright 2019 "David Mark Clements <david.mark.clements@gmail.com>"`
- `rollup@4.71.1` · 许可 `MIT` · 仓库 `git+https://github.com/rollup/rollup.git` · 作者 Rich Harris · 版权 `Copyright (c) 2017 [these people](https://github.com/rollup/rollup/graphs/contributors)`
- `safe-buffer@5.2.1` · 许可 `MIT` · 仓库 `git://github.com/feross/safe-buffer.git` · 作者 Feross Aboukhadijeh &lt;feross@feross.org&gt; (https://feross.org) · 版权 `Copyright (c) Feross Aboukhadijeh`
- `safe-regex2@5.1.2` · 许可 `MIT` · 仓库 `git+https://github.com/fastify/safe-regex2.git` · 作者 James Halliday &lt;mail@substack.net&gt; (https://substack.net) · 版权 `Copyright (c) 2019-present The Fastify team <https://github.com/fastify/fastify#team>`
- `safe-stable-stringify@2.5.0` · 许可 `MIT` · 仓库 `git+https://github.com/BridgeAR/safe-stable-stringify.git` · 作者 Ruben Bridgewater · 版权 `Copyright (c) Ruben Bridgewater`
- `safer-buffer@2.1.2` · 许可 `MIT` · 仓库 `git+https://github.com/ChALkeR/safer-buffer.git` · 作者 Nikita Skovoroda &lt;chalkerx@gmail.com&gt; (https://github.com/ChALkeR) · 版权 `Copyright (c) 2018 Nikita Skovoroda <chalkerx@gmail.com>`
- `secure-json-parse@4.1.1` · 许可 `BSD-3-Clause` · 仓库 `git+https://github.com/fastify/secure-json-parse.git` · 作者 Eran Hammer &lt;eran@sideway.com&gt; · 版权 `Copyright (c) 2019, Sideway Inc, and project contributors`；`Copyright (c) 2019-present The Fastify team <https://github.com/fastify/fastify#team>`
- `semver@7.8.6` · 许可 `ISC` · 仓库 `git+https://github.com/npm/node-semver.git` · 作者 GitHub Inc. · 版权 `Copyright (c) Isaac Z. Schlueter and Contributors`
- `set-cookie-parser@4.1.1` · 许可 `MIT` · 仓库 `nfriedly/set-cookie-parser` · 作者 Nathan Friedly (http://nfriedly.com/) · 版权 `Copyright (c) 2015 Nathan Friedly <nathan@nfriedly.com> (http://nfriedly.com/)`
- `setprototypeof@1.2.0` · 许可 `ISC` · 仓库 `https://github.com/wesleytodd/setprototypeof.git` · 作者 Wes Todd · 版权 `Copyright (c) 2015, Wes Todd`
- `shebang-command@2.0.0` · 许可 `MIT` · 仓库 `kevva/shebang-command` · 作者 Kevin Mårtensson &lt;kevinmartensson@gmail.com&gt; (github.com/kevva) · 版权 `Copyright (c) Kevin Mårtensson <kevinmartensson@gmail.com> (github.com/kevva)`
- `shebang-regex@3.0.0` · 许可 `MIT` · 仓库 `sindresorhus/shebang-regex` · 作者 Sindre Sorhus &lt;sindresorhus@gmail.com&gt; (sindresorhus.com) · 版权 `Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)`
- `siginfo@2.0.0` · 许可 `ISC` · 仓库 `git+https://github.com/emilbayes/siginfo.git` · 作者 Emil Bay &lt;github@tixz.dk&gt; · 版权 `Copyright (c) 2017, Emil Bay <github@tixz.dk>`
- `signal-exit@4.1.0` · 许可 `ISC` · 仓库 `https://github.com/tapjs/signal-exit.git` · 作者 Ben Coe &lt;ben@npmjs.com&gt; · 版权 `Copyright (c) 2015-2023 Benjamin Coe, Isaac Z. Schlueter, and Contributors`
- `smart-buffer@4.2.0` · 许可 `MIT` · 仓库 `https://github.com/JoshGlazebrook/smart-buffer.git` · 作者 Josh Glazebrook · 版权 `Copyright (c) 2013-2017 Josh Glazebrook`
- `socks@2.8.11` · 许可 `MIT` · 仓库 `git+https://github.com/JoshGlazebrook/socks.git` · 作者 Josh Glazebrook · 版权 `Copyright (c) 2013 Josh Glazebrook`
- `sonic-boom@4.2.1` · 许可 `MIT` · 仓库 `git+https://github.com/pinojs/sonic-boom.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2017 Matteo Collina`
- `source-map-js@1.3.0` · 许可 `BSD-3-Clause` · 仓库 `7rulnik/source-map-js` · 作者 Valentin 7rulnik Semirulnik &lt;v7rulnik@gmail.com&gt; · 版权 `Copyright (c) 2009-2011, Mozilla Foundation and contributors`
- `split2@4.2.0` · 许可 `ISC` · 仓库 `https://github.com/mcollina/split2.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2014-2018, Matteo Collina <hello@matteocollina.com>`
- `stackback@0.0.2` · 许可 `MIT` · 仓库 `git://github.com/shtylman/node-stackback.git` · 作者 Roman Shtylman &lt;shtylman@gmail.com&gt; · 版权 （无许可文件；见待人工核对）
- `statuses@2.0.2` · 许可 `MIT` · 仓库 `jshttp/statuses` · 版权 `Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>`；`Copyright (c) 2016 Douglas Christopher Wilson <doug@somethingdoug.com>`
- `std-env@4.3.0` · 许可 `MIT` · 仓库 `unjs/std-env` · 版权 `Copyright (c) Pooya Parsa <pooya@pi0.io>`
- `thread-stream@4.2.1` · 许可 `MIT` · 仓库 `git+https://github.com/mcollina/thread-stream.git` · 作者 Matteo Collina &lt;hello@matteocollina.com&gt; · 版权 `Copyright (c) 2021 Matteo Collina`
- `tinybench@2.9.0` · 许可 `MIT` · 仓库 `tinylibs/tinybench` · 版权 `Copyright (c) 2022 Tinylibs`
- `tinyexec@1.6.0` · 许可 `MIT` · 仓库 `git+https://github.com/tinylibs/tinyexec.git` · 作者 James Garbutt (https://github.com/43081j) · 版权 `Copyright (c) 2024 Tinylibs`
- `tinyglobby@0.2.17` · 许可 `MIT` · 仓库 `git+https://github.com/SuperchupuDev/tinyglobby.git` · 作者 Superchupu · 版权 `Copyright (c) 2024 Madeline Gurriarán`
- `tinyrainbow@3.2.1` · 许可 `MIT` · 仓库 `git+https://github.com/tinylibs/tinyrainbow.git` · 版权 `Copyright (c) 2022 Tinylibs`
- `tlds@1.261.0` · 许可 `MIT` · 仓库 `https://github.com/stephenmathieson/node-tlds.git` · 作者 Stephen Mathieson · 版权 `Copyright (c) 2013 Stephen Mathieson and 2020 Richie Bendall`
- `toad-cache@3.7.4` · 许可 `MIT` · 仓库 `git+https://github.com/kibertoad/toad-cache.git` · 作者 Igor Savin &lt;kibertoad@gmail.com&gt; · 版权 `Copyright (c) 2023 Igor Savin`
- `toidentifier@1.0.1` · 许可 `MIT` · 仓库 `component/toidentifier` · 作者 Douglas Christopher Wilson &lt;doug@somethingdoug.com&gt; · 版权 `Copyright (c) 2016 Douglas Christopher Wilson <doug@somethingdoug.com>`
- `tsx@4.23.18` · 许可 `MIT` · 仓库 `privatenumber/tsx` · 作者 Hiroki Osame &lt;hiroki.osame@gmail.com&gt; · 版权 `Copyright (c) Hiroki Osame <hiroki.osame@gmail.com>`
- `typescript@5.9.3` · 许可 `Apache-2.0` · 仓库 `https://github.com/microsoft/TypeScript.git` · 作者 Microsoft Corp. · 版权 （许可文件未列版权行）
- `uc.micro@3.0.0` · 许可 `MIT` · 仓库 `markdown-it/uc.micro` · 版权 `Copyright Mathias Bynens <https://mathiasbynens.be/>`
- `undici-types@7.24.6` · 许可 `MIT` · 仓库 `git+https://github.com/nodejs/undici.git` · 版权 `Copyright (c) Matteo Collina and Undici contributors`
- `vite@7.3.8` · 许可 `MIT` · 仓库 `git+https://github.com/vitejs/vite.git` · 作者 Evan You · 版权 `Copyright (c) 2019-present, VoidZero Inc. and Vite contributors`
- `vitest@4.1.12` · 许可 `MIT` · 仓库 `git+https://github.com/vitest-dev/vitest.git` · 作者 Anthony Fu &lt;anthonyfu117@hotmail.com&gt; · 版权 `Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors`
- `which@2.0.2` · 许可 `ISC` · 仓库 `git://github.com/isaacs/node-which.git` · 作者 Isaac Z. Schlueter &lt;i@izs.me&gt; (http://blog.izs.me) · 版权 `Copyright (c) Isaac Z. Schlueter and Contributors`
- `why-is-node-running@2.3.0` · 许可 `MIT` · 仓库 `https://github.com/mafintosh/why-is-node-running.git` · 作者 Mathias Buus (@mafintosh) · 版权 `Copyright (c) 2016 Mathias Buus`
- `zod@4.6.7` · 许可 `MIT` · 仓库 `git+https://github.com/colinhacks/zod.git` · 作者 Colin McDonnell &lt;zod@colinhacks.com&gt; · 版权 `Copyright (c) 2025 Colin McDonnell`

## 待人工核对

### 仍缺许可原文的包（1 条）

- `stackback@0.0.2` · 声明许可 `MIT` · 仓库 `git://github.com/shtylman/node-stackback.git` · 作者 Roman Shtylman &lt;shtylman@gmail.com&gt;

核对记录：`stackback@0.0.2` 的 npm 发布包文件清单、GitHub 仓库 `master` 与 `v0.0.1`/`v0.0.2` tag 均无 LICENSE/COPYING/NOTICE 文件；仓库历史中没有 LICENSE/LICENSE.md/COPYING 提交；README 也没有许可节；`package.json` 仅声明 MIT。因此仍留待人工核对，未编造正文。

已从本列表移出：25 个未安装的 `@esbuild/*` 平台包与已安装的 `@esbuild/win32-x64`（共 26 个；`license` 均为 `MIT`、`repository` 均为 `git+https://github.com/evanw/esbuild.git`，与主包 `esbuild@0.28.2` 一致，这些平台二进制包沿用主包 MIT 许可，不单独附原文）；`abstract-logging@2.0.1`（npm 包与上游仓库均无 LICENSE 文件，README 的 License 节链接作者 MIT 许可页，已按该页补入文本，见附录）。

### 声明与 LICENSE 正文不一致（2 条，需人工确认）

- `imapflow@2.15.3`：声明 `MIT`；许可文件识别为 `MIT-0-text`。声明 MIT，但 LICENSE 正文缺少 MIT 的版权声明保留条款（正文与 MIT-0 一致）。
- `mailparser@3.15.17`：声明 `MIT`；许可文件识别为 `MIT-0-text`。声明 MIT，但 LICENSE 正文缺少 MIT 的版权声明保留条款（正文与 MIT-0 一致）。

其中 `imapflow@2.15.3` 与 `mailparser@3.15.17` 的 LICENSE 正文与 `nodemailer@11.4.1`（声明 MIT-0）的正文逐字相同（版权行不同），缺少 MIT 标准的 “The above copyright notice … shall be included …” 条件。本通知按包声明的表达式计入许可分布，但没有替权利人决定应按 MIT 还是 MIT-0 履行；建议向上游确认。

### 其他需知悉（不构成换许可）

- `@zone-eu/mailsplit@5.4.34`：双许可：包内附 LICENSE.MIT 与 LICENSE.EUPL-1.2（爱沙尼亚语文本）；元数据写 EUPL-1.1+，所附文本为 v1.2（属于 1.1 或更高版本）。
- `nodemailer@11.4.1`：声明 MIT-0；正文为不带版权声明保留条款的 MIT 文本（保留了 “subject to the following conditions:” 字样但未列出条件）。
- `fast-uri@3.1.9`、`fast-uri@4.2.4`、`light-my-request@6.8.4`：BSD-3-Clause 的第三条款措辞为 “The names of any contributors may not be used …”，结构仍为三条款 BSD；`light-my-request` 的贡献者列表不同，全文见「随包附加声明」一节。
- `secure-json-parse@4.1.1`：BSD-3-Clause 正文前附贡献者链接，正文为标准三条款；全文见「随包附加声明」一节。
- 带额外声明的包（全文见「随包附加声明」一节）：`rollup` 及 26 个 `@rollup/rollup-*` 平台包、`vite`、`vitest`、`@isaacs/cliui`、`glob`、`package-json-from-dist`、`pathe`、`encoding-japanese`、`light-my-request`、`secure-json-parse`。
- `@esbuild/*` 平台包（26 个，0.28.2）：主包 `esbuild@0.28.2` 的 `LICENSE.md` 为标准 MIT；平台包发布文件只含二进制、`package.json` 与 `README.md`，未附独立许可文件，这些平台二进制包沿用主包 MIT 许可，不单独附平台包原文。
- `abstract-logging@2.0.1`：许可文本取自其 README 的 License 节链接的作者 MIT 许可页（`https://jsumners.mit-license.org/`，2026-12-31 抓取）；该页版权年份按访问年份动态生成（抓取时显示 2026），不是包内版权行；包内与 Git 仓库均无 LICENSE 文件。
- 元数据核对：206 条记录的 `license` 字段与锁文件一致（0 条不一致）；未发现 `name` 或 `version` 与锁文件不一致的条目。

## 覆盖检查

- 锁文件记录：206 条；逐包条目：206 条；两者按锁文件路径一一对应，无遗漏、无重复。
- 许可表达式计数合计：206 条，等于记录总数。
- 许可文本：178 条有包内或发布包内许可文件（已安装 153 条，unpkg 25 条）；26 条沿用主包 `esbuild@0.28.2` 的 MIT 许可；1 条（`abstract-logging@2.0.1`）使用 README 链接页文本；1 条（`stackback@0.0.2`）仍缺许可原文。四项合计 206 条。
- 本文件由临时脚本生成；脚本位于交付包之外，未随包分发。

