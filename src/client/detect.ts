/** Works out what kind of file we have, from magic bytes first and the name second. */

export type Kind = 'pdf' | 'image' | 'video' | 'audio' | 'office' | 'archive' | 'text' | 'other';

export interface Detected {
  kind: Kind;
  /** short label for the badge, e.g. "PDF", "JPG" */
  label: string;
  ext: string;
  mime: string;
  color: string;
}

const COLORS: Record<Kind, string> = {
  pdf: 'var(--fmt-pdf)',
  image: 'var(--fmt-image)',
  video: 'var(--fmt-media)',
  audio: 'var(--fmt-audio)',
  office: 'var(--fmt-doc)',
  archive: 'var(--fmt-archive)',
  text: 'var(--fmt-other)',
  other: 'var(--fmt-other)',
};

const EXT_KIND: Record<string, Kind> = {
  pdf: 'pdf',
  jpg: 'image', jpeg: 'image', png: 'image', gif: 'image', webp: 'image', bmp: 'image', heic: 'image', heif: 'image', avif: 'image', tif: 'image', tiff: 'image', svg: 'text', ico: 'image', psd: 'other',
  mp4: 'video', m4v: 'video', mov: 'video', mkv: 'video', webm: 'video', avi: 'video', wmv: 'video', flv: 'video', mpg: 'video', mpeg: 'video', '3gp': 'video', ts: 'video',
  mp3: 'audio', wav: 'audio', flac: 'audio', m4a: 'audio', aac: 'audio', ogg: 'audio', opus: 'audio', aif: 'audio', aiff: 'audio', wma: 'audio',
  docx: 'office', pptx: 'office', xlsx: 'office', odt: 'office', odp: 'office', ods: 'office',
  zip: 'archive', '7z': 'archive', rar: 'archive', gz: 'archive', tgz: 'archive', bz2: 'archive', xz: 'archive', zst: 'archive',
  txt: 'text', csv: 'text', tsv: 'text', json: 'text', xml: 'text', html: 'text', htm: 'text', md: 'text', log: 'text', js: 'text', ts_: 'text', css: 'text', sql: 'text', yaml: 'text', yml: 'text', ini: 'text', srt: 'text', vtt: 'text', rtf: 'text', tex: 'text',
  doc: 'other', xls: 'other', ppt: 'other',
};

export function extOf(name: string): string {
  const m = /\.([a-z0-9]{1,5})$/i.exec(name);
  return m ? m[1].toLowerCase() : '';
}

const ascii = (b: Uint8Array, start: number, len: number) => String.fromCharCode(...b.subarray(start, start + len));

export async function detect(file: File): Promise<Detected> {
  const ext = extOf(file.name);
  let head = new Uint8Array(0);
  try {
    head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  } catch {
    /* unreadable */
  }
  let kind: Kind | undefined;
  let label = ext.toUpperCase() || '?';
  let mime = file.type;

  const is = (...bytes: number[]) => bytes.every((v, i) => head[i] === v);
  if (ascii(head, 0, 5) === '%PDF-') [kind, label, mime] = ['pdf', 'PDF', 'application/pdf'];
  else if (is(0xff, 0xd8, 0xff)) [kind, label, mime] = ['image', 'JPG', 'image/jpeg'];
  else if (is(0x89, 0x50, 0x4e, 0x47)) [kind, label, mime] = ['image', 'PNG', 'image/png'];
  else if (ascii(head, 0, 4) === 'GIF8') [kind, label, mime] = ['image', 'GIF', 'image/gif'];
  else if (ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 4) === 'WEBP') [kind, label, mime] = ['image', 'WEBP', 'image/webp'];
  else if (ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 4) === 'WAVE') [kind, label, mime] = ['audio', 'WAV', 'audio/wav'];
  else if (ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 4) === 'AVI ') [kind, label] = ['video', 'AVI'];
  else if (ascii(head, 4, 4) === 'ftyp') {
    const brand = ascii(head, 8, 4);
    if (/^(heic|heix|hevc|mif1|msf1)$/.test(brand)) [kind, label, mime] = ['image', 'HEIC', 'image/heic'];
    else if (/^avi[fs]$/.test(brand)) [kind, label, mime] = ['image', 'AVIF', 'image/avif'];
    else if (brand === 'M4A ' || brand === 'M4B ') [kind, label, mime] = ['audio', 'M4A', 'audio/mp4'];
    else if (brand === 'qt  ') [kind, label, mime] = ['video', 'MOV', 'video/quicktime'];
    else [kind, label, mime] = ['video', ext === 'mov' ? 'MOV' : 'MP4', mime || 'video/mp4'];
  } else if (is(0x1a, 0x45, 0xdf, 0xa3)) [kind, label] = ['video', ext === 'webm' ? 'WEBM' : 'MKV'];
  else if (ascii(head, 0, 3) === 'ID3' || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0 && ext !== 'aac')) [kind, label, mime] = ['audio', 'MP3', 'audio/mpeg'];
  else if (ascii(head, 0, 4) === 'fLaC') [kind, label] = ['audio', 'FLAC'];
  else if (ascii(head, 0, 4) === 'OggS') [kind, label] = ['audio', ext === 'opus' ? 'OPUS' : 'OGG'];
  else if (ascii(head, 0, 4) === 'FORM' && ascii(head, 8, 3) === 'AIF') [kind, label] = ['audio', 'AIFF'];
  else if (is(0x50, 0x4b, 0x03, 0x04)) {
    kind = EXT_KIND[ext] === 'office' ? 'office' : ['epub', 'jar', 'apk', 'xpi', 'odg'].includes(ext) ? 'archive' : EXT_KIND[ext] === 'archive' || !ext ? 'archive' : (EXT_KIND[ext] ?? 'archive');
    label = ext ? ext.toUpperCase() : 'ZIP';
  } else if (ascii(head, 0, 2) === 'BM') [kind, label] = ['image', 'BMP'];
  else if (is(0x1f, 0x8b) || is(0x37, 0x7a, 0xbc, 0xaf) || ascii(head, 0, 4) === 'Rar!') kind = 'archive';
  else if ((is(0x49, 0x49, 0x2a, 0x00) || is(0x4d, 0x4d, 0x00, 0x2a)) && !ext.startsWith('cr') && ext !== 'nef' && ext !== 'arw' && ext !== 'dng') [kind, label] = ['image', 'TIFF'];

  if (!kind) {
    kind = EXT_KIND[ext] ?? (file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : file.type.startsWith('text/') ? 'text' : 'other');
    if (kind === 'other' && looksLikeText(head)) kind = 'text';
  }
  if (label.length > 4) label = label.slice(0, 4);
  return { kind, label, ext, mime, color: COLORS[kind] };
}

function looksLikeText(b: Uint8Array): boolean {
  if (!b.length) return false;
  for (const c of b) if (c === 0 || (c < 9 && c !== 0) || (c > 13 && c < 32 && c !== 27)) return false;
  return true;
}

/** Engine to use for "make it smaller". */
export function engineFor(d: Detected): 'pdf' | 'image' | 'video' | 'audio' | 'office' | 'zip' {
  if (d.kind === 'pdf') return 'pdf';
  if (d.kind === 'image' && d.label !== 'TIFF') return 'image';
  if (d.kind === 'video') return 'video';
  if (d.kind === 'audio') return 'audio';
  if (d.kind === 'office') return 'office';
  return 'zip';
}
