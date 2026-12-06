/**
 * The animated compression view: a block of "bytes" pressed between two plates
 * while the engine runs, then the block shrinks to the real result while the
 * size counts down, before/after bars animate and a saving badge pops.
 */
import { icon } from '../../site/icons.ts';
import { splitBytes } from '../../site/format.ts';
import { bytes, cfg, h, num, pctStr, t } from '../config.ts';
import { compressFile, type Job } from '../engines/client.ts';
import { EngineError, type EngineId, type EngineOptions, type EngineResult, type Stage } from '../engines/types.ts';
import { byteStream, confetti, tween, wait } from './anim.ts';
import { downloadLink, notice } from './fileCard.ts';

const STAGE: Record<Stage, Parameters<typeof t>[0]> = { read: 'stageRead', analyze: 'stageAnalyze', encode: 'stageEncode', pack: 'stagePack' };

export function sizeText(n: number): string {
  const s = splitBytes(n, cfg.lang);
  return `${num(s.value, s.digits)} ${s.unit}`;
}

/** Counts a size label from a to b, keeping the unit readable on the way. */
export function countBytes(el: HTMLElement, from: number, to: number, ms = 1100) {
  return tween(from, to, ms, (v) => (el.textContent = sizeText(Math.max(0, v))));
}

export interface CompressRun {
  result: EngineResult | null;
  el: HTMLElement;
  cancel: () => void;
}

export function errorText(e: unknown, kindsLabel?: string): string {
  if (e instanceof EngineError) {
    if (e.code === 'encrypted') return t('errEncrypted');
    if (e.code === 'cantDecode') return t('cantDecode');
    if (e.code === 'noVideoEncoder') return t('errVideo');
    if (e.message === 'canceled') return t('cancel');
  }
  void kindsLabel;
  return t('errGeneric', { msg: (e as Error)?.message ?? String(e) });
}

/**
 * Renders the press into `host` and runs the engine. Resolves when done.
 * `files` has one entry except for the ZIP engine.
 */
export function runCompression(host: HTMLElement, engine: EngineId, files: File[], opts: EngineOptions, color: string, onDone?: (r: EngineResult | null) => void): CompressRun {
  const before = files.reduce((s, f) => s + f.size, 0);
  const wrap = h('div.compress');
  const press = h('div.press.is-running');
  press.style.setProperty('--block', color);
  const block = h('div.press__block');
  const label = h('span.press__label', null, sizeText(before));
  block.append(label);
  press.append(h('div.press__plate.press__plate--l'), block, h('div.press__plate.press__plate--r'));
  const stageEl = h('span', null, t('stageRead'));
  const bar = h('span');
  const pctEl = h('span.progress__pct', null, pctStr(0));
  let job: Job | null = null;
  const cancelBtn = h('button.btn.btn--ghost.btn--sm', { type: 'button', onclick: () => job?.cancel() }, t('cancel'));
  const prog = h('div.progress', null, stageEl, h('div.progress__bar', null, bar), pctEl, cancelBtn);
  wrap.append(press, prog);
  host.append(wrap);

  const stop = byteStream(press, () => block.getBoundingClientRect(), color === 'var(--fmt-other)' ? undefined : undefined);
  let shown = 0;
  const setProgress = (p: number, stage?: Stage) => {
    shown = Math.max(shown, Math.min(1, p));
    press.style.setProperty('--w', String(1 - 0.2 * shown));
    bar.style.width = `${shown * 100}%`;
    pctEl.textContent = pctStr(Math.round(shown * 100));
    if (stage) stageEl.textContent = t(STAGE[stage]);
  };

  const run: CompressRun = { result: null, el: wrap, cancel: () => job?.cancel() };

  compressFile(engine, files, opts, setProgress, (j) => (job = j))
    .then(async (r) => {
      run.result = r;
      stop();
      setProgress(1, 'pack');
      await finish(wrap, press, block, label, prog, before, r, opts);
      onDone?.(r);
    })
    .catch((e) => {
      stop();
      press.remove();
      prog.remove();
      wrap.append(notice('error', errorText(e)));
      onDone?.(null);
    });
  return run;
}

async function finish(wrap: HTMLElement, press: HTMLElement, block: HTMLElement, label: HTMLElement, prog: HTMLElement, before: number, r: EngineResult, opts: EngineOptions) {
  const after = r.blob.size;
  const ratio = Math.max(0.06, Math.min(1, after / before));
  prog.querySelector('button')?.remove();
  prog.querySelector('span')!.textContent = t('stageDone');
  press.classList.remove('is-running');
  await wait(120);
  press.classList.add('is-done');
  if (r.kept) {
    press.style.setProperty('--w', '1');
    block.animate([{ transform: 'translateX(-50%) rotate(0)' }, { transform: 'translateX(-50%) rotate(-2deg)' }, { transform: 'translateX(-50%) rotate(2deg)' }, { transform: 'translateX(-50%) rotate(0)' }], { duration: 420 });
  } else {
    press.style.setProperty('--w', String(ratio));
    if (ratio < 0.3) {
      // Too narrow for the text: show the size beside the right plate instead.
      press.classList.add('is-tiny');
      press.append(label);
    }
  }
  const counting = countBytes(label, before, after);

  // Before/after bars
  const afterBar = h('div.ba__bar.ba__bar--after');
  const ba = h(
    'div.ba',
    null,
    h('span.ba__label', null, t('before')),
    h('div.ba__track', null, h('div.ba__bar')),
    h('span.ba__val', null, bytes(before)),
    h('span.ba__label', null, t('after')),
    h('div.ba__track', null, afterBar),
    h('span.ba__val', null, bytes(after)),
  );
  wrap.append(ba);
  requestAnimationFrame(() => requestAnimationFrame(() => (afterBar.style.width = `${Math.max(1, (after / before) * 100)}%`)));

  await counting;
  prog.remove();

  const saved = before - after;
  const result = h('div.result');
  if (r.kept || saved <= 0) {
    result.append(h('span.saved.saved--neutral', null, pctStr(0)));
  } else {
    const pill = h('span.saved', { html: icon('shrink', 18) });
    const pctText = h('span', null, '');
    pill.append(pctText);
    result.append(pill, h('span.result__sub', null, t('savedBytes', { size: bytes(saved) })));
    void tween(0, (saved / before) * 100, 700, (v) => (pctText.textContent = t('saved', { pct: pctStr(Math.round(v)) })));
  }
  const dl = downloadLink(r.blob, r.name);
  result.append(dl);
  wrap.append(result);

  if (!r.kept && saved / before >= 0.25) confetti(wrap.closest('.fcard') as HTMLElement ?? wrap, dl.getBoundingClientRect());

  if (opts.target) {
    if (r.targetMissed) wrap.append(notice('warning', t('targetMissed', { size: bytes(opts.target), result: bytes(after) })));
    else wrap.append(notice('success', t('targetReached', { size: bytes(opts.target) })));
  }
  if (r.kept && !opts.target) wrap.append(notice('info', r.notes.includes('animatedGif') ? t('animatedGif') : t('kept')));
  for (const n of r.notes) {
    if (n === 'animatedGif') continue;
    wrap.append(notice('info', n === 'outputNote' ? t('outputNote', { format: r.format ?? '' }) : t(n)));
  }
  if (!r.kept && !opts.target && opts.level !== 'strong' && saved / before < 0.3) wrap.append(notice('info', t('tryStronger')));
}
