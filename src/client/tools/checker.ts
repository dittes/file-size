import { icon } from '../../site/icons.ts';
import { formatDuration, splitBytes } from '../../site/format.ts';
import { CHECKER_BADGES, PLATFORM_BY_ID, usableBytes } from '../../site/limits.ts';
import { OPEN_ONLINE_FORMATS } from '../../site/i18n.ts';
import { bytes, cfg, h, num, pctStr, t } from '../config.ts';

const range = (a: number, b: number) => pctStr(`${a}–${b}`);
import { detect, engineFor, type Detected } from '../detect.ts';
import { tween } from '../ui/anim.ts';
import { runCompression, sizeText } from '../ui/compressCard.ts';
import { wireDropzone } from '../ui/dropzone.ts';
import { fileCard } from '../ui/fileCard.ts';
import { optionsPanel } from '../ui/options.ts';

export interface Facts {
  width?: number;
  height?: number;
  duration?: number;
  pages?: number;
}

export async function gatherFacts(file: File, det: Detected): Promise<Facts> {
  const f: Facts = {};
  try {
    if (det.kind === 'image' && det.label !== 'TIFF') {
      const bmp = await createImageBitmap(file);
      f.width = bmp.width;
      f.height = bmp.height;
      bmp.close();
    } else if (det.kind === 'video' || det.kind === 'audio') {
      const url = URL.createObjectURL(file);
      const el = document.createElement(det.kind === 'video' ? 'video' : 'audio');
      el.preload = 'metadata';
      el.muted = true;
      await new Promise<void>((res) => {
        const done = () => res();
        el.addEventListener('loadedmetadata', done, { once: true });
        el.addEventListener('error', done, { once: true });
        setTimeout(done, 5000);
        el.src = url;
      });
      if (Number.isFinite(el.duration)) f.duration = el.duration;
      if (el instanceof HTMLVideoElement && el.videoWidth) {
        f.width = el.videoWidth;
        f.height = el.videoHeight;
      }
      URL.revokeObjectURL(url);
      el.removeAttribute('src');
    } else if (det.kind === 'pdf' && file.size < 60_000_000) {
      const text = new TextDecoder('latin1').decode(await file.arrayBuffer());
      const n = (text.match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length;
      if (n > 0) f.pages = n;
    }
  } catch {
    /* facts are optional */
  }
  return f;
}

const TEXTISH = new Set(['txt', 'csv', 'tsv', 'json', 'xml', 'html', 'htm', 'md', 'log', 'js', 'css', 'sql', 'yaml', 'yml', 'svg', 'srt', 'vtt', 'rtf', 'tex', 'ini']);

/** Rough saving range, or null if little can be gained. */
export function potential(file: File, det: Detected, f: Facts): string | null {
  const size = file.size;
  if (size < 20_000) return null;
  const px = f.width && f.height ? f.width * f.height : 0;
  switch (det.kind) {
    case 'image': {
      if (!px) return null;
      const bpp = (size * 8) / px;
      if (det.label === 'PNG' || det.label === 'BMP' || det.label === 'TIFF') return bpp > 8 ? range(60, 85) : bpp > 2 ? range(30, 60) : range(10, 30);
      if (det.label === 'JPG') return bpp > 3 ? range(60, 80) : bpp > 1.5 ? range(40, 60) : bpp > 0.8 ? range(20, 40) : null;
      return bpp > 2 ? range(20, 50) : null;
    }
    case 'pdf': {
      const per = f.pages ? size / f.pages : size;
      return per > 500_000 ? range(50, 90) : per > 150_000 ? range(30, 60) : size > 2_000_000 ? range(20, 60) : null;
    }
    case 'video': {
      if (!f.duration) return range(30, 80);
      const bps = (size * 8) / f.duration;
      return bps > 8e6 ? range(60, 90) : bps > 3e6 ? range(40, 70) : bps > 1.2e6 ? range(20, 40) : null;
    }
    case 'audio': {
      if (['WAV', 'FLAC', 'AIFF'].includes(det.label)) return range(75, 95);
      if (!f.duration) return null;
      const bps = (size * 8) / f.duration;
      return bps > 200_000 ? range(30, 60) : null;
    }
    case 'office':
      return size > 2_000_000 ? range(30, 80) : size > 300_000 ? range(10, 40) : null;
    case 'text':
      return range(60, 90);
    default:
      return TEXTISH.has(det.ext) ? range(60, 90) : null;
  }
}

const LOG_MIN = 3; // 1 KB
const LOG_MAX = 10; // 10 GB
const pos = (n: number) => Math.max(0, Math.min(1, (Math.log10(Math.max(1, n)) - LOG_MIN) / (LOG_MAX - LOG_MIN)));

export function meter(size: number): HTMLElement {
  const track = h('div.meter__track');
  const fill = h('div.meter__fill');
  track.append(fill);
  const ticks: Array<[string, number]> = [
    ['1 MB', 1e6],
    ['Discord', PLATFORM_BY_ID.get('discord')!.limits[0].bytes],
    ['Gmail', PLATFORM_BY_ID.get('gmail')!.limits[0].bytes],
    ['GitHub', PLATFORM_BY_ID.get('github')!.limits[1].bytes],
    ['1 GB', 1e9],
  ];
  for (const [name, b] of ticks) {
    const tick = h('div.meter__tick', null, h('span', null, name.includes(' ') ? name : `${name} ${bytes(b).replace(/[.,]0+ /, ' ')}`));
    tick.style.left = `${pos(b) * 100}%`;
    track.append(tick);
  }
  const pin = h('div.meter__pin', null, bytes(size));
  const m = h('div.meter', { 'aria-hidden': 'true' }, pin, track);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      fill.style.width = `${pos(size) * 100}%`;
      pin.style.left = `${pos(size) * 100}%`;
    }),
  );
  return m;
}

