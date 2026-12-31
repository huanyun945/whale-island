import { isUtf8 } from "node:buffer";
import childProcess from "node:child_process";
import { debuglog } from "node:util";

export type Vault = {
  available: boolean;
  seal: (plain: string) => string;
  open: (cipher: string) => string;
};

const root = (process.env.SystemRoot || "C:" + String.raw`\Windows`).replace(
  /[\\/]+$/,
  "",
);
const system = `${root}\\System32`;
const home = `${system}\\WindowsPowerShell\\v1.0`;
const maxPlain = 1024 * 1024;
const maxBlob = maxPlain + 16 * 1024;
const maxBase64 = 4 * Math.ceil(maxBlob / 3);

// Binary pipes bypass the Windows console code page. Only the first byte is an
// operation selector; the probe exercises both DPAPI calls in one process.
const script = `
$ErrorActionPreference = 'Stop'
try {
  if ($PSVersionTable.PSVersion.Major -ne 5 -or $PSVersionTable.PSVersion.Minor -ne 1) { exit 1 }
  Add-Type -AssemblyName System.Security
  $scope = [System.Security.Cryptography.DataProtectionScope]::CurrentUser
  $source = [Console]::OpenStandardInput()
  $mode = $source.ReadByte()
  $buffer = [IO.MemoryStream]::new()
  $source.CopyTo($buffer)
  $bytes = $buffer.ToArray()
  if ($mode -eq 0 -or $mode -eq 1) {
    $bytes = [System.Security.Cryptography.ProtectedData]::Protect($bytes, $null, $scope)
  }
  if ($mode -eq 0 -or $mode -eq 2) {
    $bytes = [System.Security.Cryptography.ProtectedData]::Unprotect($bytes, $null, $scope)
  }
  if ($mode -notin 0,1,2 -or !$bytes.Length) { exit 1 }
  [Console]::OpenStandardOutput().Write($bytes, 0, $bytes.Length)
} catch { exit 1 }
`;

function run(mode: 0 | 1 | 2, bytes: Buffer): Buffer {
  try {
    // Node's CHILD_PROCESS debug logger prints spawnSync options, including input.
    if (
      process.platform !== "win32" ||
      !/^[A-Z]:\\Windows$/i.test(root) ||
      debuglog("child_process").enabled
    )
      throw Error();
    const limit = mode === 1 ? maxBlob : maxPlain;
    const result = childProcess.spawnSync(
      `${home}\\powershell.exe`,
      ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", script],
      {
        cwd: system,
        env: {
          SystemRoot: root,
          WINDIR: root,
          PATH: `${system};${home}`,
          PSModulePath: `${home}\\Modules`,
        },
        input: Buffer.concat([Buffer.from([mode]), bytes]),
        stdio: ["pipe", "pipe", "ignore"],
        shell: false,
        windowsHide: true,
        timeout: 10000,
        maxBuffer: limit,
        encoding: "buffer",
      },
    );
    if (
      !result.error &&
      result.status === 0 &&
      !result.signal &&
      result.stdout?.length &&
      result.stdout.length <= limit
    )
      return result.stdout;
  } catch {
    // Never propagate child errors, output or launch options.
  }
  throw Error("本机加密服务调用失败");
}

export function windowsVault(): Vault {
  const probe = Buffer.from("vault-check");
  let available = false;
  try {
    available = run(0, probe).equals(probe);
  } catch {
    // An unsupported system or unavailable user profile must fail closed.
  }
  if (!available) {
    const reject = (): never => {
      throw Error("本机加密服务不可用");
    };
    return { available: false, seal: reject, open: reject };
  }
  return {
    available: true,
    seal(plain) {
      if (
        typeof plain !== "string" ||
        !plain.length ||
        Buffer.byteLength(plain) > maxPlain ||
        /[\uD800-\uDFFF]/u.test(plain)
      )
        throw Error("明文无效");
      return run(1, Buffer.from(plain)).toString("base64");
    },
    open(cipher) {
      if (
        typeof cipher !== "string" ||
        !cipher.length ||
        cipher.length > maxBase64 ||
        cipher.length % 4 !== 0
      )
        throw Error("密文无效");
      // Buffer's base64 decoder alone also accepts stray characters and aliases.
      const blob = Buffer.from(cipher, "base64");
      if (blob.length > maxBlob || blob.toString("base64") !== cipher)
        throw Error("密文无效");
      const plain = run(2, blob);
      if (!isUtf8(plain)) throw Error("解密结果无效");
      return plain.toString("utf8");
    },
  };
}
