import { icon } from '../../site/icons.ts';
import { bytes, cfg, h, t } from '../config.ts';
import { detect, engineFor, type Detected } from '../detect.ts';
import type { EngineId, EngineResult } from '../engines/types.ts';
import { tween } from '../ui/anim.ts';
import { runCompression, sizeText } from '../ui/compressCard.ts';
import { wireDropzone } from '../ui/dropzone.ts';
import { fileCard, notice } from '../ui/fileCard.ts';
import { optionsPanel } from '../ui/options.ts';

type PageKind = 'any' | 'pdf' | 'image' | 'video' | 'audio' | 'office' | 'zip';

interface Item {
  files: File[];
  det: Detected;
  engine: EngineId | null;
  card: HTMLElement;
  body: HTMLElement;
  result?: EngineResult | null;
  removed?: boolean;
}

function engineForPage(kind: PageKind, det: Detected): EngineId | null {
  if (kind === 'any') return engineFor(det);
  if (kind === 'zip') return 'zip';
  if (kind === 'image') return det.kind === 'image' ? 'image' : null;
  if (kind === 'office') return det.kind === 'office' ? 'office' : null;
  return det.kind === kind ? kind : null;
}

export function mountCompress(root: HTMLElement) {
  const ds = root.dataset;
  const kind = (ds.kind ?? 'any') as PageKind;
  const out = ds.out as 'jpg' | 'png' | 'mp3' | undefined;
  const multiple = ds.multiple === '1';
  const items: Item[] = [];

  const list = h('div.files');
  const totals = h('div.files__bar');
  totals.hidden = true;

  let dirty = false;
  const { panel, state } = optionsPanel(
    { level: 'balanced', target: ds.target ? Number(ds.target) : undefined },
    () => {
      dirty = items.some((i) => !i.removed && i.result !== undefined);
      rerun.hidden = !dirty;
    },
  );
  const rerun = h('button.btn.btn--primary.copts__go', { type: 'button', html: `${icon('refresh', 16)}<span>${t('compressAll')}</span>`, hidden: true, onclick: () => rerunAll() });
  panel.insertBefore(rerun, panel.querySelector('.copts__hint'));

  const dz = root.querySelector('[data-dz]')!;
  root.insertBefore(panel, dz);
  root.append(totals, list);

  let queue: Promise<void> = Promise.resolve();
  const enqueue = (it: Item) => {
    queue = queue.then(() => process(it));
  };

  async function process(it: Item) {
    if (it.removed) return;
    it.body.replaceChildren();
    if (!it.engine) {
      it.body.append(notice('error', t('errType', { kinds: cfg.kinds[kind] })));
      it.result = null;
      return;
    }
    await new Promise<void>((resolve) => {
      runCompression(it.body, it.engine!, it.files, { level: state.level, target: state.target, out, label: it.det.label }, it.det.color, (r) => {
        it.result = r;
        updateTotals();
        resolve();
      });
    });
  }

  function rerunAll() {
    rerun.hidden = true;
    dirty = false;
    for (const it of items) if (!it.removed) {
      it.result = undefined;
      enqueue(it);
    }
    updateTotals();
  }

  let shownSaved = 0;
  function updateTotals() {
    const live = items.filter((i) => !i.removed);
    const done = live.filter((i) => i.result);
    totals.hidden = live.length < 2;
    if (totals.hidden) return;
    const before = done.reduce((s, i) => s + i.files.reduce((a, f) => a + f.size, 0), 0);
    const after = done.reduce((s, i) => s + (i.result?.blob.size ?? 0), 0);
    const savedEl = h('strong', null, sizeText(shownSaved));
    const [pre, post] = t('savedBytes', { size: '\u0000' }).split('\u0000');
    const totalText = t('total', { count: live.length, size: bytes(live.reduce((s, i) => s + i.files.reduce((a, f) => a + f.size, 0), 0)) });
    totals.replaceChildren(
      h('span', null, totalText, ...(done.length ? [` · ${pre}`, savedEl, post] : [])),
      h(
        'div.files__actions',
        null,
        done.length >= 2 ? h('button.btn.btn--secondary.btn--sm', { type: 'button', html: `${icon('download', 16)}<span>${t('downloadAll')}</span>`, onclick: () => downloadAll(done) }) : null,
        h('button.btn.btn--ghost.btn--sm', { type: 'button', onclick: clearAll }, t('clear')),
      ),
    );
    const target = Math.max(0, before - after);
    void tween(shownSaved, target, 700, (v) => (savedEl.textContent = sizeText(v)));
    shownSaved = target;
  }

  function clearAll() {
    for (const it of items) {
      it.removed = true;
      it.card.remove();
    }
    items.length = 0;
    shownSaved = 0;
    updateTotals();
    setMini(false);
    rerun.hidden = true;
  }

  async function downloadAll(done: Item[]) {
    const { zipSync } = await import('fflate');
    const z: Record<string, [Uint8Array, { level: 0 }]> = {};
    for (const it of done) {
      let name = it.result!.name;
      let k = 1;
      while (name in z) name = name.replace(/(\.[^.]+)?$/, ` (${++k})$1`);
      z[name] = [new Uint8Array(await it.result!.blob.arrayBuffer()), { level: 0 }];
    }
    const blob = new Blob([zipSync(z) as BlobPart], { type: 'application/zip' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'file-size-compressed.zip' });
    a.click();
  }

  async function addFiles(files: File[]) {
    if (!files.length) return;
    setMini(true);
    if (kind === 'zip') {
      const det: Detected = { kind: 'archive', label: 'ZIP', ext: 'zip', mime: 'application/zip', color: 'var(--fmt-archive)' };
      const pseudo = files.length === 1 ? files[0] : new File([], 'files.zip');
      const { card } = fileCard(pseudo, det, { meta: `${files.length} · ${bytes(files.reduce((s, f) => s + f.size, 0))}` });
      const body = h('div');
      card.append(body);
      list.prepend(card);
      const it: Item = { files, det, engine: 'zip', card, body };
      items.push(it);
      enqueue(it);
      updateTotals();
      return;
    }
    let i = 0;
    for (const f of files) {
      const det = await detect(f);
      const it = { files: [f], det, engine: engineForPage(kind, det) } as Item;
      const { card } = fileCard(f, det, {
        delay: i++ * 0.07,
        onRemove: () => {
          it.removed = true;
          updateTotals();
        },
      });
      it.card = card;
      it.body = h('div');
      card.append(it.body);
      list.append(card);
      items.push(it);
      enqueue(it);
    }
    updateTotals();
    list.firstElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  const { setMini } = wireDropzone(root, (f) => void addFiles(f), { multiple });
}