export function fitBadges(size: number): HTMLElement {
  const wrap = h('div.fits');
  CHECKER_BADGES.forEach(([id, idx], i) => {
    const p = PLATFORM_BY_ID.get(id)!;
    const e = p.limits[idx];
    const ok = size <= usableBytes(e);
    const b = h(`span.fit.fit--${ok ? 'yes' : 'no'}` as 'span', { title: `${cfg.limitLabels[e.key] ?? ''}: ${bytes(e.bytes)}`, html: icon(ok ? 'check' : 'x', 14) }, `${p.name.replace('Microsoft ', '')}`);
    b.style.setProperty('--i', String(i));
    const a = h('a', { href: cfg.links[`limit-${id}`] ?? '#', style: { textDecoration: 'none' } }, b);
    wrap.append(a);
  });
  return wrap;
}

/** Big animated size number + exact bytes + unit chips. */
export function sizeHero(size: number): HTMLElement {
  const s = splitBytes(size, cfg.lang);
  const numEl = h('span', null, '0');
  const unitEl = h('span.size-hero__unit', null, s.unit);
  const hero = h('div.size-hero', null, h('div.size-hero__num', null, numEl, unitEl), h('div.size-hero__exact', null, `${t('exact')}: ${num(size)} ${t('bytes')}`));
  void tween(0, s.value, 1000, (v) => (numEl.textContent = num(v, s.digits)));
  const ladder = h('div.unit-ladder');
  const chips = [bytes(size), bytes(size, true), `${num(size / 1000, size < 1e7 ? 1 : 0)} KB`, `${num(size / 1024, size < 1e7 ? 1 : 0)} KiB`, `${num(size * 8)} bit`];
  [...new Set(chips)].forEach((c, i) => {
    const sp = h('span', null, c);
    sp.style.setProperty('--i', String(i));
    ladder.append(sp);
  });
  const wrap = h('div', null, hero, ladder);
  return wrap;
}

function factsList(file: File, det: Detected, f: Facts): HTMLElement {
  const rows: Array<[string, string]> = [[t('type'), `${det.label}${det.mime ? ` (${det.mime})` : ''}`]];
  if (f.width && f.height) {
    rows.push([t('dimensions'), `${num(f.width)} × ${num(f.height)} px`]);
    if (det.kind === 'image') rows.push([t('megapixels'), `${num((f.width * f.height) / 1e6, 1)} MP`]);
  }
  if (f.duration) {
    rows.push([t('duration'), formatDuration(f.duration, cfg.lang)]);
    const kbps = (file.size * 8) / f.duration / 1000;
    rows.push([t('bitrate'), kbps > 1000 ? `${num(kbps / 1000, 1)} Mbit/s` : `${num(kbps)} kbit/s`]);
  }
  if (f.pages) rows.push([t('pages'), num(f.pages)]);
  rows.push([t('onDisk'), bytes(Math.ceil(file.size / 4096) * 4096)]);
  rows.push([t('downloadTime', { speed: '50 Mbit/s' }), formatDuration((file.size * 8) / 50e6, cfg.lang)]);
  if (file.lastModified) rows.push([t('modified'), new Date(file.lastModified).toLocaleDateString(cfg.lang, { dateStyle: 'medium' })]);
  const dl = h('dl.facts');
  rows.forEach(([k, v], i) => {
    const d = h('div', null, h('dt', null, k), h('dd', null, v));
    d.style.setProperty('--i', String(i));
    dl.append(d);
  });
  return dl;
}

