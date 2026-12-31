import { z } from "zod";

export const singleAddress = z
  .email()
  .max(254)
  .toLowerCase()
  .refine((s) => s.indexOf("@") <= 64);
export function parseAddresses(text: string) {
  const values = [
    ...new Set(
      text
        .toLowerCase()
        .split(/[\s,，;；]+/u)
        .filter(Boolean),
    ),
  ];
  const invalid = values.find((v) => !singleAddress.safeParse(v).success);
  return {
    values,
    error: invalid
      ? `地址格式不正确：${invalid.slice(0, 80)}`
      : values.length > 100
        ? "每个名单最多 100 个不同地址。"
        : "",
  };
}
