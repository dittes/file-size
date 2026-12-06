export const LANGS = ['en', 'de', 'cs', 'pl'] as const;
export type Lang = (typeof LANGS)[number];

export const SITE_URL = 'https://file-size.com';
export const SITE_NAME = 'file-size.com';

export const LANG_META: Record<Lang, { name: string; og: string; country: string }> = {
  en: { name: 'English', og: 'en_US', country: 'Germany' },
  de: { name: 'Deutsch', og: 'de_DE', country: 'Deutschland' },
  cs: { name: 'Čeština', og: 'cs_CZ', country: 'Německo' },
  pl: { name: 'Polski', og: 'pl_PL', country: 'Niemcy' },
};

/** Sister sites. Each has /en/ /de/ /cs/ /pl/ homes. */
export const SISTERS = {
  openOnline: (l: Lang) => `https://open-online.com/${l}/`,
  aintob: (l: Lang) => `https://aintob.com/${l}/`,
  ohfis: (l: Lang) => `https://ohfis.com/${l}/`,
  filesOnline: (l: Lang) => `https://files-online.com/${l}/`,
};

/** Formats that have their own page on open-online.com (/<lang>/<ext>). */
export const OPEN_ONLINE_FORMATS = new Set([
  'pdf', 'docx', 'doc', 'xlsx', 'xls', 'pptx', 'ppt', 'odt', 'ods', 'odp', 'rtf', 'txt', 'csv', 'json', 'xml', 'md',
  'jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'avif', 'tiff', 'bmp', 'svg', 'psd',
  'zip', '7z', 'rar', 'tar', 'gz', 'epub', 'mobi', 'mp4', 'mov', 'mkv', 'webm', 'avi', 'mp3', 'wav', 'flac', 'ogg', 'm4a',
  'sqlite', 'parquet', 'eml', 'msg',
]);
