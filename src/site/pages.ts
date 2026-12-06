import { LANGS, type Lang } from './i18n.ts';

/**
 * Every page of the site, with its URL in each language.
 * Paths are written without the language prefix; hubs end with "/".
 * The page id is stable and is what content files and links refer to.
 */

export type Group = 'home' | 'compress' | 'limits' | 'increase' | 'calculator' | 'guides' | 'units' | 'legal';

export interface ToolSpec {
  tool: 'checker' | 'compress' | 'limits' | 'increase' | 'calc-video' | 'calc-audio' | 'calc-image' | 'calc-download' | 'units' | 'none';
  /** compress: which engine family the page is for */
  kind?: 'any' | 'pdf' | 'image' | 'video' | 'audio' | 'office' | 'zip';
  /** <input accept> */
  accept?: string;
  /** compress: preset target in bytes */
  target?: number;
  /** compress image: force output format */
  out?: 'jpg' | 'png' | 'mp3';
  /** limits: platform id */
  platform?: string;
  multiple?: boolean;
}

export interface PageDef {
  id: string;
  group: Group;
  path: Record<Lang, string>;
  parent?: string;
  tool?: ToolSpec;
  /** Hidden from navigation lists, sitemaps still list it. */
  priority?: number;
  /** Only these languages have the page (local services). Default: all. */
  langs?: Lang[];
}

const BASE = {
  compress: { en: 'compress', de: 'komprimieren', cs: 'komprimovat', pl: 'kompresja' },
  limits: { en: 'limits', de: 'limits', cs: 'limity', pl: 'limity' },
  increase: { en: 'increase', de: 'vergroessern', cs: 'zvetsit', pl: 'zwiekszanie' },
  calculator: { en: 'calculator', de: 'rechner', cs: 'kalkulacka', pl: 'kalkulator' },
  guides: { en: 'guides', de: 'ratgeber', cs: 'pruvodce', pl: 'poradniki' },
} satisfies Record<string, Record<Lang, string>>;

const same = (s: string): Record<Lang, string> => ({ en: s, de: s, cs: s, pl: s });
const under = (base: Record<Lang, string>, child: Record<Lang, string> | string): Record<Lang, string> => {
  const c = typeof child === 'string' ? same(child) : child;
  return Object.fromEntries(LANGS.map((l) => [l, `${base[l]}/${c[l]}`])) as Record<Lang, string>;
};
const hub = (base: Record<Lang, string>): Record<Lang, string> =>
  Object.fromEntries(LANGS.map((l) => [l, `${base[l]}/`])) as Record<Lang, string>;

const IMAGE = { en: 'image', de: 'bild', cs: 'obrazek', pl: 'obraz' };
const VIDEO = { en: 'video', de: 'video', cs: 'video', pl: 'wideo' };
const TO = { en: 'to', de: 'auf', cs: 'na', pl: 'do' };

export const KB = 1000;
export const MB = 1000 * 1000;

