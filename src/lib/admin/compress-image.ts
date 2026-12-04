// Turns any photo the admin picks into an upload under 2 MB (the "solar" bucket allows 3 MB).
// Runs in the browser only. Re-encoding also strips EXIF metadata such as the GPS location.

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

// The site never shows a photo wider than this.
const MAX_SIDE = 2400;
// When a photo can't fit 2 MB at MAX_SIDE, it is made smaller before quality drops below the ladder.
const MIN_SIDE = 1200;
const SHRINK_STEP = 0.85;
// Highest quality first: most photos fit at 0.9, detailed ones step down.
const QUALITIES = [0.9, 0.85, 0.8, 0.72];
// iOS Safari leaves larger canvases blank without any error.
const MAX_CANVAS_AREA = 16_777_216;

const HEIC_TYPES = ["image/heic", "image/heif", "image/heic-sequence", "image/heif-sequence"];
const HEIC_EXTENSION = /\.(heic|heif)$/i;

// Messages meant for the admin user, shown under the photo field.
export class ImageError extends Error {}

export function isHeic(file: File): boolean {
  return HEIC_TYPES.includes(file.type) || HEIC_EXTENSION.test(file.name);
}

// Browsers report some formats (HEIC on Chrome and Firefox) with an empty type.
export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/") || isHeic(file);
}

// Encoding support is fixed per browser, so each format is probed once.
const encodable = new Map<string, boolean>();

// Safari may not encode WebP from a canvas: it quietly returns a PNG instead.
function canEncode(type: string): boolean {
  let supported = encodable.get(type);
  if (supported === undefined) {
    const probe = document.createElement("canvas");
    probe.width = probe.height = 1;
    supported = probe.toDataURL(type).startsWith(`data:${type}`);
    encodable.set(type, supported);
  }
  return supported;
}

function readSize(file: Blob): Promise<{ width: number; height: number }> {
  // Loading an <img> reads the header (and the EXIF rotation) without decoding every pixel.
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    image.src = url;
  });
}

