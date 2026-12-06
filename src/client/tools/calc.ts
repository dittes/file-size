import { CODEC_FACTOR, IMAGE_BPP, RESOLUTIONS, SPEEDS_MBPS } from '../../site/data.ts';
import { formatDuration } from '../../site/format.ts';
import { bytes, cfg, h, num, t } from '../config.ts';
import { tween } from '../ui/anim.ts';
import { sizeText } from '../ui/compressCard.ts';

type Ctl = HTMLInputElement | HTMLSelectElement;

let uid = 0;
function field(label: string, control: Ctl | HTMLElement, cls = ''): HTMLElement {
  const id = `f${++uid}`;
  if (control instanceof HTMLInputElement || control instanceof HTMLSelectElement) control.id = id;
  return h(`div.field${cls ? '.' + cls : ''}` as 'div', null, h('label', { for: control instanceof HTMLElement && control.id ? id : undefined }, label), control);
}
/** A number in the page language without grouping, so it can be edited and parsed back. */
const plain = (n: number, digits = 1) => n.toLocaleString(cfg.lang, { maximumFractionDigits: digits, useGrouping: false });
/** Text input for numbers: type=number would show the browser's own decimal mark, not the page's. */
const numInput = (value: number, attrs: Record<string, string> = {}) => h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', value: plain(value, 3), ...attrs }) as HTMLInputElement;
const select = (opts: Array<[string, string]>, value: string) => {
  const s = h('select', null, ...opts.map(([v, l]) => h('option', { value: v }, l))) as HTMLSelectElement;
  s.value = value;
  return s;
};
const val = (el: Ctl) => {
  const v = parseFloat(String(el.value).replace(',', '.'));
  return Number.isFinite(v) ? v : 0;
};

function timeField(hh: number, mm: number, ss: number) {
  const H = numInput(hh, { 'aria-label': t('hours') });
  const M = numInput(mm, { 'aria-label': t('minutes') });
  const S = numInput(ss, { 'aria-label': t('seconds') });
  const wrap = h('div.field.field--time', null, h('span.field__label', null, t('duration')), h('div.time', null, H, h('span.muted', null, t('hours')), M, h('span.muted', null, t('minutes')), S, h('span.muted', null, t('seconds'))));
  return { wrap, seconds: () => val(H) * 3600 + val(M) * 60 + val(S), inputs: [H, M, S] };
}

/** Result panel with an animated main number. */
function resultBox(label: string) {
  const numEl = h('div.calc-result__num', null, '–');
  const side = h('div.calc-result__side');
  const box = h('div.calc-result', { 'aria-live': 'polite' }, h('div.calc-result__main', null, h('small', null, label), numEl), side);
  let shown = 0;
  return {
    box,
    side,
    set(bytesValue: number, render: (v: number) => string = sizeText) {
      const from = shown;
      shown = bytesValue;
      numEl.classList.remove('is-bump');
      void numEl.offsetWidth;
      numEl.classList.add('is-bump');
      void tween(from, bytesValue, 500, (v) => (numEl.textContent = render(v)));
    },
    setSide(items: Array<[string, string]>) {
      side.replaceChildren(...items.map(([k, v]) => h('span', null, `${k}: `, h('b', null, v))));
    },
  };
}

function wire(form: HTMLElement, fn: () => void) {
  form.addEventListener('input', fn);
  form.addEventListener('change', fn);
  fn();
}