/** Compress pages for one format or family. */
export const COMPRESS_FORMATS: Array<{ id: string; slug: Record<Lang, string> | string; kind: NonNullable<ToolSpec['kind']>; accept: string; out?: ToolSpec['out']; multiple?: boolean }> = [
  { id: 'pdf', slug: 'pdf', kind: 'pdf', accept: '.pdf,application/pdf', multiple: true },
  { id: 'image', slug: IMAGE, kind: 'image', accept: 'image/*,.heic,.heif', multiple: true },
  { id: 'jpg', slug: 'jpg', kind: 'image', accept: '.jpg,.jpeg,image/jpeg', out: 'jpg', multiple: true },
  { id: 'png', slug: 'png', kind: 'image', accept: '.png,image/png', out: 'png', multiple: true },
  { id: 'video', slug: VIDEO, kind: 'video', accept: 'video/*,.mkv,.mov,.m4v' },
  { id: 'mp4', slug: 'mp4', kind: 'video', accept: '.mp4,.m4v,video/mp4' },
  { id: 'mov', slug: 'mov', kind: 'video', accept: '.mov,video/quicktime' },
  { id: 'audio', slug: 'audio', kind: 'audio', accept: 'audio/*,.m4a,.flac,.wav,.ogg', multiple: true },
  { id: 'mp3', slug: 'mp3', kind: 'audio', accept: '.mp3,audio/mpeg', out: 'mp3', multiple: true },
  { id: 'wav', slug: 'wav', kind: 'audio', accept: '.wav,audio/wav,audio/x-wav', out: 'mp3', multiple: true },
  { id: 'word', slug: 'word', kind: 'office', accept: '.docx,.odt', multiple: true },
  { id: 'powerpoint', slug: 'powerpoint', kind: 'office', accept: '.pptx,.odp', multiple: true },
  { id: 'excel', slug: 'excel', kind: 'office', accept: '.xlsx,.ods', multiple: true },
  { id: 'zip', slug: 'zip', kind: 'zip', accept: '', multiple: true },
  { id: 'webp', slug: 'webp', kind: 'image', accept: '.webp,image/webp', multiple: true },
  { id: 'heic', slug: 'heic', kind: 'image', accept: '.heic,.heif,image/heic,image/heif', out: 'jpg', multiple: true },
  { id: 'mkv', slug: 'mkv', kind: 'video', accept: '.mkv,video/x-matroska' },
  { id: 'webm', slug: 'webm', kind: 'video', accept: '.webm,video/webm' },
  { id: 'flac', slug: 'flac', kind: 'audio', accept: '.flac,audio/flac', out: 'mp3', multiple: true },
  { id: 'm4a', slug: 'm4a', kind: 'audio', accept: '.m4a,.aac,audio/mp4,audio/aac', out: 'mp3', multiple: true },
];

/** "Compress X to N" pages. size in bytes (decimal, so the result also passes binary limits). */
export const TARGETS: Array<{ id: string; what: 'pdf' | 'image' | 'jpg' | 'video'; size: number; label: string }> = [
  { id: 'pdf-1mb', what: 'pdf', size: 1 * MB, label: '1mb' },
  { id: 'pdf-500kb', what: 'pdf', size: 500 * KB, label: '500kb' },
  { id: 'pdf-200kb', what: 'pdf', size: 200 * KB, label: '200kb' },
  { id: 'image-100kb', what: 'image', size: 100 * KB, label: '100kb' },
  { id: 'image-50kb', what: 'image', size: 50 * KB, label: '50kb' },
  { id: 'image-20kb', what: 'image', size: 20 * KB, label: '20kb' },
  { id: 'jpg-200kb', what: 'jpg', size: 200 * KB, label: '200kb' },
  { id: 'video-10mb', what: 'video', size: 10 * MB, label: '10mb' },
  { id: 'video-25mb', what: 'video', size: 25 * MB, label: '25mb' },
  { id: 'pdf-2mb', what: 'pdf', size: 2 * MB, label: '2mb' },
  { id: 'pdf-300kb', what: 'pdf', size: 300 * KB, label: '300kb' },
  { id: 'pdf-100kb', what: 'pdf', size: 100 * KB, label: '100kb' },
  { id: 'image-1mb', what: 'image', size: 1 * MB, label: '1mb' },
  { id: 'image-200kb', what: 'image', size: 200 * KB, label: '200kb' },
  { id: 'image-30kb', what: 'image', size: 30 * KB, label: '30kb' },
  { id: 'image-10kb', what: 'image', size: 10 * KB, label: '10kb' },
  { id: 'video-50mb', what: 'video', size: 50 * MB, label: '50mb' },
  { id: 'video-100mb', what: 'video', size: 100 * MB, label: '100mb' },
];

export const LIMIT_PLATFORMS = ['outlook', 'gmail', 'email', 'discord', 'whatsapp', 'teams', 'slack', 'github', 'telegram', 'wetransfer', 'icloud', 'linkedin', 'youtube'] as const;

/** Limit pages for services used in one country only. */
export const LOCAL_LIMITS: Array<{ id: string; slug: string; lang: Lang }> = [
  { id: 'webde', slug: 'web-de', lang: 'de' },
  { id: 'elster', slug: 'elster', lang: 'de' },
  { id: 'datova-schranka', slug: 'datova-schranka', lang: 'cs' },
];

const EMAIL_SLUG = { en: 'email', de: 'e-mail', cs: 'e-mail', pl: 'e-mail' };

