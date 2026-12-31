import { createHash } from "node:crypto";
import { ImapFlow, type MessageStructureObject } from "imapflow";
import { parseAddressHeader, simpleParser, type HeaderLines } from "mailparser";
import { createTransport as smtpTransport } from "nodemailer";
import { z } from "zod";

export type Incoming = {
  id: string;
  from: string;
  subject: string;
  text: string;
  trusted: boolean;
};
export type Transport = {
  accounts: { id: string; address: string }[];
  fetch: (
    account: string,
    cursor: string | undefined,
  ) => Promise<{
    cursor: string;
    messages: Incoming[];
  }>;
  send: (
    account: string,
    mail: { id: string; to: string; subject: string; text: string },
  ) => Promise<void>;
};

type OAuth = {
  client_id: string;
  client_secret: string;
  refresh_token: string;
};
type Account = {
  id: "163" | "gmail";
  address: string;
  auth: () => Promise<{ pass: string } | { accessToken: string }>;
};
const limits = {
  batch: 20,
  window: 256,
  message: 2 * 1024 * 1024,
  headers: 32768,
  part: 65536,
};
const connection = {
  secure: true,
  tls: { minVersion: "TLSv1.2" as const, rejectUnauthorized: true },
  logger: false as const,
  connectionTimeout: 15000,
  greetingTimeout: 10000,
  socketTimeout: 30000,
};
const email = z.email().max(254);
const address = (value: string | undefined) =>
  value &&
  email.safeParse(value).success &&
  !/\s/.test(value) &&
  value.indexOf("@") <= 64
    ? value.toLowerCase()
    : undefined;
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");

// Only this closure sees the long-lived OAuth credentials. Neither mail library needs them.
function oauth(config: OAuth): Account["auth"] {
  let token = "",
    until = 0;
  return async () => {
    const now = Date.now();
    if (now >= until) {
      const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
        body: new URLSearchParams({ ...config, grant_type: "refresh_token" }),
      });
      if (!response.ok) throw Error();
      const data = z
        .object({
          access_token: z
            .string()
            .min(1)
            .max(8192)
            .regex(/^[!-~]+$/),
          expires_in: z.number().int().positive(),
        })
        .parse(await response.json());
      token = data.access_token;
      until = now + (Math.min(data.expires_in, 3600) - 60) * 1000;
    }
    return { accessToken: token };
  };
}

function configured(env: NodeJS.ProcessEnv): Account[] {
  const accounts: Account[] = [];
  const netease = address(env.WHALE_MAIL_163_ADDRESS),
    code = env.WHALE_MAIL_163_AUTH_CODE?.trim();
  if (netease?.endsWith("@163.com") && code && !/\s/.test(code))
    accounts.push({
      id: "163",
      address: netease,
      auth: async () => ({ pass: code }),
    });
  const gmail = address(env.WHALE_MAIL_GMAIL_ADDRESS);
  if (gmail?.endsWith("@gmail.com")) {
    const pass = env.WHALE_MAIL_GMAIL_APP_PASSWORD?.replaceAll(" ", "");
    const client_id = env.WHALE_MAIL_GMAIL_CLIENT_ID?.trim();
    const client_secret = env.WHALE_MAIL_GMAIL_CLIENT_SECRET?.trim();
    const refresh_token = env.WHALE_MAIL_GMAIL_REFRESH_TOKEN?.trim();
    // Never fall back to a password if OAuth configuration is incomplete or ambiguous.
    if (client_id && client_secret && refresh_token && !pass)
      accounts.push({
        id: "gmail",
        address: gmail,
        auth: oauth({ client_id, client_secret, refresh_token }),
      });
    else if (
      pass &&
      !/\s/.test(pass) &&
      !client_id &&
      !client_secret &&
      !refresh_token
    )
      accounts.push({
        id: "gmail",
        address: gmail,
        auth: async () => ({ pass }),
      });
  }
  return accounts;
}

function field(line: string) {
  return line
    .slice(line.indexOf(":") + 1)
    .replace(/\r?\n[ \t]+/g, " ")
    .trim();
}
function mailbox(lines: HeaderLines, key: string) {
  const fields = lines.filter((h) => h.key === key);
  if (fields.length !== 1) return;
  const entries = parseAddressHeader(field(fields[0].line)).value;
  if (entries.length === 1 && !entries[0].group)
    return address(entries[0].address);
}

