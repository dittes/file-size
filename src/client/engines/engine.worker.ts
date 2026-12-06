/// <reference lib="webworker" />
import type { Running } from './media.ts';
import { EngineError, type EngineId, type EngineOptions, type EngineResult, type Stage } from './types.ts';

export type WorkerRequest = { type: 'run'; id: number; engine: EngineId; files: File[]; opts: EngineOptions } | { type: 'cancel'; id: number };
export type WorkerResponse =
  | { type: 'progress'; id: number; p: number; stage?: Stage }
  | { type: 'done'; id: number; result: EngineResult }
  | { type: 'error'; id: number; code: string; message: string };

const running = new Map<number, Running>();
const post = (m: WorkerResponse) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m);

self.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  const msg = e.data;
  if (msg.type === 'cancel') {
    await running.get(msg.id)?.cancel?.().catch(() => {});
    return;
  }
  const { id, engine, files, opts } = msg;
  const r: Running = {};
  running.set(id, r);
  let last = 0;
  const progress = (p: number, stage?: Stage) => {
    const now = performance.now();
    if (now - last < 60 && p < 0.99) return;
    last = now;
    post({ type: 'progress', id, p, stage });
  };
  try {
    let result: EngineResult;
    const f = files[0];
    switch (engine) {
      case 'image':
        result = await (await import('./image.ts')).compressImage(f, opts, progress);
        break;
      case 'pdf':
        result = await (await import('./pdf.ts')).compressPdf(f, opts, progress);
        break;
      case 'video':
        result = await (await import('./media.ts')).compressVideo(f, opts, progress, r);
        break;
      case 'audio':
        result = await (await import('./media.ts')).compressAudio(f, opts, progress, r);
        break;
      case 'office':
        result = await (await import('./office.ts')).compressOffice(f, opts, progress);
        break;
      default:
        result = await (await import('./office.ts')).compressZip(files, opts, progress);
    }
    post({ type: 'done', id, result });
  } catch (err) {
    const code = err instanceof EngineError ? err.code : (err as Error)?.name === 'ConversionCanceledError' ? 'canceled' : 'generic';
    post({ type: 'error', id, code, message: (err as Error)?.message ?? String(err) });
  } finally {
    running.delete(id);
  }
};
