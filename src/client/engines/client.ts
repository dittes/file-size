/** Main-thread side of the engine worker. */
import type { WorkerRequest, WorkerResponse } from './engine.worker.ts';
import { EngineError, type EngineId, type EngineOptions, type EngineResult, type Progress } from './types.ts';

let worker: Worker | null = null;
let nextId = 1;
const jobs = new Map<number, { resolve: (r: EngineResult) => void; reject: (e: Error) => void; progress: Progress }>();

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL('./engine.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
    const m = e.data;
    const job = jobs.get(m.id);
    if (!job) return;
    if (m.type === 'progress') job.progress(m.p, m.stage);
    else if (m.type === 'done') {
      jobs.delete(m.id);
      job.resolve(m.result);
    } else {
      jobs.delete(m.id);
      job.reject(new EngineError((m.code as EngineError['code']) ?? 'generic', m.message));
    }
  };
  worker.onerror = (e) => {
    for (const [id, j] of jobs) {
      j.reject(new EngineError('generic', e.message || 'Worker failed'));
      jobs.delete(id);
    }
    worker = null;
  };
  return worker;
}

export interface Job {
  promise: Promise<EngineResult>;
  cancel: () => void;
}

export function runEngine(engine: EngineId, files: File[], opts: EngineOptions, progress: Progress): Job {
  const id = nextId++;
  const w = getWorker();
  const promise = new Promise<EngineResult>((resolve, reject) => {
    jobs.set(id, { resolve, reject, progress });
    w.postMessage({ type: 'run', id, engine, files, opts } satisfies WorkerRequest);
  });
  return {
    promise,
    cancel: () => {
      w.postMessage({ type: 'cancel', id } satisfies WorkerRequest);
      const j = jobs.get(id);
      if (j && engine !== 'video' && engine !== 'audio') {
        // Non-media engines cannot be interrupted: restart the worker.
        w.terminate();
        worker = null;
        for (const [jid, job] of jobs) {
          job.reject(new EngineError('generic', 'canceled'));
          jobs.delete(jid);
        }
      }
    },
  };
}

/**
 * Compress a single file, including the PDF raster fallback that needs a
 * real canvas and pdf.js on the main thread.
 */
export async function compressFile(engine: EngineId, files: File[], opts: EngineOptions, progress: Progress, onJob: (j: Job) => void): Promise<EngineResult> {
  const job = runEngine(engine, files, opts, (p, s) => progress(engine === 'pdf' && opts.target ? p * 0.6 : p, s));
  onJob(job);
  const r = await job.promise;
  if (engine === 'pdf' && r.needsRaster && opts.target) {
    const { rasterizePdf } = await import('./pdfRaster.ts');
    return rasterizePdf(files[0], opts.target, r, (p, s) => progress(0.6 + p * 0.4, s));
  }
  return r;
}