// Authentication-Results alone is sender-controlled. Accept only a single result in
// the receiving provider's own ingress trace, never one below another relay hop.
function authenticated(
  lines: HeaderLines,
  provider: Account["id"],
  from: string,
) {
  if (mailbox(lines, "return-path") !== from) return false;
  for (const key of ["sender", "reply-to"])
    if (lines.some((h) => h.key === key) && mailbox(lines, key) !== from)
      return false;
  if (
    lines.some((h) => h.key.startsWith("resent-") || h.key === "list-id") ||
    lines.filter((h) => h.key === "subject").length > 1
  )
    return false;
  const results = lines.filter((h) => h.key === "authentication-results");
  if (results.length !== 1) return false;
  // Strip ordinary comments first; ambiguous nested/quoted syntax is not proof.
  const auth = field(results[0].line)
    .toLowerCase()
    .replace(/\([^()]*\)/g, " ");
  if (/[()"\\]/.test(auth)) return false;
  const [server, ...clauses] = auth.split(";").map((clause) => clause.trim());
  if (
    provider === "gmail"
      ? server !== "mx.google.com"
      : !/^mx\d*\.163\.com$/.test(server)
  )
    return false;
  const trace = lines.filter(
    (h) => h.key === "received" || h.key === "authentication-results",
  );
  const hop = trace.findIndex(
    (h) => h.key !== "received" || !/^by\s/i.test(field(h.line)),
  );
  if (trace[hop]?.key !== "received" || trace[hop + 1] !== results[0])
    return false;
  const received = field(trace[hop].line)
    .toLowerCase()
    .replace(/\([^()]*\)/g, " ");
  if (
    !received.startsWith("from ") ||
    /[()]/.test(received) ||
    received.match(/\sby\s+(\S+)/)?.[1] !== server
  )
    return false;
  const ingress = lines.indexOf(trace[hop]);
  if (
    lines.findIndex((h) => h.key === "return-path") > ingress ||
    lines.findIndex((h) => h.key === "from") < lines.indexOf(results[0])
  )
    return false;

  const domain = from.split("@")[1];
  function pass(method: string, expected: string[]) {
    const matches = clauses.filter((part) => part.startsWith(method + "="));
    if (matches.length !== 1) return false;
    const words = matches[0].trim().split(/\s+/);
    const identities = words.filter((w) =>
      /^(smtp\.mailfrom|header\.[id]|header\.from)=/.test(w),
    );
    return (
      words[0] === method + "=pass" &&
      identities.length > 0 &&
      identities.every((v) => expected.includes(v))
    );
  }
  return (
    pass("spf", [`smtp.mailfrom=${from}`]) &&
    pass("dkim", [
      `header.d=${domain}`,
      `header.i=@${domain}`,
      `header.i=${from}`,
    ]) &&
    pass("dmarc", [`header.from=${domain}`])
  );
}

function plainPart(
  node?: MessageStructureObject,
): MessageStructureObject | undefined {
  if (
    !node ||
    (node.disposition && node.disposition !== "inline") ||
    node.parameters?.name ||
    node.dispositionParameters?.filename
  )
    return;
  if (node.type === "text/plain") return node;
  if (node.type === "multipart/alternative") {
    for (const child of node.childNodes ?? []) {
      const part = plainPart(child);
      if (part) return part;
    }
  }
  // Later mixed/related parts might be unlabeled attachments. Never descend into forwarded mail.
  if (node.type === "multipart/mixed" || node.type === "multipart/related")
    return plainPart(node.childNodes?.[0]);
}

const parseOptions = {
  skipHtmlToText: true,
  skipTextToHtml: true,
  skipTextLinks: true,
  skipImageLinks: true,
};
async function readMessage(
  client: ImapFlow,
  provider: Account["id"],
  id: string,
  uid: number,
  structure?: MessageStructureObject,
): Promise<Incoming | undefined> {
  const part = plainPart(structure);
  if (!part?.size || part.size < 0 || part.size > limits.part) return;
  const key = part.part ?? "1",
    charset = part.parameters?.charset || "utf-8",
    encoding = part.encoding || "7bit";
  if (
    !/^\d+(\.\d+)*$/.test(key) ||
    !/^[\w.-]{1,48}$/.test(charset) ||
    !/^(7bit|8bit|base64|quoted-printable)$/i.test(encoding)
  )
    return;
  const row = await client.fetchOne(
    uid,
    {
      bodyParts: [
        { key: "HEADER", maxLength: limits.headers + 1 },
        { key, maxLength: limits.part + 1 },
      ],
    },
    { uid: true },
  );
  if (
    !row ||
    row.uid !== uid ||
    !row.headers ||
    row.headers.length > limits.headers
  )
    return;
  const body = row.bodyParts?.get(key);
  if (!body || body.length !== part.size) return;
  try {
    const { headerLines, subject } = await simpleParser(
      row.headers,
      parseOptions,
    );
    const from = mailbox(headerLines, "from");
    if (!from) return;
    // Decode only the selected MIME leaf, not the parent multipart, HTML or attachments.
    const prefix = `Content-Type: text/plain; charset=${charset}\r\nContent-Transfer-Encoding: ${encoding}\r\n\r\n`;
    const { text } = await simpleParser(
      Buffer.concat([Buffer.from(prefix), body]),
      parseOptions,
    );
    if (!text?.trim()) return;
    const title = subject ?? "",
      content = text.trim();
    const clipped = title.length > 256 || content.length > 16000;
    return {
      id,
      from,
      subject: title.slice(0, 256),
      text:
        content.length > 16000
          ? content.slice(0, 15990) + "\n[正文已截断]"
          : content,
      trusted:
        !clipped &&
        !/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(title) &&
        authenticated(headerLines, provider, from),
    };
  } catch {
    // A malformed MIME message must not block future UIDs. Network errors propagate instead.
    return;
  }
}

async function receive(account: Account, cursor?: string) {
  const client = new ImapFlow({
    ...connection,
    host: `imap.${account.id}.com`,
    port: 993,
    auth: { user: account.address, ...(await account.auth()) },
    clientInfo: {
      name: "WhaleIsland",
      version: "1.0",
      vendor: "WhaleIsland",
      os: false,
    },
    disableAutoIdle: true,
    disableCompression: true,
    maxLiteralSize: 128 * 1024,
    maxResponseSize: 512 * 1024,
  });
  client.on("error", () => client.close());
  try {
    await client.connect();
    const { uidValidity, uidNext } = await client.mailboxOpen("INBOX", {
      readOnly: true,
    });
    if (!(uidValidity > 0n) || !Number.isSafeInteger(uidNext) || uidNext < 1)
      throw Error();
    const prefix = `${digest(account.address).slice(0, 24)}:${uidValidity}:`;
    const high = uidNext - 1,
      last = cursor?.startsWith(prefix)
        ? Number(cursor.slice(prefix.length))
        : NaN;
    const messages: Incoming[] = [];
    // No backfill on first connection, account replacement or a UIDVALIDITY reset.
    if (
      !Number.isSafeInteger(last) ||
      last < 0 ||
      last >= high ||
      cursor !== prefix + last
    )
      return { cursor: prefix + high, messages };
    const end = Math.min(high, last + limits.window);
    const rows = await client.fetchAll(
      `${last + 1}:${end}`,
      { uid: true, size: true },
      { uid: true },
    );
    const uids = rows
      .filter(
        (row) =>
          row.uid > last &&
          row.uid <= end &&
          row.size &&
          row.size <= limits.message,
      )
      .map((row) => row.uid)
      .sort((a, b) => a - b);
    const batch = uids.slice(0, limits.batch);
    if (batch.length) {
      const structures = await client.fetchAll(
        batch,
        { uid: true, bodyStructure: true },
        { uid: true },
      );
      for (const uid of batch) {
        const structure = structures.find(
          (row) => row.uid === uid,
        )?.bodyStructure;
        const message = await readMessage(
          client,
          account.id,
          prefix + uid,
          uid,
          structure,
        );
        if (message) messages.push(message);
      }
    }
    return {
      cursor:
        prefix + (uids.length > limits.batch ? batch[batch.length - 1] : end),
      messages,
    };
  } finally {
    client.close();
  }
}

export function createTransport(
  env: NodeJS.ProcessEnv = process.env,
): Transport {
  const accounts = configured(env);
  function lookup(id: string) {
    const account = accounts.find((a) => a.id === id);
    if (!account) throw Error();
    return account;
  }
  return {
    accounts: accounts.map(({ id, address }) => ({ id, address })),
    async fetch(id, cursor) {
      try {
        return await receive(lookup(id), cursor);
      } catch {
        throw Error("邮件收取失败，请检查账号配置与网络");
      }
    },
    async send(id, mail) {
      try {
        const account = lookup(id),
          from = account.address,
          to = address(mail.to);
        if (
          !to ||
          !mail.id ||
          typeof mail.subject !== "string" ||
          /[\r\n\0]/.test(mail.subject) ||
          mail.subject.length > 256 ||
          typeof mail.text !== "string" ||
          Buffer.byteLength(mail.text) > limits.part
        )
          throw Error();
        const auth = await account.auth();
        const client = smtpTransport({
          ...connection,
          host: `smtp.${account.id}.com`,
          port: 465,
          forceAuth: true,
          auth: {
            user: from,
            ...auth,
            ...("accessToken" in auth ? { type: "OAuth2" } : {}),
          },
          disableFileAccess: true,
          disableUrlAccess: true,
        });
        try {
          await client.sendMail({
            from,
            to,
            envelope: { from, to: [to] },
            messageId: `<${digest(from + "\0" + mail.id)}@${account.id}.com>`,
            subject: mail.subject,
            text: mail.text,
          });
        } finally {
          client.close();
        }
      } catch {
        throw Error("邮件发送失败，请检查账号配置、地址与网络");
      }
    },
  };
}