export const GUIDES: Array<{ id: string; slug: Record<Lang, string> }> = [
  { id: 'guide-typical', slug: { en: 'typical-file-sizes', de: 'typische-dateigroessen', cs: 'typicke-velikosti-souboru', pl: 'typowe-rozmiary-plikow' } },
  { id: 'guide-check', slug: { en: 'check-file-size', de: 'dateigroesse-anzeigen', cs: 'zjistit-velikost-souboru', pl: 'sprawdz-rozmiar-pliku' } },
  { id: 'guide-image-formats', slug: { en: 'image-formats-file-size', de: 'bildformate-dateigroesse', cs: 'formaty-obrazku-velikost', pl: 'formaty-obrazow-rozmiar' } },
  { id: 'guide-video-codecs', slug: { en: 'video-codecs-file-size', de: 'video-codecs-dateigroesse', cs: 'video-kodeky-velikost', pl: 'kodeki-wideo-rozmiar' } },
  { id: 'guide-video-minute', slug: { en: 'video-file-size-per-minute', de: 'video-dateigroesse-pro-minute', cs: 'velikost-videa-za-minutu', pl: 'rozmiar-wideo-na-minute' } },
  { id: 'guide-disk', slug: { en: 'size-on-disk', de: 'groesse-auf-datentraeger', cs: 'velikost-na-disku', pl: 'rozmiar-na-dysku' } },
  { id: 'guide-mac-pdf', slug: { en: 'reduce-pdf-size-on-mac', de: 'pdf-verkleinern-mac', cs: 'zmensit-pdf-na-macu', pl: 'zmniejszyc-pdf-na-macu' } },
  { id: 'guide-iphone-video', slug: { en: 'compress-video-on-iphone', de: 'video-verkleinern-iphone', cs: 'zmensit-video-na-iphonu', pl: 'zmniejszyc-wideo-na-iphonie' } },
  { id: 'guide-word', slug: { en: 'reduce-word-file-size', de: 'word-datei-verkleinern', cs: 'zmensit-soubor-word', pl: 'zmniejszyc-plik-word' } },
];