/* ------------------------------------------------------------------ video */
function videoCalc(root: HTMLElement) {
  const res = select(RESOLUTIONS.map((r) => [r.id, `${r.id} (${r.w}×${r.h})`]), '1080p');
  const fps = select(['24', '25', '30', '50', '60'].map((f) => [f, `${f} fps`]), '30');
  const codec = select(
    [
      ['h264', 'H.264 / AVC'],
      ['h265', 'H.265 / HEVC'],
      ['vp9', 'VP9'],
      ['av1', 'AV1'],
      ['prores', 'ProRes 422'],
    ],
    'h264',
  );
  const quality = select(
    [
      ['0.07', t('qLow')],
      ['0.13', t('qMedium')],
      ['0.2', t('qHigh')],
    ],
    '0.13',
  );
  const bitrate = numInput(8, { 'aria-describedby': 'br-hint' });
  const audio = numInput(128);
  const time = timeField(0, 10, 0);
  const form = h('div.form-grid', null, field(t('resolution'), res), field(t('fps'), fps), field(t('codec'), codec), field(t('quality'), quality), field(t('bitrateMbps'), bitrate), field(t('audioKbps'), audio), time.wrap);
  const out = resultBox(t('estimate'));
  root.replaceChildren(form, out.box);

  let manual = false;
  bitrate.addEventListener('input', () => (manual = true));
  for (const el of [res, fps, codec, quality]) el.addEventListener('change', () => (manual = false));

  wire(form, () => {
    const r = RESOLUTIONS.find((x) => x.id === res.value)!;
    if (!manual) {
      const bps = r.w * r.h * 30 * Math.pow(val(fps) / 30, 0.75) * Number(quality.value) * (CODEC_FACTOR[codec.value] ?? 1);
      bitrate.value = plain(bps / 1e6, bps > 1e7 ? 0 : 1);
    }
    const total = val(bitrate) * 1e6 + val(audio) * 1000;
    const secs = time.seconds();
    const size = ((total * secs) / 8) * 1.01;
    out.set(size);
    out.setSide([
      [t('perMinute'), bytes((total * 60 * 1.01) / 8)],
      [t('perHour'), bytes((total * 3600 * 1.01) / 8)],
      [t('bitrate'), `${num(total / 1e6, 1)} Mbit/s`],
    ]);
  });
}

/* ------------------------------------------------------------------ audio */
function audioCalc(root: HTMLElement) {
  const fmt = select(
    [
      ['wav', 'WAV / PCM'],
      ['flac', 'FLAC'],
      ['mp3', 'MP3'],
      ['aac', 'AAC / M4A'],
      ['opus', 'Opus'],
    ],
    'mp3',
  );
  const rate = select(['22050', '44100', '48000', '96000'].map((r) => [r, `${num(Number(r) / 1000, 2)} kHz`]), '44100');
  const depth = select(['16', '24', '32'].map((d) => [d, `${d} bit`]), '16');
  const ch = select(
    [
      ['1', t('mono')],
      ['2', t('stereo')],
      ['6', '5.1'],
    ],
    '2',
  );
  const br = select(['32', '64', '96', '128', '160', '192', '256', '320'].map((b) => [b, `${b} kbit/s`]), '128');
  const time = timeField(0, 3, 30);
  const fRate = field(t('sampleRate'), rate);
  const fDepth = field(t('bitDepth'), depth);
  const fBr = field(t('bitrate'), br);
  const form = h('div.form-grid', null, field(t('format'), fmt), fRate, fDepth, field(t('channels'), ch), fBr, time.wrap);
  const out = resultBox(t('estimate'));
  root.replaceChildren(form, out.box);
  wire(form, () => {
    const lossless = fmt.value === 'wav' || fmt.value === 'flac';
    fDepth.hidden = !lossless;
    fBr.hidden = lossless;
    const pcm = val(rate) * val(depth) * val(ch);
    const bps = fmt.value === 'wav' ? pcm : fmt.value === 'flac' ? pcm * 0.56 : val(br) * 1000 * (val(ch) > 2 ? 2 : 1);
    const secs = time.seconds();
    out.set((bps * secs) / 8 + (fmt.value === 'wav' ? 44 : 0));
    out.setSide([
      [t('perMinute'), bytes((bps * 60) / 8)],
      [t('bitrate'), `${num(bps / 1000)} kbit/s`],
    ]);
  });
}

