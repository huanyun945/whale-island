import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { MessageStructureObject } from "imapflow";
import { createTransport } from "../src/server/mail/transport";

// Replace every network boundary. MIME and mailbox parsing use the real libraries.
const wire = vi.hoisted(() => ({
  imap: vi.fn(),
  connect: vi.fn(),
  open: vi.fn(),
  all: vi.fn(),
  one: vi.fn(),
  close: vi.fn(),
  smtp: vi.fn(),
  send: vi.fn(),
  quit: vi.fn(),
  token: vi.fn(),
}));
vi.mock("imapflow", () => ({
  ImapFlow: class {
    constructor(config: unknown) {
      wire.imap(config);
    }
    on() {}
    connect = wire.connect;
    mailboxOpen = wire.open;
    fetchAll = wire.all;
    fetchOne = wire.one;
    close = wire.close;
  },
}));
vi.mock("nodemailer", () => ({
  createTransport: (config: unknown) => {
    wire.smtp(config);
    return { sendMail: wire.send, close: wire.quit };
  },
}));
// 仅用于内存模拟传输，每次测试重新生成，绝不连接真实账号。
const tag = crypto.randomUUID().replaceAll("-", "");
const imapUser = tag + "@163.com",
  googleUser = tag + "@gmail.com";
const testCode = crypto.randomUUID(),
  testPassword = crypto.randomUUID();
const clientId = crypto.randomUUID(),
  clientSecret = crypto.randomUUID(),
  refreshToken = crypto.randomUUID();
const access1 = crypto.randomUUID(),
  access2 = crypto.randomUUID();
