/** Office files (DOCX/PPTX/XLSX/ODF) and ZIP packing (runs in the worker). */
import { unzipSync, zipSync, type Zippable } from 'fflate';
import { decode, drawScaled, encodeJpeg, encodePng, hasAlpha } from './image.ts';
import { baseName, type EngineOptions, type EngineResult, type Level, type Progress } from './types.ts';

const PRESET: Record<Level, { max: number; q: number; colors: number }> = {
  light: { max: 2400, q: 0.84, colors: 0 },
  balanced: { max: 1920, q: 0.74, colors: 256 },
  strong: { max: 1280, q: 0.6, colors: 128 },
};

const MEDIA = /^(word\/media|ppt\/media|xl\/media|Pictures)\/[^/]+\.(jpe?g|png)$/i;

export async function compressOffice(file: File, opts: EngineOptions, progress: Progress): Promise<EngineResult> {
  progress(0.03, 'read');
  const src = new Uint8Array(await file.arrayBuffer());
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(src);
  } catch {
    return compressZip([file], opts, progress);
  }
  progress(0.1, 'analyze');
  const P = PRESET[opts.level];
  const names = Object.keys(entries);
  const media = names.filter((n) => MEDIA.test(n) && entries[n].length > 30_000);
  let done = 0;
  for (const n of media) {
    progress(0.12 + (done++ / Math.max(1, media.length)) * 0.75, 'encode');
    const data = entries[n];
    const isPng = /\.png$/i.test(n);
    try {
      const bmp = await decode(new Blob([data as BlobPart], { type: isPng ? 'image/png' : 'image/jpeg' }));
      const scale = Math.min(1, P.max / Math.max(bmp.width, bmp.height));
      const c = drawScaled(bmp, Math.round(bmp.width * scale), Math.round(bmp.height * scale), !isPng);
      bmp.close();
      let out: Blob;
      if (isPng) out = hasAlpha(c) || P.colors ? encodePng(c, P.colors) : encodePng(c, 0);
      else out = await encodeJpeg(c, P.q);
      const bytes = new Uint8Array(await out.arrayBuffer());
      if (bytes.length < data.length * 0.92) entries[n] = bytes;
    } catch {
      /* keep original image */
    }
  }
  progress(0.9, 'pack');
  const zippable: Zippable = {};
  if (entries.mimetype) zippable.mimetype = [entries.mimetype, { level: 0 }];
  for (const n of names) if (n !== 'mimetype') zippable[n] = [entries[n], { level: 9 }];
  const out = zipSync(zippable);
  progress(0.99, 'pack');
  if (out.length >= file.size) return { blob: file, name: file.name, kept: true, notes: [] };
  return { blob: new Blob([out as BlobPart], { type: file.type || 'application/octet-stream' }), name: file.name, notes: [] };
}

export async function compressZip(files: File[], opts: EngineOptions, progress: Progress): Promise<EngineResult> {
  progress(0.05, 'read');
  const z: Zippable = {};
  let total = 0;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    let name = f.name;
    let k = 1;
    while (name in z) name = `${baseName(f.name)} (${++k})${f.name.slice(baseName(f.name).length)}`;
    z[name] = [new Uint8Array(await f.arrayBuffer()), { level: 9, mtime: f.lastModified || Date.now() }];
    total += f.size;
    progress(0.05 + ((i + 1) / files.length) * 0.4, 'read');
  }
  progress(0.5, 'pack');
  const out = zipSync(z);
  progress(0.99, 'pack');
  const name = files.length === 1 ? `${baseName(files[0].name)}.zip` : 'files.zip';
  if (files.length === 1 && out.length >= total && !opts.target) return { blob: files[0], name: files[0].name, kept: true, notes: [] };
  return { blob: new Blob([out as BlobPart], { type: 'application/zip' }), name, notes: files.length === 1 ? ['zipNote'] : [], format: 'ZIP' };
}