function fit(width: number, height: number, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

// Photos up to this size (every phone camera, 48 MP modes included) are decoded in full, so the canvas does all
// the resizing: the resize built into createImageBitmap leaves moiré on fine patterns, worst in Safari.
const FULL_DECODE_MAX_PIXELS = 50_000_000;

// Bigger photos are shrunk by the decoder first, so a 100 MP photo never sits in memory at full size;
// the canvas then halves the rest of the way.
async function decodeNative(file: File): Promise<ImageBitmap> {
  const size = await readSize(file);
  const options: ImageBitmapOptions = { imageOrientation: "from-image" };
  const pixels = size.width * size.height;
  if (pixels > FULL_DECODE_MAX_PIXELS) {
    // Whole-number factors (1/2, 1/3…) are what decoders scale cleanly; arbitrary ratios leave moiré.
    const factor = Math.ceil(Math.sqrt(pixels / FULL_DECODE_MAX_PIXELS));
    Object.assign(options, { resizeWidth: Math.round(size.width / factor), resizeHeight: Math.round(size.height / factor), resizeQuality: "high" });
  }
  const bitmap = await createImageBitmap(file, options);
  // A browser that ignored the EXIF rotation would hand back a sideways photo: decode again without resize hints.
  if (Math.sign(bitmap.width - bitmap.height) !== Math.sign(size.width - size.height)) {
    bitmap.close();
    return createImageBitmap(file, { imageOrientation: "from-image" });
  }
  return bitmap;
}

async function decode(file: File): Promise<ImageBitmap> {
  try {
    return await decodeNative(file);
  } catch (error) {
    if (!isHeic(file)) throw new ImageError(`Impossibile aprire “${file.name}”. Salvala come JPG o PNG e riprova.`, { cause: error });
  }
  // Safari reads HEIC natively; elsewhere a WebAssembly decoder (about 3 MB) is loaded only now.
  try {
    const { heicTo } = await import("heic-to/next");
    return await heicTo({ blob: file, type: "bitmap", options: { imageOrientation: "from-image" } });
  } catch (error) {
    throw new ImageError(`“${file.name}” è una foto iPhone (HEIC) che questo browser non riesce a convertire. Aprila in Foto, esportala come JPG e riprova.`, { cause: error });
  }
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new ImageError("Questo browser non riesce a elaborare le immagini. Prova con Chrome o Safari.");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  return { canvas, context };
}

// Halves the size in steps: one big jump skips most source pixels and leaves jagged, grainy edges.
function resize(source: CanvasImageSource & { width: number; height: number }, width: number, height: number): HTMLCanvasElement {
  let current: CanvasImageSource & { width: number; height: number } = source;
  while (current.width / 2 >= width && current.height / 2 >= height) {
    let next = { width: Math.round(current.width / 2), height: Math.round(current.height / 2) };
    if (next.width * next.height > MAX_CANVAS_AREA) {
      const scale = Math.sqrt(MAX_CANVAS_AREA / (next.width * next.height));
      next = { width: Math.floor(next.width * scale), height: Math.floor(next.height * scale) };
    }
    const step = canvasOf(next.width, next.height);
    step.context.drawImage(current, 0, 0, next.width, next.height);
    current = step.canvas;
  }
  const result = canvasOf(width, height);
  result.context.drawImage(current, 0, 0, width, height);
  return result.canvas;
}

function scanAlpha(canvas: HTMLCanvasElement): { transparent: boolean; empty: boolean } {
  const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
  let visible = false;
  let transparent = false;
  for (let index = 3; index < pixels.length && !(visible && transparent); index += 4) {
    if (pixels[index] !== 0) visible = true;
    if (pixels[index] !== 255) transparent = true;
  }
  return { transparent, empty: !visible };
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

// JPEG has no transparency: without a fill, see-through pixels would turn black.
function flatten(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const flat = canvasOf(canvas.width, canvas.height);
  flat.context.fillStyle = "#fff";
  flat.context.fillRect(0, 0, canvas.width, canvas.height);
  flat.context.drawImage(canvas, 0, 0);
  return flat.canvas;
}

async function encode(canvas: HTMLCanvasElement, transparent: boolean): Promise<Blob | null> {
  if (canEncode("image/webp")) {
    // WebP keeps transparency and is the smallest at the same quality.
    for (const quality of QUALITIES) {
      const blob = await toBlob(canvas, "image/webp", quality);
      if (blob?.type === "image/webp" && blob.size <= MAX_UPLOAD_BYTES) return blob;
    }
    return null;
  }
  if (transparent) {
    // Browsers without WebP encoding (Safari): PNG is the only format that keeps transparency.
    const blob = await toBlob(canvas, "image/png");
    return blob && blob.size <= MAX_UPLOAD_BYTES ? blob : null;
  }
  const flat = flatten(canvas);
  for (const quality of QUALITIES) {
    const blob = await toBlob(flat, "image/jpeg", quality);
    if (blob?.type === "image/jpeg" && blob.size <= MAX_UPLOAD_BYTES) return blob;
  }
  return null;
}

export async function compressImage(file: File): Promise<Blob> {
  if (!isImageFile(file)) throw new ImageError(`“${file.name}” non è un’immagine.`);

  const bitmap = await decode(file);
  let side = Math.min(MAX_SIDE, Math.max(bitmap.width, bitmap.height));
  try {
    for (;;) {
      const size = fit(bitmap.width, bitmap.height, side);
      const canvas = resize(bitmap, size.width, size.height);
      const alpha = scanAlpha(canvas);
      // Out of memory, browsers draw nothing instead of failing: never upload a blank photo.
      if (alpha.empty) throw new ImageError(`“${file.name}” è troppo grande per questo dispositivo. Prova con una foto più piccola o da un altro dispositivo.`);

      const blob = await encode(canvas, alpha.transparent);
      if (blob) return blob;
      if (side <= MIN_SIDE) break;
      side = Math.max(MIN_SIDE, Math.round(side * SHRINK_STEP));
    }
  } finally {
    bitmap.close();
  }
  throw new ImageError(`“${file.name}” supera ancora 2 MB dopo la compressione. Prova con una foto più semplice o più piccola.`);
}