const netease = {
  WHALE_MAIL_163_ADDRESS: imapUser,
  WHALE_MAIL_163_AUTH_CODE: testCode,
};
const gmail = {
  WHALE_MAIL_GMAIL_ADDRESS: googleUser.toUpperCase(),
  WHALE_MAIL_GMAIL_APP_PASSWORD:
    testPassword.slice(0, 4) + " " + testPassword.slice(4),
};
const google = {
  WHALE_MAIL_GMAIL_ADDRESS: googleUser,
  WHALE_MAIL_GMAIL_CLIENT_ID: clientId,
  WHALE_MAIL_GMAIL_CLIENT_SECRET: clientSecret,
  WHALE_MAIL_GMAIL_REFRESH_TOKEN: refreshToken,
};
const mail = {
  id: "test-1",
  to: "friend@example.org",
  subject: "寄给朋友",
  text: "一封纯文字信",
};
function setup(env: NodeJS.ProcessEnv = {}) {
  const actual = process.env;
  try {
    process.env = env;
    return createTransport();
  } finally {
    process.env = actual;
  }
}
function open(uidNext: number, uidValidity = 10n) {
  wire.open.mockResolvedValue({ uidNext, uidValidity });
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("fetch", wire.token);
  open(5);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const trace = [
  "Received: by 2002:abc::1 with SMTP id abc; Thu, 1 Jan 2026 00:00:00 +0000",
  "Return-Path: <alice@example.org>",
  "Received: from mx.example.org (mx.example.org [192.0.2.2]) by mx.google.com with ESMTPS id abc; Thu, 1 Jan 2026 00:00:00 +0000",
  "Received-SPF: pass (google.com: domain of alice@example.org designates 192.0.2.2 as permitted sender)",
  "Authentication-Results: mx.google.com;",
  "  dkim=pass header.i=@example.org header.s=key header.b=t;",
  "  spf=pass (production) smtp.mailfrom=alice@example.org;",
  "  dmarc=pass (p=REJECT sp=REJECT dis=NONE) header.from=example.org",
  "From: Alice <ALICE@example.org>",
  "Subject: =?UTF-8?B?5L2g5aW9?=",
].join("\r\n");
const body = Buffer.from(Buffer.from("今天好吗？").toString("base64"));
const plain = {
  type: "text/plain",
  encoding: "base64",
  parameters: { charset: "utf-8" },
  size: body.length,
};
function rows(
  headers: string[],
  structure: MessageStructureObject = plain,
  key = "1",
) {
  const list = headers.map((_, i) => ({
    uid: i + 5,
    size: 1024,
    bodyStructure: structure,
  }));
  wire.all.mockImplementation(async (_range, query) =>
    query.size ? [...list].reverse() : list,
  );
  wire.one.mockImplementation(async (uid: number) => ({
    uid,
    headers: Buffer.from(headers[uid - 5] + "\r\n\r\n"),
    bodyParts: new Map([[key, body]]),
  }));
  open(5 + headers.length);
}

test("默认无账号；拒绝昵称、错误域、未配齐或混合的认证，不读取其他变量", async () => {
  for (const env of [
    {},
    { MAIL_USER: imapUser, MAIL_PASS: testCode },
    { ...netease, WHALE_MAIL_163_ADDRESS: `岛主 <${imapUser}>` },
    { ...netease, WHALE_MAIL_163_ADDRESS: "account@example.invalid" },
    { ...gmail, WHALE_MAIL_GMAIL_APP_PASSWORD: "" },
    { ...google, WHALE_MAIL_GMAIL_CLIENT_SECRET: "" },
    { ...google, ...gmail },
  ])
    expect(setup(env).accounts).toEqual([]);
  const t = setup({ ...gmail, ...netease });
  expect(t.accounts).toEqual([
    { id: "163", address: imapUser },
    { id: "gmail", address: googleUser },
  ]);
  t.accounts[0].id = "foreign";
  await expect(t.fetch("foreign", undefined)).rejects.toThrow("邮件收取失败");
  expect(wire.imap).not.toHaveBeenCalled();
  expect(wire.token).not.toHaveBeenCalled();
  expect(wire.smtp).not.toHaveBeenCalled();
});

test("163 IMAPS 只读；第一次、账号变更、游标无效和 UIDVALIDITY 重置均不回填历史", async () => {
  const t = setup(netease),
    first = await t.fetch("163", undefined);
  expect(first.messages).toEqual([]);
  expect(wire.imap).toHaveBeenCalledWith(
    expect.objectContaining({
      host: "imap.163.com",
      port: 993,
      secure: true,
      auth: { user: imapUser, pass: testCode },
      logger: false,
      tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
    }),
  );
  expect(wire.open).toHaveBeenCalledWith("INBOX", { readOnly: true });
  expect(await t.fetch("163", first.cursor)).toEqual(first);
  open(9);
  expect((await setup(gmail).fetch("gmail", first.cursor)).messages).toEqual(
    [],
  );
  expect((await t.fetch("163", "bad-cursor")).messages).toEqual([]);
  open(15, 20n);
  const reset = await t.fetch("163", first.cursor);
  expect(reset.cursor).not.toBe(first.cursor);
  expect(reset.messages).toEqual([]);
  expect(wire.all).not.toHaveBeenCalled();
  expect(wire.close).toHaveBeenCalledTimes(5);
});

test("按 UID 取有界的纯文字分段，真实解码中文主题和正文，不请求 HTML、外链或附件", async () => {
  const t = setup(gmail),
    first = await t.fetch("gmail", undefined);
  rows(
    [trace + '\r\nContent-Type: multipart/mixed; boundary="parts"'],
    {
      type: "multipart/mixed",
      childNodes: [
        {
          type: "multipart/alternative",
          childNodes: [
            { type: "text/html", part: "1.1" },
            { ...plain, part: "1.2" },
          ],
        },
        { ...plain, disposition: "attachment", part: "2" },
      ],
    },
    "1.2",
  );
  const result = await t.fetch("gmail", first.cursor);
  expect(wire.imap).toHaveBeenCalledWith(
    expect.objectContaining({
      host: "imap.gmail.com",
      auth: { user: googleUser, pass: testPassword },
    }),
  );
  expect(wire.all).toHaveBeenNthCalledWith(
    1,
    "5:5",
    { uid: true, size: true },
    { uid: true },
  );
  expect(wire.one).toHaveBeenCalledWith(
    5,
    {
      bodyParts: [
        { key: "HEADER", maxLength: 32769 },
        { key: "1.2", maxLength: 65537 },
      ],
    },
    { uid: true },
  );
  expect(result.messages).toEqual([
    {
      id: result.cursor,
      from: "alice@example.org",
      subject: "你好",
      text: "今天好吗？",
      trusted: true,
    },
  ]);
  expect((await t.fetch("gmail", first.cursor)).messages).toEqual(
    result.messages,
  );
  expect((await t.fetch("gmail", result.cursor)).messages).toEqual([]);
  expect(wire.token).not.toHaveBeenCalled();
});

test("仅 From 地址、伪造/重复认证、错域、转寄、不一致的回信地址均不信任；拒绝不唯一发件人", async () => {
  const t = setup(gmail),
    first = await t.fetch("gmail", undefined);
  const dubious = [
    'From: "bob@example.org" <alice@example.org>',
    trace.slice(trace.indexOf("Authentication-Results:")),
    trace.replaceAll("mx.google.com", "mx.google.com.example.org"),
    trace.replace(
      "Authentication-Results:",
      "Received: from other by example.org\r\nAuthentication-Results:",
    ),
    trace.replace("dkim=pass", "dkim=fail"),
    trace.replace("spf=pass", "spf=fail"),
    trace.replace("smtp.mailfrom=alice", "smtp.mailfrom=other"),
    trace.replace("header.i=@example.org", "header.i=@example.org.evil"),
    trace.replace("header.from=example.org", "header.from=example.org.evil"),
    trace + "\r\nAuthentication-Results: mx.google.com; dmarc=fail",
    trace + "\r\nReply-To: other@example.org",
    trace + "\r\nSender: other@example.org",
    trace + "\r\nResent-From: alice@example.org",
    trace + "\r\nSubject: Another subject",
    trace.replace("Return-Path:", "X-Original-Return-Path:"),
    trace.replace(
      "spf=pass (production) smtp.mailfrom=alice@example.org",
      "other=pass (text; spf=pass smtp.mailfrom=alice@example.org; text)",
    ),
  ];
  rows([
    ...dubious,
    trace + "\r\nFrom: someone@example.org",
    "From: A <a@example.org>, B <b@example.org>",
    "From: 只有昵称",
  ]);
  const { messages } = await t.fetch("gmail", first.cursor);
  expect(messages).toHaveLength(dubious.length);
  expect(
    messages.every((m) => m.from === "alice@example.org" && !m.trusted),
  ).toBe(true);
});

test("限制每批读取数量，UID 空洞、超大邮件、HTML、嵌套邮件及附件不会导致卡住或跳过下一批", async () => {
  const t = setup(gmail),
    first = await t.fetch("gmail", undefined);
  rows(Array(21).fill("From: alice@example.org"));
  const next = await t.fetch("gmail", first.cursor);
  expect(next.messages).toHaveLength(20);
  expect((await t.fetch("gmail", next.cursor)).messages).toHaveLength(1);
  expect(wire.all).toHaveBeenNthCalledWith(3, "25:25", expect.anything(), {
    uid: true,
  });
  open(4000);
  wire.all
    .mockResolvedValueOnce([
      { uid: 6, size: 3_000_000 },
      ...[7, 8, 9, 10, 12].map((uid) => ({ uid, size: 1024 })),
    ])
    .mockResolvedValueOnce([
      { uid: 7, bodyStructure: { type: "text/html" } },
      { uid: 8, bodyStructure: { ...plain, size: 70000 } },
      {
        uid: 9,
        bodyStructure: { type: "message/rfc822", childNodes: [plain] },
      },
      { uid: 10, bodyStructure: { ...plain, disposition: "attachment" } },
      {
        uid: 12,
        bodyStructure: { ...plain, parameters: { name: "note.txt" } },
      },
    ]);
  const skipped = await t.fetch("gmail", first.cursor);
  expect(skipped.messages).toEqual([]);
  expect(skipped.cursor).toMatch(/:260$/);
  expect(wire.all).toHaveBeenLastCalledWith(
    [7, 8, 9, 10, 12],
    expect.anything(),
    { uid: true },
  );
  expect(wire.one).toHaveBeenCalledTimes(21);
});

test("SMTP 固定 TLS、单收件人、仅文本、稳定 Message-ID，拒绝地址和标题注入", async () => {
  const t = setup(netease);
  await t.send("163", mail);
  expect(wire.smtp).toHaveBeenCalledWith(
    expect.objectContaining({
      host: "smtp.163.com",
      port: 465,
      secure: true,
      auth: { user: imapUser, pass: testCode },
      forceAuth: true,
      logger: false,
      tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      disableFileAccess: true,
      disableUrlAccess: true,
    }),
  );
  const sent = wire.send.mock.calls[0][0];
  expect(sent).toEqual({
    from: imapUser,
    to: mail.to,
    envelope: { from: imapUser, to: [mail.to] },
    subject: mail.subject,
    text: mail.text,
    messageId: expect.stringMatching(/^<[0-9a-f]{64}@163\.com>$/),
  });
  await t.send("163", mail);
  expect(wire.send.mock.calls[1][0].messageId).toBe(sent.messageId);
  for (const invalid of [
    { to: "昵称 <a@example.org>" },
    { to: "a@example.org,b@example.org" },
    { to: "a@example.org\n" },
    { subject: "标题\r\nBcc: hidden@example.org" },
  ])
    await expect(t.send("163", { ...mail, ...invalid })).rejects.toThrow(
      "邮件发送失败",
    );
  expect(wire.smtp).toHaveBeenCalledTimes(2);
  expect(wire.quit).toHaveBeenCalledTimes(2);
});

test("OAuth 统一刷新访问令牌，IMAP/SMTP 共享内存缓存，刷新失败不回退密码", async () => {
  const now = vi.spyOn(Date, "now").mockReturnValue(1000);
  wire.token
    .mockResolvedValueOnce(
      Response.json({ access_token: access1, expires_in: 3600 }),
    )
    .mockResolvedValueOnce(
      Response.json({ access_token: access2, expires_in: 3600 }),
    )
    .mockResolvedValueOnce(new Response(clientSecret, { status: 401 }));
  const t = setup(google);
  expect(wire.token).not.toHaveBeenCalled();
  await t.fetch("gmail", undefined);
  await t.send("gmail", mail);
  expect(wire.token).toHaveBeenCalledTimes(1);
  expect(wire.token).toHaveBeenCalledWith(
    "https://oauth2.googleapis.com/token",
    expect.objectContaining({
      method: "POST",
      redirect: "error",
      body: expect.any(URLSearchParams),
    }),
  );
  expect(Object.fromEntries(wire.token.mock.calls[0][1].body)).toEqual({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });
  expect(wire.imap.mock.calls[0][0].auth).toEqual({
    user: googleUser,
    accessToken: access1,
  });
  expect(wire.smtp.mock.calls[0][0]).toMatchObject({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      type: "OAuth2",
      user: googleUser,
      accessToken: access1,
    },
  });
  now.mockReturnValue(3600000);
  await t.send("gmail", mail);
  expect(wire.smtp.mock.calls[1][0].auth.accessToken).toBe(access2);
  now.mockReturnValue(7200000);
  await expect(t.fetch("gmail", undefined)).rejects.toThrow(
    /^邮件收取失败，请检查账号配置与网络$/,
  );
  expect(wire.imap).toHaveBeenCalledTimes(1);
});

test("网络错误不推进游标，始终清理连接且不回显账号、凭证、正文或错误详情", async () => {
  const t = setup(netease),
    first = await t.fetch("163", undefined);
  const error = Error(`${testCode} ${imapUser} 合成测试文本`);
  rows([trace]);
  wire.one.mockRejectedValueOnce(error);
  wire.send.mockRejectedValueOnce(error);
  await expect(t.fetch("163", first.cursor)).rejects.toThrow(
    /^邮件收取失败，请检查账号配置与网络$/,
  );
  await expect(t.send("163", mail)).rejects.toThrow(
    /^邮件发送失败，请检查账号配置、地址与网络$/,
  );
  expect(wire.close).toHaveBeenCalledTimes(2);
  expect(wire.quit).toHaveBeenCalledTimes(1);
  const later = await t.fetch("163", first.cursor);
  expect(later.messages.map((m) => m.trusted)).toEqual([false]);
});