export function mountChecker(root: HTMLElement) {
  const list = h('div.files');
  const totalBar = h('div.files__bar');
  totalBar.hidden = true;
  root.append(totalBar, list);
  const all: Array<{ file: File; removed?: boolean }> = [];
  let shownTotal = 0;

  const updateTotal = () => {
    const live = all.filter((x) => !x.removed);
    totalBar.hidden = live.length < 2;
    if (totalBar.hidden) return;
    const total = live.reduce((s, x) => s + x.file.size, 0);
    const strong = h('strong', null, sizeText(shownTotal));
    const [pre, post] = t('total', { count: live.length, size: '\u0000' }).split('\u0000');
    totalBar.replaceChildren(
      h('span', null, pre, strong, post),
      h('button.btn.btn--ghost.btn--sm', {
        type: 'button',
        onclick: () => {
          list.replaceChildren();
          all.length = 0;
          shownTotal = 0;
          updateTotal();
          setMini(false);
        },
      }, t('clear')),
    );
    void tween(shownTotal, total, 900, (v) => (strong.textContent = sizeText(v)));
    shownTotal = total;
  };

  async function show(file: File, i: number) {
    const entry = { file } as { file: File; removed?: boolean };
    all.push(entry);
    const det = await detect(file);
    const { card } = fileCard(file, det, {
      delay: i * 0.08,
      meta: det.label,
      onRemove: () => {
        entry.removed = true;
        updateTotal();
      },
    });
    const reading = h('div.reading', { 'aria-label': t('reading') });
    card.append(reading);
    list.append(card);
    updateTotal();
    const facts = await gatherFacts(file, det);
    reading.remove();

    card.append(sizeHero(file.size), meter(file.size), fitBadges(file.size), factsList(file, det, facts));
    const pot = potential(file, det, facts);
    const engine = engineFor(det);
    if (pot || engine !== 'zip') {
      card.append(h('div.potential', { html: icon('shrink', 18) }, h('span', null, `${t('potential')}: `, h('strong', null, pot ? t('potentialHigh', { range: pot }) : t('potentialLow')))));
    }
    const actions = h('div.fcard__actions');
    const zone = h('div');
    const smaller = h('button.btn.btn--primary', {
      type: 'button',
      html: `${icon('shrink', 16)}<span>${t('makeSmaller')}</span>`,
      onclick: () => {
        smaller.disabled = true;
        const { panel, state } = optionsPanel({ level: 'balanced' }, () => {}, {
          onRun: () => {
            panel.remove();
            zone.replaceChildren();
            runCompression(zone, engine, [file], { level: state.level, target: state.target, label: det.label }, det.color, () => {
              smaller.disabled = false;
            });
          },
        });
        zone.replaceChildren(panel);
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      },
    });
    actions.append(smaller, h('a.btn.btn--secondary', { href: cfg.links.increase, html: `${icon('expand', 16)}<span>${t('makeBigger')}</span>` }));
    if (OPEN_ONLINE_FORMATS.has(det.ext)) actions.append(h('a.btn.btn--ghost', { href: `${cfg.openOnline}${det.ext === 'jpeg' ? 'jpg' : det.ext}`, rel: 'noopener', html: `${icon('external', 16)}<span>${t('openIt')}</span>` }));
    actions.append(h('a.btn.btn--ghost', { href: cfg.aintob, rel: 'noopener', html: `${icon('refresh', 16)}<span>${t('convertIt')}</span>` }));
    card.append(actions, zone);
  }

  const { setMini } = wireDropzone(
    root,
    (files) => {
      setMini(true);
      files.forEach((f, i) => void show(f, i));
    },
    { multiple: true },
  );
}
