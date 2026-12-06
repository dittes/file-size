import { icon } from '../../site/icons.ts';
import { bytes, h, t } from '../config.ts';
import type { Detected } from '../detect.ts';

export function badge(det: Pick<Detected, 'label' | 'color'>): HTMLElement {
  const b = h('span.fbadge', { 'aria-hidden': 'true' }, h('span', null, det.label || '?'));
  b.style.setProperty('--badge', det.color);
  return b;
}

/** Card shell with badge, name, meta line and a remove button. */
export function fileCard(file: File, det: Detected, opts: { delay?: number; onRemove?: () => void; meta?: string } = {}) {
  const card = h('article.fcard');
  if (opts.delay) card.style.setProperty('--delay', `${opts.delay}s`);
  const meta = h('div.fcard__meta', null, opts.meta ?? `${det.label} · ${bytes(file.size)}`);
  const close = opts.onRemove
    ? h('button.icon-btn.fcard__close', {
        type: 'button',
        'aria-label': t('remove'),
        html: icon('x', 18),
        onclick: () => {
          card.classList.add('is-leaving');
          card.addEventListener('animationend', () => card.remove(), { once: true });
          opts.onRemove?.();
        },
      })
    : null;
  const head = h('div.fcard__head', null, badge(det), h('div.fcard__title', null, h('span.fcard__name', { title: file.name }, file.name), meta), close);
  card.append(head);
  return { card, head, meta };
}

export function downloadLink(blob: Blob, name: string, label = t('download')): HTMLAnchorElement {
  const url = URL.createObjectURL(blob);
  const a = h('a.btn.btn--success.btn--lg', { href: url, download: name, html: `${icon('download', 18)}<span>${label}</span>` });
  return a;
}

export function notice(kind: 'info' | 'warning' | 'error' | 'success', text: string): HTMLElement {
  const ic = kind === 'error' || kind === 'warning' ? 'alert' : kind === 'success' ? 'check' : 'info';
  const n = h(`div.notice.notice--${kind}` as 'div', { role: kind === 'error' ? 'alert' : undefined });
  n.innerHTML = icon(ic, 16);
  n.append(h('span', null, text));
  return n;
}
