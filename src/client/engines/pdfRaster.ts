/**
 * Last resort for PDF target sizes: render every page to a JPEG and build a
 * new PDF from those images, lowering resolution until the target is met.
 */
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument } from 'pdf-lib';
import type { EngineResult, Progress } from './types.ts';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const STEPS: Array<[number, number]> = [
  [150, 0.72],
  [120, 0.62],
  [100, 0.55],
  [85, 0.48],
  [72, 0.42],
  [60, 0.36],
];

export async function rasterizePdf(file: File, target: number, prev: EngineResult, progress: Progress): Promise<EngineResult> {
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data, cMapUrl: '/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/vendor/pdfjs/standard_fonts/'});
  const pdf = await task.promise;
  let best: Blob = prev.blob;
  try {
    for (let s = 0; s < STEPS.length; s++) {
      const [dpi, q] = STEPS[s];
      const out = await PDFDocument.create();
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const vp1 = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: dpi / 72 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(vp.width);
        canvas.height = Math.ceil(vp.height);
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
        const jpg = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/jpeg', q));
        const img = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
        const pg = out.addPage([vp1.width, vp1.height]);
        pg.drawImage(img, { x: 0, y: 0, width: vp1.width, height: vp1.height });
        page.cleanup();
        progress(((s + i / pdf.numPages) / STEPS.length) * 0.95, 'encode');
      }
      const bytes = await out.save({ useObjectStreams: true });
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      if (blob.size < best.size) best = blob;
      if (blob.size <= target) {
        progress(1, 'pack');
        return { blob, name: file.name, notes: ['rasterNote'] };
      }
    }
  } finally {
    await task.destroy();
  }
  progress(1, 'pack');
  return { blob: best, name: file.name, notes: best === prev.blob ? [] : ['rasterNote'], targetMissed: true, kept: best === file };
}
