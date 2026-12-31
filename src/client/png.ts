import { avatarPixels, maxPngBytes, preparePng } from "../core/pixels";

export async function importPng(file: File): Promise<string> {
  if (file.size > maxPngBytes) throw new Error("PNG 不能超过 2 MiB");
  if (file.type && file.type !== "image/png")
    throw new Error("请选择 PNG 文件");
  const { png, width, height } = await preparePng(
    new Uint8Array(await file.arrayBuffer()),
  );
  const bitmap = await createImageBitmap(
    new Blob([png], { type: "image/png" }),
  );
  try {
    if (bitmap.width !== width || bitmap.height !== height)
      throw new Error("PNG 尺寸异常");
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("无法读取 PNG 像素");
    ctx.drawImage(bitmap, 0, 0);
    return avatarPixels(
      width,
      height,
      ctx.getImageData(0, 0, width, height).data,
    );
  } finally {
    bitmap.close();
  }
}
