import type { Ui } from '../site/content/index.ts';
import { fill, formatBytes } from '../site/format.ts';

export interface ClientConfig {
  lang: string;
  page: string;
  t: Ui['tool'];
  kinds: Ui['kinds'];
  imageFormats: Ui['imageFormats'];
  limitLabels: Record<string, string>;
  links: Record<string, string>;
  openOnline: string;
  aintob: string;
}

const el = document.getElementById('fs-config');
export const cfg: ClientConfig = el ? JSON.parse(el.textContent || '{}') : ({ lang: 'en', t: {} } as ClientConfig);

type TKey = keyof Ui['tool'];
export function t(key: TKey, vars?: Record<string, string | number>): string {
  const s = cfg.t[key] ?? key;
  return vars ? fill(s, vars) : s;
}

export const bytes = (n: number, binary = false) => formatBytes(n, cfg.lang, { binary });
export const num = (n: number, digits = 0) => n.toLocaleString(cfg.lang, { maximumFractionDigits: digits });
/** Percent with the local spacing: 78% (en, pl) or 78 % (de, cs). */
export const pctStr = (v: number | string) => (cfg.lang === 'de' || cfg.lang === 'cs' ? `${v}\u00a0%` : `${v}%`);

/** Tiny DOM helper: h('div.a.b', {attr}, children) */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K | `${K}.${string}`, attrs?: Record<string, unknown> | null, ...children: Array<Node | string | null | undefined | false>): HTMLElementTagNameMap[K] {
  const [name, ...classes] = (tag as string).split('.');
  const node = document.createElement(name) as HTMLElementTagNameMap[K];
  if (classes.length) node.className = classes.join(' ');
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'html') node.innerHTML = String(v);
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else node.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) node.append(c);
  return node;
}
