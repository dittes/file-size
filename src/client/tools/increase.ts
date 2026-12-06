/** Make a file bigger by adding padding each format ignores. Runs on the main thread (cheap). */
import { icon } from '../../site/icons.ts';
import { bytes, cfg, h, num, t } from '../config.ts';
import { detect, type Detected } from '../detect.ts';
import { tween, wait } from '../ui/anim.ts';
import { countBytes } from '../ui/compressCard.ts';
import { wireDropzone } from '../ui/dropzone.ts';
import { downloadLink, fileCard, notice } from '../ui/fileCard.ts';

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tbl[n] = c >>> 0;
  }
  return tbl;
})();
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

type Method = 'pdf' | 'jpg' | 'png' | 'mp4' | 'other' | 'unsupported';

export function methodFor(det: Detected): Method {
  if (det.label === 'PDF') return 'pdf';
  if (det.label === 'JPG') return 'jpg';
  if (det.label === 'PNG') return 'png';
  if (det.label === 'MP4' || det.label === 'MOV' || det.label === 'M4A' || det.label === 'HEIC' || det.label === 'AVIF') return 'mp4';
  if (det.kind === 'office' || det.kind === 'archive') return 'unsupported';
  return 'other';
}

/** Returns a new Blob of exactly `target` bytes (target > file.size). */
export async function padFile(file: File, method: Method, target: number): Promise<Blob> {
  const src = new Uint8Array(await file.arrayBuffer());
  const extra = target - src.length;
  if (method === 'pdf') {
    // Insert "%" comment lines right before the final "startxref".
    const tail = new TextDecoder('latin1').decode(src.subarray(Math.max(0, src.length - 2048)));
    const idx = tail.lastIndexOf('startxref');
    const at = idx >= 0 ? src.length - tail.length + idx : src.length;
    const pad = new Uint8Array(extra);
    pad.fill(0x20);
    for (let i = 0; i < extra; i += 128) pad[i] = 0x25; // '%'
    for (let i = 127; i < extra; i += 128) pad[i] = 0x0a; // '\n'
    pad[extra - 1] = 0x0a;
    return new Blob([src.subarray(0, at), pad, src.subarray(at)], { type: 'application/pdf' });
  }
  if (method === 'jpg') {
    // COM segments (FF FE + 2-byte length incl. itself, max 65535) after SOI.
    const parts: Uint8Array[] = [src.subarray(0, 2)];
    let left = extra;
    while (left > 0) {
      let seg = Math.min(65537, left);
      if (left - seg > 0 && left - seg < 4) seg -= 4; // leave room for a final segment of ≥ 4 bytes
      if (seg < 4) seg = 4;
      const b = new Uint8Array(seg);
      b[0] = 0xff;
      b[1] = 0xfe;
      b[2] = ((seg - 2) >> 8) & 0xff;
      b[3] = (seg - 2) & 0xff;
      b.fill(0x20, 4);
      parts.push(b);
      left -= seg;
    }
    parts.push(src.subarray(2));
    return new Blob(parts as BlobPart[], { type: 'image/jpeg' });
  }
  if (method === 'png') {
    // tEXt chunk "Comment" before IEND (last 12 bytes).
    const keyword = new TextEncoder().encode('Comment\0');
    const dataLen = extra - 12;
    const chunk = new Uint8Array(extra);
    const dv = new DataView(chunk.buffer);
    dv.setUint32(0, dataLen);
    chunk.set([0x74, 0x45, 0x58, 0x74], 4); // tEXt
    chunk.set(keyword.subarray(0, Math.min(keyword.length, dataLen)), 8);
    chunk.fill(0x20, 8 + Math.min(keyword.length, dataLen), 8 + dataLen);
    dv.setUint32(8 + dataLen, crc32(chunk.subarray(4, 8 + dataLen)));
    const iend = src.length - 12;
    return new Blob([src.subarray(0, iend), chunk, src.subarray(iend)], { type: 'image/png' });
  }
  if (method === 'mp4') {
    // An empty 'free' box at the end.
    const box = new Uint8Array(extra);
    new DataView(box.buffer).setUint32(0, extra);
    box.set([0x66, 0x72, 0x65, 0x65], 4);
    return new Blob([src, box], { type: file.type || 'video/mp4' });
  }
  return new Blob([src, new Uint8Array(extra)], { type: file.type || 'application/octet-stream' });
}

