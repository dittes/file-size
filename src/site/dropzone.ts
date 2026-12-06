import { icon } from './icons.ts';

/** Drop zone markup, rendered into the page at build time and wired up by the client. */
export function dropzoneHtml(t: { dropTitle: string; dropTitleOne: string; dropOr: string; choose: string; chooseOne: string; trust: string }, opts: { multiple?: boolean; accept?: string; compact?: boolean }): string {
  const multiple = opts.multiple !== false;
  return `<div class="dz${opts.compact ? ' dz--compact' : ''}" data-dz tabindex="-1">
  <svg class="dz__border" aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" rx="16" ry="16"/></svg>
  <div class="dz__stage" aria-hidden="true">
    <span class="dz__doc dz__doc--a"></span><span class="dz__doc dz__doc--b"></span><span class="dz__doc dz__doc--c"></span>
    <span class="dz__icon">${icon('upload', 26)}</span>
  </div>
  <p class="dz__title">${multiple ? t.dropTitle : t.dropTitleOne}</p>
  <p class="dz__or">${t.dropOr}</p>
  <button type="button" class="btn btn--primary btn--lg dz__btn">${icon('folderOpen', 18)}<span>${multiple ? t.choose : t.chooseOne}</span></button>
  <input type="file" class="visually-hidden" tabindex="-1" aria-hidden="true"${multiple ? ' multiple' : ''}${opts.accept ? ` accept="${opts.accept}"` : ''}>
  <p class="trust">${icon('lock', 14)}${t.trust}</p>
</div>`;
}
