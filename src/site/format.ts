/** Byte formatting shared by the page generator and the client. */

const DEC = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
const BIN = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];

const nf = new Map<string, Intl.NumberFormat>();
function fmt(lang: string, digits: number): Intl.NumberFormat {
  const key = `${lang}|${digits}`;
  let f = nf.get(key);
  if (!f) {
    f = new Intl.NumberFormat(lang, { maximumFractionDigits: digits, minimumFractionDigits: 0 });
    nf.set(key, f);
  }
  return f;
}

export function formatNumber(v: number, lang: string, digits = 0): string {
  return fmt(lang, digits).format(v);
}

/** e.g. 1 234 567 → "1.23 MB" (decimal) or "1.18 MiB" (binary). */
export function formatBytes(bytes: number, lang: string, opts: { binary?: boolean; digits?: number } = {}): string {
  const base = opts.binary ? 1024 : 1000;
  const units = opts.binary ? BIN : DEC;
  if (!Number.isFinite(bytes)) return '–';
  if (Math.abs(bytes) < base) return `${formatNumber(bytes, lang)} B`;
  let i = 0;
  let v = bytes;
  while (Math.abs(v) >= base && i < units.length - 1) {
    v /= base;
    i++;
  }
  const digits = opts.digits ?? (v >= 100 ? 0 : v >= 10 ? 1 : 2);
  return `${formatNumber(v, lang, digits)} ${units[i]}`;
}

/** Splits a formatted size into number and unit, for animated counters. */
export function splitBytes(bytes: number, lang: string, binary = false): { value: number; unit: string; digits: number; divisor: number } {
  const base = binary ? 1024 : 1000;
  const units = binary ? BIN : DEC;
  let i = 0;
  let v = bytes;
  while (Math.abs(v) >= base && i < units.length - 1) {
    v /= base;
    i++;
  }
  const digits = i === 0 ? 0 : v >= 100 ? 0 : v >= 10 ? 1 : 2;
  return { value: v, unit: units[i], digits, divisor: Math.pow(base, i) };
}

export function formatDuration(seconds: number, lang: string): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '–';
  if (seconds < 1) return `${formatNumber(seconds, lang, 2)} s`;
  if (seconds < 60) return `${formatNumber(seconds, lang, seconds < 10 ? 1 : 0)} s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  if (h > 0) return `${h} h ${m} min`;
  return `${m} min ${s} s`;
}

/** Fill {placeholders}. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
