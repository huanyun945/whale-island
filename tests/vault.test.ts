import childProcess from "node:child_process";
import { afterEach, expect, test, vi } from "vitest";
import { windowsVault } from "../src/server/mail/vault";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const sample = "\uFEFF  虚构的风筝\r\n'$(123);\0\u{20000}\n  ";

test.runIf(process.platform === "win32")(
  "Windows CurrentUser 跨进程往返保留 UTF-8 字节，拒绝损坏的密文",
  () => {
    const vault = windowsVault();
    expect(vault.available).toBe(true);
    const cipher = vault.seal(sample);
    const blob = Buffer.from(cipher, "base64");
    expect(blob.toString("base64")).toBe(cipher);
    expect(blob.includes(Buffer.from(sample))).toBe(false);
    expect(vault.open(cipher)).toBe(sample);
    blob[blob.length - 1] ^= 1;
    expect(() => vault.open(blob.toString("base64"))).toThrow(
      /^本机加密服务调用失败$/,
    );
  },
  45000,
);

function result(stdout: Buffer<ArrayBuffer>, status = 0) {
  return {
    pid: 123,
    output: [],
    stdout,
    stderr: Buffer.alloc(0),
    status,
    signal: null,
  };
}

function mockWindows() {
  vi.spyOn(process, "platform", "get").mockReturnValue("win32");
  return vi
    .spyOn(childProcess, "spawnSync")
    .mockReturnValueOnce(result(Buffer.from("vault-check")));
}

test("仅通过 stdin 传入数据，固定程序和脚本，不转发私有环境", () => {
  vi.stubEnv("WHALE_MAIL_TEST_ONLY", "纸飞机");
  const spawn = mockWindows();
  const vault = windowsVault();
  const blob = Buffer.from("虚构的密文");
  spawn
    .mockReturnValueOnce(result(blob))
    .mockReturnValueOnce(result(Buffer.from(sample)));
  expect(vault.open(vault.seal(sample))).toBe(sample);
  expect(spawn).toHaveBeenCalledTimes(3);
  const [, args] = spawn.mock.calls[0];
  expect(args).toEqual([
    "-NoLogo",
    "-NoProfile",
    "-NonInteractive",
    "-Command",
    expect.stringContaining("::CurrentUser"),
  ]);
  expect(JSON.stringify(args)).not.toContain("虚构");
  for (const [file, command, options] of spawn.mock.calls) {
    expect(file).toBe(
      String.raw`${process.env.SystemRoot ?? "C:" + String.raw`\Windows`}\System32\WindowsPowerShell\v1.0\powershell.exe`,
    );
    expect(command).toEqual(args);
    expect(options).toMatchObject({
      shell: false,
      windowsHide: true,
      stdio: ["pipe", "pipe", "ignore"],
    });
    expect(Object.keys(options!.env!).sort()).toEqual([
      "PATH",
      "PSModulePath",
      "SystemRoot",
      "WINDIR",
    ]);
    expect(options!.timeout).toBeGreaterThan(0);
    expect(options!.maxBuffer).toBeGreaterThan(0);
  }
  expect(
    Buffer.from(spawn.mock.calls[1][2]!.input as Buffer).subarray(1),
  ).toEqual(Buffer.from(sample));
  expect(
    Buffer.from(spawn.mock.calls[2][2]!.input as Buffer).subarray(1),
  ).toEqual(blob);
});

test("不支持的平台和探测失败均拒绝读写", () => {
  const platform = vi
    .spyOn(process, "platform", "get")
    .mockReturnValue("linux");
  const spawn = vi.spyOn(childProcess, "spawnSync").mockImplementation(() => {
    throw Error(sample);
  });
  const other = windowsVault();
  expect(spawn).not.toHaveBeenCalled();
  platform.mockReturnValue("win32");
  for (const vault of [other, windowsVault()]) {
    expect(vault.available).toBe(false);
    expect(() => vault.seal(sample)).toThrow(/^本机加密服务不可用$/);
    expect(() => vault.open("YWJj")).toThrow(/^本机加密服务不可用$/);
  }
});

test("空值、非规范 base64、无效 Unicode 和超限输入不启动进程", () => {
  const spawn = mockWindows();
  const vault = windowsVault();
  for (const text of ["", "\ud800", "云".repeat(400000)])
    expect(() => vault.seal(text)).toThrow(/^明文无效$/);
  for (const text of [
    "",
    "AA",
    "A!==",
    "AB==",
    "AAAA   \n",
    "A".repeat(2000000),
  ])
    expect(() => vault.open(text)).toThrow(/^密文无效$/);
  expect(spawn).toHaveBeenCalledTimes(1);
});

test("超时、子进程异常及空白或超限输出不会泄露数据或回退明文", () => {
  const spawn = mockWindows();
  const vault = windowsVault();
  const partial = Buffer.from(sample);
  spawn
    .mockReturnValueOnce({
      ...result(partial),
      error: Object.assign(Error(sample), { code: "ETIMEDOUT" }),
    })
    .mockImplementationOnce(() => {
      throw Error(sample);
    })
    .mockReturnValueOnce(result(partial, 1))
    .mockReturnValueOnce(result(Buffer.alloc(0)))
    .mockReturnValueOnce(result(Buffer.alloc(2000000)))
    .mockReturnValueOnce(result(Buffer.from([255])));
  for (let i = 0; i < 5; i++)
    expect(() => vault.seal(sample)).toThrow(/^本机加密服务调用失败$/);
  expect(() => vault.open("YWJj")).toThrow(/^解密结果无效$/);
});