const MIN_EXTRA: Record<Method, number> = { pdf: 2, jpg: 4, png: 20, mp4: 8, other: 1, unsupported: Infinity };

export function mountIncrease(root: HTMLElement) {
  const slot = h('div.files');
  root.append(slot);

  async function show(file: File) {
    const det = await detect(file);
    const { card } = fileCard(file, det);
    slot.replaceChildren(card);
    const method = methodFor(det);
    if (method === 'unsupported') {
      card.append(notice('warning', t('unsupportedIncrease')));
      return;
    }
    const methodText = { pdf: t('methodPdf'), jpg: t('methodJpg'), png: t('methodPng'), mp4: t('methodMp4'), other: t('methodOther') }[method];

    const suggest = file.size < 50_000 ? 50_000 : file.size < 100_000 ? 100_000 : file.size < 1_000_000 ? 1_000_000 : Math.ceil((file.size * 2) / 1e6) * 1e6;
    const useMb = suggest >= 1_000_000;
    const input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: (useMb ? suggest / 1e6 : suggest / 1e3).toLocaleString(cfg.lang, { maximumFractionDigits: 2, useGrouping: false }), 'aria-label': t('increaseTo') }) as HTMLInputElement;
    const unit = h('select', { 'aria-label': 'Unit' }, h('option', { value: '1000' }, 'KB'), h('option', { value: '1000000' }, 'MB')) as HTMLSelectElement;
    unit.value = useMb ? '1000000' : '1000';
    const err = h('p.copts__hint');
    const go = h('button.btn.btn--primary.btn--lg.copts__go', { type: 'button', html: `${icon('expand', 18)}<span>${t('increase')}</span>` });
    const panel = h(
      'div.copts',
      null,
      h('div.copts__group', null, h('label.copts__label', null, t('increaseTo')), h('div.target-input', null, input, unit)),
      go,
      h('p.copts__hint', null, `${t('method')}: ${methodText}`),
      err,
    );
    const zone = h('div');
    card.append(panel, zone);

    go.addEventListener('click', async () => {
      const target = Math.round(parseFloat(input.value.replace(',', '.')) * Number(unit.value));
      if (!Number.isFinite(target) || target < file.size + MIN_EXTRA[method]) {
        err.textContent = t('targetTooSmall', { size: bytes(file.size) });
        err.style.color = 'var(--color-danger)';
        input.focus();
        return;
      }
      err.textContent = '';
      go.disabled = true;
      zone.replaceChildren();
      const blob = await padFile(file, method, target);
      await animateGrow(zone, file.size, blob.size, det.color);
      zone.append(
        h('div.result', null, h('span.saved', { html: icon('expand', 18) }, t('increased', { size: `${num(blob.size)} ${t('bytes')}` })), downloadLink(blob, file.name)),
      );
      go.disabled = false;
    });
  }

  wireDropzone(root, (files) => void show(files[0]), { multiple: false });
}

/** Inverse press: the plates move apart and the block grows. */
async function animateGrow(host: HTMLElement, from: number, to: number, color: string) {
  const press = h('div.press.is-grow');
  press.style.setProperty('--block', color);
  const block = h('div.press__block');
  const label = h('span.press__label', null, bytes(from));
  block.append(label);
  press.append(h('div.press__plate.press__plate--l'), block, h('div.press__plate.press__plate--r'));
  const w0 = Math.max(0.12, Math.min(0.9, from / to));
  press.style.setProperty('--w', String(w0));
  host.append(press);
  await wait(250);
  press.classList.add('is-done');
  press.style.setProperty('--w', '1');
  await Promise.all([countBytes(label, from, to, 1100), tween(0, 1, 1100, () => {})]);
}
