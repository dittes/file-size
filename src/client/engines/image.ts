/** Image compression with OffscreenCanvas (runs inside the engine worker). */
import UPNG from 'upng-js';
import { EngineError, baseName, type EngineOptions, type EngineResult, type Level, type Progress } from './types.ts';

const PRESET: Record<Level, { q: number; max: number; colors: number }> = {
  light: { q: 0.86, max: 8192, colors: 0 },
  balanced: { q: 0.74, max: 2560, colors: 256 },
  strong: { q: 0.58, max: 1600, colors: 128 },
};

export async function decode(blob: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(blob, { imageOrientation: 'from-image' } as ImageBitmapOptions);
  } catch {
    throw new EngineError('cantDecode');
  }
}

/** Draw with stepwise halving for clean downscaling. */
export function drawScaled(src: ImageBitmap | OffscreenCanvas, w: number, h: number, flatten = false): OffscreenCanvas {
  let cur: ImageBitmap | OffscreenCanvas = src;
  let cw = src.width;
  let ch = src.height;
  while (cw / 2 >= w && ch / 2 >= h) {
    const half = new OffscreenCanvas(Math.max(1, Math.round(cw / 2)), Math.max(1, Math.round(ch / 2)));
    const hx = half.getContext('2d')!;
    hx.imageSmoothingQuality = 'high';
    hx.drawImage(cur, 0, 0, half.width, half.height);
    cur = half;
    cw = half.width;
    ch = half.height;
  }
  const c = new OffscreenCanvas(Math.max(1, w), Math.max(1, h));
  const ctx = c.getContext('2d')!;
  if (flatten) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(cur, 0, 0, c.width, c.height);
  return c;
}

export function hasAlpha(c: OffscreenCanvas): boolean {
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  const step = Math.max(1, Math.floor(d.length / 4 / 400000)) * 4;
  for (let i = 3; i < d.length; i += step) if (d[i] < 250) return true;
  return false;
}

export const encodeJpeg = (c: OffscreenCanvas, q: number) => c.convertToBlob({ type: 'image/jpeg', quality: q });

async function encodeWebp(c: OffscreenCanvas, q: number): Promise<Blob | null> {
  const b = await c.convertToBlob({ type: 'image/webp', quality: q });
  return b.type === 'image/webp' ? b : null;
}

export function encodePng(c: OffscreenCanvas, colors: number): Blob {
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
  const buf = UPNG.encode([d.data.buffer as ArrayBuffer], c.width, c.height, colors);
  return new Blob([buf], { type: 'image/png' });
}

function isAnimatedGif(bytes: Uint8Array): boolean {
  let frames = 0;
  for (let i = 0; i < bytes.length - 3; i++) {
    if (bytes[i] === 0x21 && bytes[i + 1] === 0xf9 && bytes[i + 2] === 0x04) {
      if (++frames > 1) return true;
    }
  }
  return false;
}

type Fmt = 'jpeg' | 'png' | 'webp';
const EXT: Record<Fmt, string> = { jpeg: 'jpg', png: 'png', webp: 'webp' };

export async function compressImage(file: Blob & { name?: string }, opts: EngineOptions, progress: Progress): Promise<EngineResult> {
  const name = file.name ?? 'image';
  const label = (opts.label ?? '').toUpperCase();
  progress(0.04, 'read');
  if (label === 'GIF' && isAnimatedGif(new Uint8Array(await file.arrayBuffer()))) {
    return { blob: file, name, kept: true, notes: ['animatedGif'] };
  }
  const bmp = await decode(file);
  progress(0.15, 'analyze');
  const P = PRESET[opts.level];
  const W = bmp.width;
  const H = bmp.height;
  let scale = Math.min(1, P.max / Math.max(W, H));

  const probe = drawScaled(bmp, Math.min(W, 512), Math.round(Math.min(W, 512) * (H / W)));
  const alpha = hasAlpha(probe);

  let fmt: Fmt;
  if (opts.out === 'jpg') fmt = 'jpeg';
  else if (opts.out === 'png') fmt = 'png';
  else if (alpha) fmt = 'png';
  else if (label === 'WEBP') fmt = 'webp';
  else if (label === 'PNG' || label === 'GIF' || label === 'BMP') fmt = 'png';
  else fmt = 'jpeg';

  const render = (s: number) => drawScaled(bmp, Math.round(W * s), Math.round(H * s), fmt === 'jpeg');

  const encode = async (c: OffscreenCanvas, f: Fmt, q: number, colors: number): Promise<Blob> => {
    if (f === 'jpeg') return encodeJpeg(c, q);
    if (f === 'webp') return (await encodeWebp(c, q)) ?? (alpha ? encodePng(c, colors || 256) : encodeJpeg(c, q));
    return encodePng(c, colors);
  };

  const notes: EngineResult['notes'] = [];
  let best: Blob;
  let missed = false;

  if (!opts.target) {
    progress(0.3, 'encode');
    const c = render(scale);
    best = await encode(c, fmt, P.q, P.colors);
    // A photo saved as PNG: JPEG is usually far smaller. Switch if it halves the size and no PNG was requested.
    if (fmt === 'png' && !alpha && opts.out !== 'png') {
      progress(0.7, 'encode');
      const j = await encodeJpeg(render(scale), P.q);
      if (j.size < best.size * 0.5) {
        best = j;
        fmt = 'jpeg';
      }
    }
  } else {
    const target = opts.target;
    let found: Blob | null = null;
    let smallest: Blob | null = null;
    for (let round = 0; round < 7 && !found; round++) {
      const c = render(scale);
      if (fmt === 'png') {
        for (const colors of [256, 128, 64, 32, 16]) {
          const b = encodePng(c, colors);
          if (!smallest || b.size < smallest.size) smallest = b;
          if (b.size <= target) {
            found = b;
            break;
          }
        }
        if (!found && !alpha) fmt = 'jpeg';
      } else {
        let lo = 0.3;
        let hi = 0.92;
        const atLow = await encode(c, fmt, lo, 0);
        if (!smallest || atLow.size < smallest.size) smallest = atLow;
        if (atLow.size <= target) {
          found = atLow;
          for (let i = 0; i < 6; i++) {
            const q = (lo + hi) / 2;
            const b = await encode(c, fmt, q, 0);
            if (b.size <= target) {
              found = b;
              lo = q;
            } else hi = q;
            progress(0.25 + (round * 6 + i) / 48, 'encode');
          }
        }
      }
      if (!found) {
        const last = smallest!.size;
        scale *= Math.max(0.35, Math.min(0.9, Math.sqrt(target / last) * 0.92));
        if (W * scale < 16 || H * scale < 16) break;
      }
      progress(Math.min(0.9, 0.3 + round * 0.1), 'encode');
    }
    best = found ?? smallest!;
    missed = !found;
  }
  progress(0.96, 'pack');

  const changedFormat = (fmt === 'jpeg' && label !== 'JPG') || (fmt === 'png' && label !== 'PNG') || (fmt === 'webp' && label !== 'WEBP');
  const forced = !!opts.out && changedFormat;
  if (best.size >= file.size && !forced && (!opts.target || file.size <= opts.target)) {
    return { blob: file, name, kept: true, notes: [] };
  }
  if (opts.target && file.size <= opts.target && best.size >= file.size) {
    return { blob: file, name, kept: true, notes: [] };
  }
  if (changedFormat) notes.push('outputNote');
  return { blob: best, name: `${baseName(name)}.${EXT[fmt]}`, notes, format: EXT[fmt].toUpperCase(), targetMissed: missed };
}