/* ------------------------------------------------------------------ image */
function imageCalc(root: HTMLElement) {
  const w = numInput(4032);
  const hh = numInput(3024);
  const depth = select(
    [
      ['24', '8 bit RGB (24 bit)'],
      ['32', '8 bit RGBA (32 bit)'],
      ['48', '16 bit RGB (48 bit)'],
      ['8', `${t('grayscale')} (8 bit)`],
    ],
    '24',
  );
  const dpi = numInput(300);
  const form = h('div.form-grid', null, field(t('width'), w), field(t('height'), hh), field(t('bitDepth'), depth), field(t('dpi'), dpi));
  const out = resultBox(t('uncompressed'));
  const tbody = h('tbody');
  const table = h('div.table-wrap.calc-table', null, h('table.table', null, h('thead', null, h('tr', null, h('th', null, t('format')), h('th', null, t('estimated')))), tbody));
  root.replaceChildren(form, out.box, table);
  wire(form, () => {
    const px = val(w) * val(hh);
    const raw = (px * val(depth)) / 8;
    out.set(raw);
    const inW = val(w) / Math.max(1, val(dpi));
    const inH = val(hh) / Math.max(1, val(dpi));
    out.setSide([
      [t('pixelsTotal'), `${num(px / 1e6, 1)} MP`],
      [t('printSize'), `${num(inW * 2.54, 1)} × ${num(inH * 2.54, 1)} cm (${num(inW, 1)} × ${num(inH, 1)} in)`],
    ]);
    const max = px * 3;
    tbody.replaceChildren(
      ...IMAGE_BPP.map((f) => {
        const lo = f.low * px;
        const hi = f.high * px;
        const barW = Math.max(2, Math.round((hi / max) * 160));
        const bar = h('span.calc-bar');
        bar.style.width = `${barW}px`;
        return h('tr', null, h('th', null, cfg.imageFormats[f.id as keyof typeof cfg.imageFormats] ?? f.id), h('td', null, bar, lo === hi ? bytes(lo) : `${bytes(lo)} – ${bytes(hi)}`));
      }),
    );
  });
}

/* --------------------------------------------------------------- download */
function downloadCalc(root: HTMLElement) {
  const size = numInput(4);
  const sizeUnit = select(
    [
      ['1e3', 'KB'],
      ['1e6', 'MB'],
      ['1e9', 'GB'],
      ['1e12', 'TB'],
    ],
    '1e9',
  );
  const speed = numInput(100);
  const speedUnit = select(
    [
      ['1e6', 'Mbit/s'],
      ['1e9', 'Gbit/s'],
    ],
    '1e6',
  );
  const form = h(
    'div.form-grid',
    null,
    h('div.field', null, h('span.field__label', null, t('size')), h('div.field__row', null, size, sizeUnit)),
    h('div.field', null, h('span.field__label', null, t('speed')), h('div.field__row', null, speed, speedUnit)),
  );
  size.setAttribute('aria-label', t('size'));
  speed.setAttribute('aria-label', t('speed'));
  const out = resultBox(t('time'));
  const tbody = h('tbody');
  const table = h('div.table-wrap.calc-table', null, h('table.table', null, h('thead', null, h('tr', null, h('th', null, t('speed')), h('th', null, t('time')))), tbody));
  root.replaceChildren(form, out.box, table);
  wire(form, () => {
    const b = val(size) * Number(sizeUnit.value);
    const bps = val(speed) * Number(speedUnit.value);
    const secs = bps > 0 ? (b * 8) / bps : 0;
    out.set(secs, (v) => formatDuration(v, cfg.lang));
    out.setSide([['~85 %', formatDuration(secs / 0.85, cfg.lang)], [t('size'), bytes(b)]]);
    tbody.replaceChildren(...SPEEDS_MBPS.map((s) => h('tr', null, h('th', null, s >= 1000 ? `${s / 1000} Gbit/s` : `${s} Mbit/s`), h('td', null, formatDuration((b * 8) / (s * 1e6), cfg.lang)))));
  });
}

export function mountCalc(root: HTMLElement, which: string) {
  if (which === 'calc-audio') audioCalc(root);
  else if (which === 'calc-image') imageCalc(root);
  else if (which === 'calc-download') downloadCalc(root);
  else videoCalc(root);
}
