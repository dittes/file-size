/**
 * PDF compression: recompress the images inside the PDF (runs in the worker).
 * Text, fonts and vector graphics are untouched, so the PDF stays searchable.
 */
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef, EncryptedPDFError } from 'pdf-lib';
import { unzlibSync } from 'fflate';
import { decode, drawScaled, encodeJpeg } from './image.ts';
import { EngineError, type EngineOptions, type EngineResult, type Level, type Progress } from './types.ts';

const PRESET: Record<Level, { max: number; q: number }> = {
  light: { max: 2400, q: 0.82 },
  balanced: { max: 1600, q: 0.7 },
  strong: { max: 1100, q: 0.55 },
};

const N = (s: string) => PDFName.of(s);

function num(dict: PDFDict, key: string): number | undefined {
  const v = dict.lookup(N(key));
  return v instanceof PDFNumber ? v.asNumber() : undefined;
}

/** Number of colour components for a colour space, or 0 if unsupported. */
function components(dict: PDFDict, doc: PDFDocument): number {
  let cs = dict.lookup(N('ColorSpace'));
  if (cs instanceof PDFName) {
    const n = cs.asString();
    return n === '/DeviceRGB' ? 3 : n === '/DeviceGray' ? 1 : 0;
  }
  if (cs instanceof PDFArray && cs.size() >= 2) {
    const kind = cs.lookup(0);
    if (kind instanceof PDFName && kind.asString() === '/ICCBased') {
      const s = cs.lookup(1);
      const d = s instanceof PDFRawStream ? s.dict : (doc.context.lookup(cs.get(1)) as PDFRawStream | undefined)?.dict;
      const n = d ? num(d, 'N') : undefined;
      return n === 3 || n === 1 ? n : 0;
    }
  }
  return 0;
}

function filters(dict: PDFDict): string[] {
  const f = dict.lookup(N('Filter'));
  if (f instanceof PDFName) return [f.asString()];
  if (f instanceof PDFArray) return f.asArray().map((x) => (x instanceof PDFName ? x.asString() : '?'));
  return [];
}

function paeth(a: number, b: number, c: number) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function unpredict(data: Uint8Array, cols: number, colors: number): Uint8Array {
  const rowLen = cols * colors;
  const rows = Math.floor(data.length / (rowLen + 1));
  const out = new Uint8Array(rows * rowLen);
  let prev = new Uint8Array(rowLen);
  for (let r = 0; r < rows; r++) {
    const f = data[r * (rowLen + 1)];
    const src = r * (rowLen + 1) + 1;
    const dst = r * rowLen;
    for (let i = 0; i < rowLen; i++) {
      const x = data[src + i];
      const a = i >= colors ? out[dst + i - colors] : 0;
      const b = prev[i];
      const c = i >= colors ? prev[i - colors] : 0;
      out[dst + i] = (f === 1 ? x + a : f === 2 ? x + b : f === 3 ? x + ((a + b) >> 1) : f === 4 ? x + paeth(a, b, c) : x) & 255;
    }
    prev = out.subarray(dst, dst + rowLen);
  }
  return out;
}

async function bitmapFromRaw(raw: Uint8Array, w: number, h: number, colors: number): Promise<ImageBitmap | null> {
  if (raw.length < w * h * colors) return null;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0, j = 0; i < w * h; i++, j += colors) {
    const o = i * 4;
    if (colors === 1) rgba[o] = rgba[o + 1] = rgba[o + 2] = raw[j];
    else {
      rgba[o] = raw[j];
      rgba[o + 1] = raw[j + 1];
      rgba[o + 2] = raw[j + 2];
    }
    rgba[o + 3] = 255;
  }
  return createImageBitmap(new ImageData(rgba, w, h));
}

interface Candidate {
  ref: PDFRef;
  stream: PDFRawStream;
}

