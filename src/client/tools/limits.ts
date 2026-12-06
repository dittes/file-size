import { icon } from '../../site/icons.ts';
import { PLATFORM_BY_ID, usableBytes } from '../../site/limits.ts';
import { bytes, h, t } from '../config.ts';
import { detect, engineFor } from '../detect.ts';
import { runCompression } from '../ui/compressCard.ts';
import { wireDropzone } from '../ui/dropzone.ts';
import { fileCard } from '../ui/fileCard.ts';
import { meter, sizeHero } from './checker.ts';

export function mountLimits(root: HTMLElement) {
  const platformId = root.dataset.platform;
  const table = root.parentElement?.querySelector<HTMLTableElement>('#limits-table');
  const slot = h('div.files');
  root.append(slot);

  async function check(file: File) {
    const det = await detect(file);
    const { card } = fileCard(file, det);
    card.append(sizeHero(file.size), meter(file.size));
    slot.replaceChildren(card);

    // Light up the table rows one after another.
    const rows = table ? Array.from(table.querySelectorAll<HTMLTableRowElement>('tbody tr')) : [];
    rows.forEach((tr, i) => {
      const usable = Number(tr.dataset.usable);
      const ok = file.size <= usable;
      tr.classList.remove('is-yes', 'is-no', 'is-checked');
      void tr.offsetWidth;
      tr.classList.add(ok ? 'is-yes' : 'is-no', 'is-checked');
      tr.style.setProperty('--i', String(i));
      const cell = tr.querySelector<HTMLElement>('.limit-status')!;
      const badge = h(`span.fit.fit--${ok ? 'yes' : 'no'}` as 'span', { html: icon(ok ? 'check' : 'x', 14) }, ok ? t('fits') : t('tooBigBy', { size: bytes(file.size - usable) }));
      badge.style.setProperty('--i', String(i));
      cell.replaceChildren(badge);
    });
    table?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // "Compress to fit" for the page's platform (or the smallest limit the file misses).
    let fitTarget: { name: string; usable: number } | null = null;
    if (platformId) {
      const p = PLATFORM_BY_ID.get(platformId)!;
      const e = p.limits[p.main];
      if (file.size > usableBytes(e)) fitTarget = { name: p.id === 'email' ? 'E-mail' : p.name, usable: usableBytes(e) };
    } else {
      const missed = rows.filter((r) => Number(r.dataset.usable) < file.size).sort((a, b) => Number(b.dataset.usable) - Number(a.dataset.usable));
      if (missed[0]) fitTarget = { name: PLATFORM_BY_ID.get(missed[0].dataset.platform!)!.name, usable: Number(missed[0].dataset.usable) };
    }
    if (fitTarget) {
      const engine = engineFor(det);
      const zone = h('div');
      const target = Math.floor(fitTarget.usable * 0.97);
      const btn = h('button.btn.btn--primary.btn--lg', {
        type: 'button',
        html: `${icon('shrink', 18)}<span>${t('compressToFit', { name: fitTarget.name })}</span>`,
        onclick: () => {
          btn.remove();
          runCompression(zone, engine, [file], { level: 'balanced', target, label: det.label }, det.color);
        },
      });
      card.append(h('div.fcard__actions', null, btn), zone);
    }
  }

  wireDropzone(root, (files) => void check(files[0]), { multiple: false });
}
