/**
 * Writes every page × language into dist/ after `vite build` has produced the
 * client bundle, plus the language router, 404, sitemap and robots.txt.
 * Run with Node ≥ 23.6 (native TypeScript): node scripts/build-pages.ts
 */
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { renderPage, CSP } from '../src/site/render.ts';
import { PAGES, langsOf, pageFile, pageUrl } from '../src/site/pages.ts';
import { LANGS, LANG_META, SITE_URL } from '../src/site/i18n.ts';
import { CONTENT } from '../src/site/content/index.ts';

const DIST = 'dist';
const manifest = JSON.parse(readFileSync(join(DIST, '.vite/manifest.json'), 'utf8')) as Record<string, { file: string; css?: string[]; isEntry?: boolean }>;
const entry = manifest['src/client/main.ts'];
if (!entry) throw new Error('Client entry missing from manifest');
const assets = { js: `/${entry.file}`, css: (entry.css ?? []).map((c) => `/${c}`) };

function write(rel: string, body: string) {
  const path = join(DIST, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
}

let count = 0;
for (const page of PAGES) {
  for (const lang of langsOf(page)) {
    write(pageFile(page, lang), renderPage(page, lang, assets));
    count++;
  }
}

// Language router at "/" (forwards to the browser language with /lang.js).
write(
  'index.html',
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<title>file-size.com – File size checker and reducer</title>
<meta name="description" content="${CONTENT.en.pages.home.description}">
<link rel="canonical" href="${SITE_URL}/en/">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}/${l}/">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE_URL}/">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${assets.css.map((h) => `<link rel="stylesheet" href="${h}">`).join('\n')}
<script src="/lang.js"></script>
</head>
<body>
<main class="lang-picker">
<h1>file-size.com</h1>
<ul>${LANGS.map((l) => `<li><a href="/${l}/" hreflang="${l}" lang="${l}">${LANG_META[l].name}</a></li>`).join('')}</ul>
</main>
</body>
</html>`,
);
write(
  'lang.js',
  `(function(){var s=${JSON.stringify(LANGS)};var l=(navigator.languages||[navigator.language||'en']);for(var i=0;i<l.length;i++){var c=String(l[i]).slice(0,2).toLowerCase();if(s.indexOf(c)>=0){location.replace('/'+c+'/');return}}location.replace('/en/');})();`,
);

// 404: unprefixed English paths (/compress/pdf) forward to the visitor's language.
const known: Record<string, string> = {};
for (const p of PAGES) if (langsOf(p).length === LANGS.length) known[`/${p.path.en}`.replace(/\/$/, '') || '/'] = p.id;
const map: Record<string, Record<string, string>> = {};
for (const [path, id] of Object.entries(known)) map[path] = Object.fromEntries(LANGS.map((l) => [l, pageUrl(id, l)]));
write('notfound.js', `(function(){var m=${JSON.stringify(map)};var p=location.pathname.replace(/\\.html$/,'').replace(/\\/$/,'')||'/';var e=m[p];if(!e)return;var l=(navigator.language||'en').slice(0,2);location.replace(e[l]||e.en);})();`);
write(
  '404.html',
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="robots" content="noindex">
<title>Page not found – file-size.com</title>
${assets.css.map((h) => `<link rel="stylesheet" href="${h}">`).join('\n')}
<script src="/notfound.js"></script>
</head>
<body>
<main class="lang-picker">
<h1>404</h1>
<p>This page does not exist. · Diese Seite gibt es nicht. · Tato stránka neexistuje. · Ta strona nie istnieje.</p>
<ul>${LANGS.map((l) => `<li><a href="/${l}/" lang="${l}">${LANG_META[l].name}</a></li>`).join('')}</ul>
</main>
</body>
</html>`,
);

// Sitemap with hreflang alternates.
const urls = PAGES.filter((p) => p.group !== 'legal').flatMap((p) => {
  const own = langsOf(p);
  const alt =
    own.length > 1
      ? own.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}${pageUrl(p.id, l)}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${pageUrl(p.id, own.includes('en') ? 'en' : own[0])}"/>`
      : '';
  return own.map((lang) => `<url><loc>${SITE_URL}${pageUrl(p.id, lang)}</loc>${alt}<priority>${(p.priority ?? 0.5).toFixed(1)}</priority></url>`);
});
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// PDF.js data for rendering pages in "maximum" PDF compression.
const pdfjs = 'node_modules/pdfjs-dist';
for (const dir of ['standard_fonts', 'cmaps']) {
  if (existsSync(join(pdfjs, dir))) cpSync(join(pdfjs, dir), join(DIST, 'vendor/pdfjs', dir), { recursive: true });
}

console.log(`Wrote ${count} pages (${PAGES.length} pages in up to ${LANGS.length} languages) + router, 404, sitemap.`);
