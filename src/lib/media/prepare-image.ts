export type PreparedImage = {
  blob: Blob;
  width: number;
  height: number;
  mimeType: "image/webp" | "image/jpeg";
};

const MAX_EDGE: Record<"avatar" | "logo" | "hero" | "gallery" | "collection", number> = {
  avatar: 512,
  logo: 512,
  hero: 1920,
  gallery: 1600,
  collection: 1600,
};

export async function prepareImage(
  file: File,
  kind: keyof typeof MAX_EDGE,
): Promise<PreparedImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const maxEdge = MAX_EDGE[kind];
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Could not prepare image.");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const webp = await canvasToBlob(canvas, "image/webp", 0.85);
  if (webp) {
    return { blob: webp, width, height, mimeType: "image/webp" };
  }
  const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.85);
  if (!jpeg) {
    throw new Error("Could not encode image.");
  }
  return { blob: jpeg, width, height, mimeType: "image/jpeg" };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}
