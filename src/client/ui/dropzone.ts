import { icon } from '../../site/icons.ts';
import { t } from '../config.ts';
import { ripple } from './anim.ts';

const hasFiles = (e: DragEvent) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');

/**
 * Wires the prerendered drop zone inside `root`, plus a page-wide drop overlay.
 * Calls onFiles with the dropped or chosen files.
 */
export function wireDropzone(root: HTMLElement, onFiles: (files: File[]) => void, opts: { multiple: boolean }) {
  const dz = root.querySelector<HTMLElement>('[data-dz]');
  if (!dz) return { dz: null, setMini: () => {} };
  const input = dz.querySelector<HTMLInputElement>('input[type=file]')!;
  const btn = dz.querySelector<HTMLButtonElement>('.dz__btn')!;

  const accept = (list: FileList | null | undefined, x?: number, y?: number) => {
    const files = list ? Array.from(list) : [];
    if (!files.length) return;
    dz.classList.remove('is-dropped');
    void dz.offsetWidth;
    dz.classList.add('is-dropped');
    ripple(dz, x, y);
    onFiles(opts.multiple ? files : files.slice(0, 1));
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    input.click();
  });
  dz.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('button, a, input')) return;
    input.click();
  });
  input.addEventListener('change', () => {
    accept(input.files);
    input.value = '';
  });

  // Page-wide overlay: dropping anywhere on the page works.
  const overlay = document.createElement('div');
  overlay.className = 'drag-overlay';
  overlay.innerHTML = `<div class="drag-overlay__box">${icon('upload', 40)}<span>${t('dropAnywhere')}</span></div>`;
  document.body.append(overlay);
  let depth = 0;
  const show = (on: boolean) => {
    overlay.classList.toggle('is-on', on);
    dz.classList.toggle('is-over', on);
  };
  window.addEventListener('dragenter', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    depth++;
    show(true);
  });
  window.addEventListener('dragleave', (e) => {
    if (!hasFiles(e)) return;
    depth = Math.max(0, depth - 1);
    if (depth === 0) show(false);
  });
  window.addEventListener('dragover', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  });
  window.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    depth = 0;
    show(false);
    const r = dz.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    accept(e.dataTransfer?.files, inside ? e.clientX : undefined, inside ? e.clientY : undefined);
  });

  // Paste files (Ctrl/Cmd+V)
  window.addEventListener('paste', (e) => {
    const files = e.clipboardData?.files;
    if (files?.length) accept(files);
  });

  return {
    dz,
    /** Collapse the zone into a slim "add more" bar once files are shown. */
    setMini(on: boolean) {
      dz.classList.toggle('is-mini', on);
    },
  };
}