function build(): PageDef[] {
  const pages: PageDef[] = [];
  pages.push({ id: 'home', group: 'home', path: same(''), tool: { tool: 'checker', multiple: true }, priority: 1 });

  pages.push({ id: 'compress', group: 'compress', path: hub(BASE.compress), tool: { tool: 'compress', kind: 'any', accept: '', multiple: true }, priority: 1 });
  for (const f of COMPRESS_FORMATS) {
    pages.push({
      id: `compress-${f.id}`,
      group: 'compress',
      parent: 'compress',
      path: under(BASE.compress, f.slug),
      tool: { tool: 'compress', kind: f.kind, accept: f.accept, out: f.out, multiple: f.multiple },
      priority: 0.9,
    });
  }
  for (const t of TARGETS) {
    const what = t.what === 'image' ? IMAGE : t.what === 'video' ? VIDEO : same(t.what);
    const slug = Object.fromEntries(LANGS.map((l) => [l, `${what[l]}-${TO[l]}-${t.label}`])) as Record<Lang, string>;
    const kind = t.what === 'jpg' ? 'image' : t.what;
    const accept = t.what === 'pdf' ? '.pdf,application/pdf' : t.what === 'video' ? 'video/*,.mkv,.mov,.m4v' : t.what === 'jpg' ? '.jpg,.jpeg,image/jpeg' : 'image/*,.heic,.heif';
    pages.push({
      id: `compress-${t.id}`,
      group: 'compress',
      parent: 'compress',
      path: under(BASE.compress, slug),
      tool: { tool: 'compress', kind, accept, target: t.size, out: t.what === 'video' || t.what === 'pdf' ? undefined : 'jpg', multiple: t.what !== 'video' },
      priority: 0.8,
    });
  }

  pages.push({ id: 'limits', group: 'limits', path: hub(BASE.limits), tool: { tool: 'limits', multiple: false }, priority: 0.8 });
  for (const p of LIMIT_PLATFORMS) {
    pages.push({ id: `limit-${p}`, group: 'limits', parent: 'limits', path: under(BASE.limits, p === 'email' ? EMAIL_SLUG : p), tool: { tool: 'limits', platform: p }, priority: 0.7 });
  }
  for (const p of LOCAL_LIMITS) {
    pages.push({ id: `limit-${p.id}`, group: 'limits', parent: 'limits', path: under(BASE.limits, p.slug), tool: { tool: 'limits', platform: p.id }, priority: 0.7, langs: [p.lang] });
  }

  pages.push({ id: 'increase', group: 'increase', path: hub(BASE.increase), tool: { tool: 'increase', accept: '' }, priority: 0.8 });
  pages.push({ id: 'increase-pdf', group: 'increase', parent: 'increase', path: under(BASE.increase, 'pdf'), tool: { tool: 'increase', accept: '.pdf,application/pdf' }, priority: 0.6 });
  pages.push({ id: 'increase-jpg', group: 'increase', parent: 'increase', path: under(BASE.increase, 'jpg'), tool: { tool: 'increase', accept: '.jpg,.jpeg,image/jpeg' }, priority: 0.6 });

  pages.push({ id: 'calculator', group: 'calculator', path: hub(BASE.calculator), tool: { tool: 'calc-video' }, priority: 0.8 });
  pages.push({ id: 'calc-video', group: 'calculator', parent: 'calculator', path: under(BASE.calculator, VIDEO), tool: { tool: 'calc-video' }, priority: 0.7 });
  pages.push({ id: 'calc-audio', group: 'calculator', parent: 'calculator', path: under(BASE.calculator, 'audio'), tool: { tool: 'calc-audio' }, priority: 0.6 });
  pages.push({ id: 'calc-image', group: 'calculator', parent: 'calculator', path: under(BASE.calculator, IMAGE), tool: { tool: 'calc-image' }, priority: 0.6 });
  pages.push({
    id: 'calc-download',
    group: 'calculator',
    parent: 'calculator',
    path: under(BASE.calculator, { en: 'download-time', de: 'downloadzeit', cs: 'doba-stahovani', pl: 'czas-pobierania' }),
    tool: { tool: 'calc-download' },
    priority: 0.6,
  });

  pages.push({ id: 'units', group: 'units', path: { en: 'units', de: 'einheiten', cs: 'jednotky', pl: 'jednostki' }, tool: { tool: 'units' }, priority: 0.8 });
  pages.push({ id: 'converter', group: 'units', path: { en: 'converter', de: 'umrechner', cs: 'prevodnik', pl: 'przelicznik' }, tool: { tool: 'units' }, priority: 0.8 });

  pages.push({ id: 'guides', group: 'guides', path: hub(BASE.guides), priority: 0.6 });
  for (const g of GUIDES) pages.push({ id: g.id, group: 'guides', parent: 'guides', path: under(BASE.guides, g.slug), priority: 0.6 });

  pages.push({ id: 'privacy', group: 'legal', path: { en: 'privacy', de: 'datenschutz', cs: 'soukromi', pl: 'prywatnosc' }, priority: 0.2 });
  pages.push({ id: 'imprint', group: 'legal', path: { en: 'imprint', de: 'impressum', cs: 'tiraz', pl: 'nota-prawna' }, priority: 0.2 });
  return pages;
}

export const PAGES = build();
export const PAGE_BY_ID = new Map(PAGES.map((p) => [p.id, p]));

/** Languages a page exists in. */
export const langsOf = (p: PageDef): readonly Lang[] => p.langs ?? LANGS;
export const hasLang = (id: string, lang: Lang): boolean => {
  const p = PAGE_BY_ID.get(id);
  return !!p && langsOf(p).includes(lang);
};

export function pageUrl(id: string, lang: Lang): string {
  const p = PAGE_BY_ID.get(id);
  if (!p) throw new Error(`Unknown page id: ${id}`);
  if (!langsOf(p).includes(lang)) throw new Error(`Page "${id}" does not exist in ${lang}`);
  return `/${lang}/${p.path[lang]}`;
}

/** File path inside dist/ for a page. */
export function pageFile(p: PageDef, lang: Lang): string {
  const path = p.path[lang];
  if (path === '' || path.endsWith('/')) return `${lang}/${path}index.html`;
  return `${lang}/${path}.html`;
}

export function childrenOf(id: string, lang?: Lang): PageDef[] {
  return PAGES.filter((p) => p.parent === id && (!lang || langsOf(p).includes(lang)));
}