async function recompressImages(doc: PDFDocument, level: Level, progress: (p: number) => void): Promise<number> {
  const P = PRESET[level];
  const ctx = doc.context;
  const masks = new Set<string>();
  const cands: Candidate[] = [];
  for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const d = obj.dict;
    const sm = d.get(N('SMask'));
    if (sm instanceof PDFRef) masks.add(sm.toString());
    const mk = d.get(N('Mask'));
    if (mk instanceof PDFRef) masks.add(mk.toString());
    if (d.lookup(N('Subtype')) === N('Image')) cands.push({ ref, stream: obj });
  }

  let changed = 0;
  let i = 0;
  for (const { ref, stream } of cands) {
    progress(++i / Math.max(1, cands.length));
    if (masks.has(ref.toString())) continue;
    const d = stream.dict;
    const contents = stream.getContents();
    if (contents.length < 12000) continue;
    if (d.lookup(N('ImageMask'))) continue;
    if (d.lookup(N('Decode'))) continue;
    const w = num(d, 'Width');
    const h = num(d, 'Height');
    const bpc = num(d, 'BitsPerComponent');
    if (!w || !h) continue;
    const colors = components(d, doc);
    if (!colors) continue;
    const f = filters(d);

    let bmp: ImageBitmap | null = null;
    try {
      if (f.length === 1 && f[0] === '/DCTDecode') {
        bmp = await decode(new Blob([contents as BlobPart], { type: 'image/jpeg' }));
      } else if (f.length === 1 && f[0] === '/FlateDecode' && bpc === 8) {
        // Only photo-like images: flate is efficient for charts and line art.
        if (contents.length / (w * h) < 0.6) continue;
        let raw: Uint8Array = unzlibSync(contents);
        const parms = d.lookup(N('DecodeParms'));
        if (parms instanceof PDFDict) {
          const pred = num(parms, 'Predictor') ?? 1;
          if (pred >= 10) raw = unpredict(raw, num(parms, 'Columns') ?? w, colors);
          else if (pred !== 1) continue;
        }
        bmp = await bitmapFromRaw(raw, w, h, colors);
      }
    } catch {
      bmp = null;
    }
    if (!bmp) continue;

    const scale = Math.min(1, P.max / Math.max(w, h));
    const nw = Math.max(1, Math.round(w * scale));
    const nh = Math.max(1, Math.round(h * scale));
    const jpg = new Uint8Array(await (await encodeJpeg(drawScaled(bmp, nw, nh, true), P.q)).arrayBuffer());
    bmp.close();
    if (jpg.length >= contents.length * 0.9) continue;

    const entries: Record<string, unknown> = {
      Type: 'XObject',
      Subtype: 'Image',
      Width: nw,
      Height: nh,
      ColorSpace: 'DeviceRGB',
      BitsPerComponent: 8,
      Filter: 'DCTDecode',
      Length: jpg.length,
    };
    const smask = d.get(N('SMask'));
    if (smask) entries.SMask = smask;
    const mask = d.get(N('Mask'));
    if (mask instanceof PDFRef) entries.Mask = mask;
    const dict = ctx.obj(entries as never) as unknown as PDFDict;
    ctx.assign(ref, PDFRawStream.of(dict, jpg));
    changed++;
  }
  return changed;
}

export async function compressPdf(file: File, opts: EngineOptions, progress: Progress): Promise<EngineResult> {
  progress(0.03, 'read');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const levels: Level[] = opts.target ? (['balanced', 'strong'] as Level[]).filter((l) => l !== 'balanced' || opts.level !== 'strong') : [opts.level];
  if (opts.target && file.size <= opts.target) return { blob: file, name: file.name, kept: true, notes: [] };

  let best: Blob | null = null;
  for (let li = 0; li < levels.length; li++) {
    let doc: PDFDocument;
    try {
      progress(0.06 + li * 0.45, 'analyze');
      doc = await PDFDocument.load(bytes, { updateMetadata: false });
    } catch (e) {
      if (e instanceof EncryptedPDFError) throw new EngineError('encrypted');
      throw new EngineError('generic', (e as Error).message);
    }
    const span = 0.8 / levels.length;
    await recompressImages(doc, levels[li], (p) => progress(0.1 + li * span + p * span * 0.85, 'encode'));
    progress(0.1 + (li + 0.9) * span, 'pack');
    const out = await doc.save({ useObjectStreams: true, addDefaultPage: false });
    const blob = new Blob([out as BlobPart], { type: 'application/pdf' });
    if (!best || blob.size < best.size) best = blob;
    if (!opts.target || blob.size <= opts.target) break;
  }
  progress(0.98, 'pack');
  if (!best || best.size >= file.size) {
    if (opts.target && file.size > opts.target) return { blob: file, name: file.name, notes: [], needsRaster: true };
    return { blob: file, name: file.name, kept: true, notes: [] };
  }
  if (opts.target && best.size > opts.target) return { blob: best, name: file.name, notes: [], needsRaster: true };
  return { blob: best, name: file.name, notes: [] };
}
