import { LANGS, LANG_META, SISTERS, SITE_NAME, SITE_URL, type Lang } from './i18n.ts';
import { PAGES, PAGE_BY_ID, childrenOf, hasLang, langsOf, pageUrl, type PageDef } from './pages.ts';
import { CONTENT, type Content } from './content/index.ts';
import type { Block, PageCopy } from './content/types.ts';
import { LOGO_MARK, icon } from './icons.ts';
import { dropzoneHtml } from './dropzone.ts';
import { CHECKED, PLATFORMS, PLATFORM_BY_ID, usableBytes } from './limits.ts';
import { formatBytes } from './format.ts';

export interface Assets {
  js: string;
  css: string[];
}

export const LEGAL_EMAIL = 'open-online@dittes.info';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Inline markup: **bold**, *em*, `code`, [label](#page-id) and [label](https://…). */
export function inline(text: string, lang: Lang): string {
  let s = esc(text);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, target: string) => {
    if (target.startsWith('#')) {
      const id = target.slice(1);
      if (!PAGE_BY_ID.has(id)) throw new Error(`Broken internal link to "${id}"`);
      return `<a href="${pageUrl(id, lang)}">${label}</a>`;
    }
    return `<a href="${target}" rel="noopener" target="_blank">${label}</a>`;
  });
  return s;
}

function blocksHtml(blocks: Block[] | undefined, lang: Lang): string {
  if (!blocks?.length) return '';
  return blocks
    .map((b) => {
      let h = '<section>';
      if (b.h) h += `<h2>${inline(b.h, lang)}</h2>`;
      for (const p of b.p ?? []) h += `<p>${inline(p, lang)}</p>`;
      if (b.ul) h += `<ul>${b.ul.map((li) => `<li>${inline(li, lang)}</li>`).join('')}</ul>`;
      if (b.ol) h += `<ol>${b.ol.map((li) => `<li>${inline(li, lang)}</li>`).join('')}</ol>`;
      if (b.table) {
        h += `<div class="table-wrap"><table class="table"><thead><tr>${b.table.head.map((c) => `<th scope="col">${inline(c, lang)}</th>`).join('')}</tr></thead><tbody>`;
        h += b.table.rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${inline(c, lang)}</th>` : `<td>${inline(c, lang)}</td>`)).join('')}</tr>`).join('');
        h += '</tbody></table></div>';
        if (b.table.note) h += `<p class="table-note">${inline(b.table.note, lang)}</p>`;
      }
      if (b.code) h += `<pre class="code"><code>${esc(b.code)}</code></pre>`;
      return h + '</section>';
    })
    .join('');
}

function faqHtml(faq: PageCopy['faq'], c: Content, lang: Lang): string {
  if (!faq?.length) return '';
  return `<section class="section"><div class="container container--narrow"><h2 class="section__title">${c.ui.section.faq}</h2><div class="faq">${faq
    .map(([q, a]) => `<details class="faq__item"><summary>${inline(q, lang)}</summary><p>${inline(a, lang)}</p></details>`)
    .join('')}</div></div></section>`;
}

const strip = (s: string) => s.replace(/\*\*|`|\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

/* ------------------------------------------------------------ chrome */

const COMPRESS_MENU: Array<[string, string]> = [
  ['compress-pdf', 'pdf'],
  ['compress-image', 'image'],
  ['compress-video', 'video'],
  ['compress-audio', 'audio'],
  ['compress-word', 'word'],
  ['compress-powerpoint', 'slides'],
  ['compress-excel', 'sheet'],
  ['compress-zip', 'zip'],
];

const PAGE_ICON: Record<string, string> = {
  home: 'gauge',
  compress: 'shrink',
  'compress-pdf': 'pdf',
  'compress-image': 'image',
  'compress-jpg': 'image',
  'compress-png': 'image',
  'compress-video': 'video',
  'compress-mp4': 'video',
  'compress-mov': 'video',
  'compress-audio': 'audio',
  'compress-mp3': 'audio',
  'compress-wav': 'audio',
  'compress-word': 'word',
  'compress-powerpoint': 'slides',
  'compress-excel': 'sheet',
  'compress-zip': 'zip',
  limits: 'mail',
  increase: 'expand',
  'increase-pdf': 'pdf',
  'increase-jpg': 'image',
  calculator: 'calculator',
  'calc-video': 'video',
  'calc-audio': 'audio',
  'calc-image': 'image',
  'calc-download': 'download',
  units: 'ruler',
  converter: 'ruler',
  guides: 'book',
};
const iconFor = (id: string) => PAGE_ICON[id] ?? (id.startsWith('compress-') ? 'target' : id.startsWith('limit-') ? 'mail' : id.startsWith('guide-') ? 'book' : 'file');

function header(page: PageDef, lang: Lang, c: Content): string {
  const u = c.ui.nav;
  const P = c.pages;
  const cur = (g: string) => (page.group === g ? ' aria-current="page"' : '');
  const langLinks = LANGS.map(
    (l) => `<a href="${hasLang(page.id, l) ? pageUrl(page.id, l) : `/${l}/`}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${LANG_META[l].name}</a>`,
  ).join('');
  const compressItems = COMPRESS_MENU.map(
    ([id, ic]) => `<a class="menu__link" href="${pageUrl(id, lang)}"><span class="menu__icon">${icon(ic, 18)}</span><span>${esc(P[id].nav)}</span></a>`,
  ).join('');
  const mobileLinks = [
    ['home', u.check],
    ['compress', u.compress],
    ...COMPRESS_MENU.slice(0, 4).map(([id]) => [id, P[id].nav]),
    ['limits', u.limits],
    ['increase', P.increase.nav],
    ['calculator', u.calculators],
    ['units', P.units.nav],
    ['guides', u.guides],
  ]
    .map(([id, label]) => `<li><a href="${pageUrl(id, lang)}"${id.startsWith('compress-') ? ' class="sub"' : ''}>${esc(label)}</a></li>`)
    .join('');

  return `<header class="site-header">
  <div class="container site-header__inner">
    <a class="logo" href="${pageUrl('home', lang)}" aria-label="${esc(u.home)}">${LOGO_MARK(30)}<span class="logo__word">file-size<span>.com</span></span></a>
    <nav class="nav" aria-label="${esc(u.main)}">
      <ul class="nav__list">
        <li><a class="nav__link" href="${pageUrl('home', lang)}"${cur('home')}>${esc(u.check)}</a></li>
        <li class="nav__item">
          <details class="menu">
            <summary class="nav__link"${cur('compress')}>${esc(u.compress)}${icon('chevronDown', 14)}</summary>
            <div class="menu__panel">${compressItems}<a class="menu__all" href="${pageUrl('compress', lang)}">${esc(u.allCompress)} →</a></div>
          </details>
        </li>
        <li><a class="nav__link" href="${pageUrl('limits', lang)}"${cur('limits')}>${esc(u.limits)}</a></li>
        <li><a class="nav__link" href="${pageUrl('calculator', lang)}"${cur('calculator')}>${esc(u.calculators)}</a></li>
        <li><a class="nav__link" href="${pageUrl('guides', lang)}"${cur('guides')}>${esc(u.guides)}</a></li>
      </ul>
    </nav>
    <div class="site-header__actions">
      <details class="menu menu--right lang-menu">
        <summary class="btn btn--ghost btn--sm" aria-label="${esc(u.language)}">${icon('globe', 16)}<span>${lang.toUpperCase()}</span></summary>
        <div class="menu__panel menu__panel--langs">${langLinks}</div>
      </details>
      <details class="menu menu--right mobile-nav">
        <summary class="icon-btn" aria-label="${esc(u.menu)}">${icon('menu', 22)}</summary>
        <div class="mobile-nav__panel"><ul>${mobileLinks}</ul></div>
      </details>
    </div>
  </div>
</header>`;
}

function footer(lang: Lang, c: Content): string {
  const f = c.ui.footer;
  const P = c.pages;
  const link = (id: string) => `<li><a href="${pageUrl(id, lang)}">${esc(P[id].nav)}</a></li>`;
  return `<footer class="site-footer">
  <div class="container">
    <div class="site-footer__grid">
      <div class="site-footer__brand">
        <a class="logo" href="${pageUrl('home', lang)}">${LOGO_MARK(26)}<span class="logo__word">file-size<span>.com</span></span></a>
        <p>${esc(c.ui.siteTagline)}</p>
        <p class="site-footer__langs">${LANGS.map((l) => `<a href="/${l}/" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${LANG_META[l].name}</a>`).join('')}</p>
      </div>
      <div><h2>${esc(f.tools)}</h2><ul>${['home', 'compress', 'compress-pdf', 'compress-image', 'compress-video', 'limits', 'increase', 'calculator'].map(link).join('')}</ul></div>
      <div><h2>${esc(f.learn)}</h2><ul>${['units', 'converter', 'guide-typical', 'guide-check', 'guide-image-formats', 'guide-video-minute'].map(link).join('')}</ul></div>
      <div><h2>${esc(f.family)}</h2><ul>
        <li><a href="${SISTERS.openOnline(lang)}" rel="noopener">${esc(f.openOnline)}</a> <small>open-online.com</small></li>
        <li><a href="${SISTERS.aintob(lang)}" rel="noopener">${esc(f.aintob)}</a> <small>aintob.com</small></li>
        <li><a href="${SISTERS.ohfis(lang)}" rel="noopener">${esc(f.ohfis)}</a> <small>ohfis.com</small></li>
        <li><a href="${SISTERS.filesOnline(lang)}" rel="noopener">${esc(f.filesOnline)}</a> <small>files-online.com</small></li>
      </ul></div>
    </div>
    <div class="site-footer__bottom">
      <span>${icon('lock', 14)} ${esc(f.note)}</span>
      <span><a href="${pageUrl('privacy', lang)}">${esc(f.privacy)}</a> · <a href="${pageUrl('imprint', lang)}">${esc(f.imprint)}</a></span>
    </div>
  </div>
</footer>`;
}

/* ------------------------------------------------------------ parts */

function breadcrumb(page: PageDef, lang: Lang, c: Content): string {
  const items: Array<[string, string]> = [['home', c.pages.home.nav]];
  if (page.parent) items.push([page.parent, c.pages[page.parent].nav]);
  items.push([page.id, c.pages[page.id].nav]);
  return `<nav class="breadcrumb container" aria-label="${esc(c.ui.nav.breadcrumb)}">${items
    .map(([id, label], i) => (i === items.length - 1 ? `<span aria-current="page">${esc(label)}</span>` : `<a href="${pageUrl(id, lang)}">${esc(label)}</a><span aria-hidden="true">›</span>`))
    .join('')}</nav>`;
}

function toolMount(page: PageDef, c: Content): string {
  const t = page.tool;
  if (!t || t.tool === 'none') return '';
  const attrs = Object.entries(t)
    .filter(([, v]) => v !== undefined && v !== false)
    .map(([k, v]) => `data-${k}="${esc(String(v === true ? 1 : v))}"`)
    .join(' ');
  const fileTool = ['checker', 'compress', 'limits', 'increase'].includes(t.tool);
  const inner = fileTool ? dropzoneHtml(c.ui.tool, { multiple: t.multiple !== false, accept: t.accept || undefined, compact: t.tool === 'limits' || t.tool === 'increase' }) : '<div class="calc-skeleton"></div>';
  return `<div id="tool" class="tool tool--${t.tool}" ${attrs}>${inner}</div>`;
}

function cardGrid(ids: string[], lang: Lang, c: Content, cls = ''): string {
  return `<ul class="card-grid ${cls}">${ids
    .map((id) => {
      const p = c.pages[id];
      const sub = strip(p.lead).split(/(?<=[.!?])\s/)[0];
      return `<li><a class="card" href="${pageUrl(id, lang)}"><span class="card__icon">${icon(iconFor(id), 20)}</span><span class="card__body"><strong>${esc(p.nav)}</strong><small>${esc(sub)}</small></span></a></li>`;
    })
    .join('')}</ul>`;
}

function chips(ids: string[], lang: Lang, c: Content, current?: string): string {
  return `<nav class="chips">${ids.map((id) => `<a class="chip${id === current ? ' is-active' : ''}" href="${pageUrl(id, lang)}"${id === current ? ' aria-current="page"' : ''}>${esc(c.pages[id].nav)}</a>`).join('')}</nav>`;
}

function sistersHtml(lang: Lang, c: Content, which: Array<keyof typeof SISTERS>): string {
  return `<section class="section section--subtle"><div class="container"><h2 class="section__title section__title--sm">${esc(c.ui.section.more)}</h2><ul class="sister-grid">${which
    .map((k) => {
      const [name, desc] = c.ui.sisters[k];
      return `<li><a class="sister" href="${SISTERS[k](lang)}" rel="noopener"><strong>${esc(name)} ${icon('external', 14)}</strong><span>${esc(desc)}</span></a></li>`;
    })
    .join('')}</ul></div></section>`;
}

function stepsHtml(c: Content): string {
  return `<ol class="mini-steps">${c.ui.section.steps.map((s, i) => `<li><span class="mini-steps__n">${i + 1}</span>${esc(s)}</li>`).join('')}</ol>`;
}

function limitsTable(platformIds: string[], lang: Lang, c: Content, all: boolean): string {
  const rows: string[] = [];
  for (const id of platformIds) {
    const p = PLATFORM_BY_ID.get(id)!;
    const entries = all ? p.limits.map((e, i) => [e, i] as const) : [[p.limits[p.main], p.main] as const];
    for (const [e, i] of entries) {
      const name = all ? c.limitLabels[e.key] : p.id === 'email' ? c.pages['limit-email'].nav : p.name;
      const sub = all ? '' : `<small>${esc(c.limitLabels[e.key])}</small>`;
      const link = !all ? `<a href="${pageUrl(`limit-${p.id}`, lang)}">${esc(name)}</a>` : esc(name);
      rows.push(
        `<tr data-limit="${e.bytes}" data-usable="${usableBytes(e)}" data-platform="${p.id}" data-index="${i}"><th scope="row">${link}${sub}</th><td>${e.stated ?? formatBytes(e.bytes, lang, { digits: 0 })}${e.email ? ' *' : ''}</td><td>${formatBytes(usableBytes(e), lang)}</td><td class="limit-status" aria-live="polite"></td></tr>`,
      );
    }
  }
  const t = c.ui.tool;
  const hasEmail = platformIds.some((id) => PLATFORM_BY_ID.get(id)!.limits.some((e) => e.email));
  return `<div class="table-wrap"><table class="table limits-table" id="limits-table"><thead><tr><th scope="col">${esc(all ? t.option : t.platform)}</th><th scope="col">${esc(t.limit)}</th><th scope="col">${esc(t.usable)}</th><th scope="col"><span class="visually-hidden">${esc(t.result)}</span></th></tr></thead><tbody>${rows.join('')}</tbody></table></div><p class="table-note">${hasEmail ? `* ${esc(t.emailNote)} ` : ''}${CHECKED}</p>`;
}

/* ------------------------------------------------------------ JSON-LD */

function jsonLd(page: PageDef, lang: Lang, c: Content): string {
  const p = c.pages[page.id];
  const url = SITE_URL + pageUrl(page.id, lang);
  const graph: unknown[] = [];
  if (page.tool && page.tool.tool !== 'none') {
    graph.push({
      '@type': 'WebApplication',
      name: strip(p.h1),
      url,
      description: p.description,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      inLanguage: lang,
    });
  }
  if (page.id !== 'home') {
    const items = [['home', c.pages.home.nav]];
    if (page.parent) items.push([page.parent, c.pages[page.parent].nav]);
    items.push([page.id, p.nav]);
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: items.map(([id, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + pageUrl(id, lang) })),
    });
  } else {
    graph.push({ '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/${lang}/`, inLanguage: lang });
  }
  if (p.faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })),
    });
  }
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

/* ------------------------------------------------------------ main */

function mainHtml(page: PageDef, lang: Lang, c: Content): string {
  const p = c.pages[page.id];
  const P = c.pages;

  if (page.id === 'home') {
    const h = c.ui.home;
    return `<section class="hero"><div class="container hero__inner">
  <h1 class="hero__title">${esc(p.h1)}</h1>
  <p class="hero__lead">${inline(p.lead, lang)}</p>
  ${toolMount(page, c)}
  ${chips(['compress-pdf', 'compress-image', 'compress-video', 'compress-pdf-1mb', 'compress-video-10mb', 'limit-outlook', 'increase', 'units'], lang, c)}
</div></section>
<section class="section"><div class="container"><h2 class="section__title">${esc(h.whatTitle)}</h2>${cardGrid(['compress', 'compress-pdf', 'compress-image', 'compress-video', 'limits', 'increase', 'calculator', 'units'], lang, c)}</div></section>
<section class="section section--subtle"><div class="container"><h2 class="section__title">${esc(h.howTitle)}</h2><ol class="steps">${[
      [h.s1t, h.s1],
      [h.s2t, h.s2],
      [h.s3t, h.s3],
    ]
      .map(([t, d], i) => `<li class="step"><span class="step__num">${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`)
      .join('')}</ol></div></section>
<section class="section"><div class="container"><h2 class="section__title">${esc(h.privacyTitle)}</h2><ul class="feature-grid">${[
      ['shield', h.p1t, h.p1],
      ['userX', h.p2t, h.p2],
      ['eyeOff', h.p3t, h.p3],
    ]
      .map(([ic, t, d]) => `<li class="feature"><span class="feature__icon">${icon(ic, 20)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`)
      .join('')}</ul></div></section>
<section class="section section--subtle"><div class="container"><div class="section__head"><h2>${esc(c.ui.section.guides)}</h2><a href="${pageUrl('guides', lang)}">${esc(c.ui.section.allGuides)} →</a></div>${cardGrid(['guide-typical', 'guide-check', 'guide-image-formats', 'guide-video-minute'], lang, c, 'card-grid--4')}</div></section>
${faqHtml(p.faq, c, lang)}
${sistersHtml(lang, c, ['openOnline', 'aintob', 'ohfis', 'filesOnline'])}`;
  }

  if (page.group === 'legal') return legalHtml(page, lang, c);

  const head = `${breadcrumb(page, lang, c)}
<div class="container page-head"><span class="page-head__icon">${icon(iconFor(page.id), 26)}</span><div><h1>${esc(p.h1)}</h1>${p.lead ? `<p class="page-head__lead">${inline(p.lead, lang)}</p>` : ''}</div></div>`;

  let toolArea = '';
  if (page.tool && page.tool.tool !== 'none') {
    toolArea = `<div class="container tool-wrap">${toolMount(page, c)}`;
    if (page.group === 'compress') {
      const formats = ['compress', 'compress-pdf', 'compress-image', 'compress-jpg', 'compress-png', 'compress-webp', 'compress-heic', 'compress-video', 'compress-mp4', 'compress-mov', 'compress-mkv', 'compress-audio', 'compress-mp3', 'compress-wav', 'compress-flac', 'compress-word', 'compress-powerpoint', 'compress-excel', 'compress-zip'];
      toolArea += stepsHtml(c) + chips(formats, lang, c, page.id);
    }
    if (page.group === 'limits') {
      const ids = page.id === 'limits' ? PLATFORMS.filter((x) => !x.langs || x.langs.includes(lang)).map((x) => x.id) : [page.tool.platform!];
      toolArea += limitsTable(ids, lang, c, page.id !== 'limits');
    }
    toolArea += '</div>';
  }

  let lists = '';
  const kids = childrenOf(page.id, lang);
  if (page.id === 'compress') {
    lists = `<section class="section"><div class="container">${cardGrid(kids.filter((k) => !/\d/.test(k.id)).map((k) => k.id), lang, c)}<h2 class="section__title section__title--sm">${esc(c.ui.tool.target)}</h2>${chips(kids.filter((k) => /\d/.test(k.id)).map((k) => k.id), lang, c)}</div></section>`;
  } else if (kids.length) {
    lists = `<section class="section"><div class="container">${cardGrid(kids.map((k) => k.id), lang, c)}</div></section>`;
  }

  const prose = p.body?.length ? `<section class="section section--tight"><div class="container"><div class="prose">${blocksHtml(p.body, lang)}</div></div></section>` : '';

  let related = '';
  if (page.parent) {
    const sib = childrenOf(page.parent, lang)
      .filter((s) => s.id !== page.id)
      .filter((s) => (page.group === 'compress' ? /\d/.test(s.id) === /\d/.test(page.id) : true))
      .slice(0, 8)
      .map((s) => s.id);
    if (page.group === 'compress' && /\d/.test(page.id)) sib.unshift(`compress-${page.tool?.kind === 'image' ? 'image' : page.tool?.kind}`);
    related = `<section class="section"><div class="container"><h2 class="section__title section__title--sm">${esc(c.ui.section.related)}</h2>${cardGrid([...new Set([page.parent, ...sib])].filter((id) => PAGE_BY_ID.has(id)), lang, c, 'card-grid--compact')}</div></section>`;
  }

  const sisterSet: Array<keyof typeof SISTERS> =
    page.group === 'compress' ? (page.tool?.kind === 'pdf' || page.tool?.kind === 'office' ? ['ohfis', 'aintob', 'openOnline'] : ['aintob', 'openOnline', 'ohfis']) : page.group === 'guides' ? ['filesOnline', 'openOnline', 'aintob'] : ['openOnline', 'aintob', 'filesOnline'];

  return `${head}${toolArea}${lists}${prose}${faqHtml(p.faq, c, lang)}${related}${sistersHtml(lang, c, sisterSet)}`;
}

function legalHtml(page: PageDef, lang: Lang, c: Content): string {
  const L = c.legal;
  const p = c.pages[page.id];
  if (page.id === 'privacy') {
    return `<div class="container legal"><h1>${esc(p.h1)}</h1><p class="page-head__lead">${inline(L.privacyLead, lang)}</p><div class="prose">${blocksHtml(L.privacy, lang)}<p class="muted">${esc(L.updated)}</p></div></div>`;
  }
  return `<div class="container legal"><h1>${esc(p.h1)}</h1><p class="page-head__lead">${esc(L.imprintLead)}</p><div class="prose">
<h2>Angaben gemäß § 5 DDG</h2>
<address class="legal__address">file-size.com<br>c/o Andreas Dittes<br>Bautzener Str. 35<br>10829 Berlin<br>${esc(LANG_META[lang].country)}</address>
<h2>${esc(L.contact)}</h2><p>E-Mail: <a href="mailto:${LEGAL_EMAIL}">${LEGAL_EMAIL}</a></p>
${L.note ? `<p class="muted">${esc(L.note)}</p>` : ''}</div></div>`;
}

/* ------------------------------------------------------------ document */

function clientConfig(page: PageDef, lang: Lang, c: Content): string {
  const links: Record<string, string> = {};
  for (const id of ['home', 'compress', 'compress-pdf', 'compress-image', 'compress-video', 'compress-audio', 'compress-zip', 'increase', 'units', 'limits']) links[id] = pageUrl(id, lang);
  for (const pl of PLATFORMS) if (hasLang(`limit-${pl.id}`, lang)) links[`limit-${pl.id}`] = pageUrl(`limit-${pl.id}`, lang);
  const cfg = {
    lang,
    page: page.id,
    t: c.ui.tool,
    kinds: c.ui.kinds,
    imageFormats: c.ui.imageFormats,
    limitLabels: c.limitLabels,
    links,
    openOnline: SISTERS.openOnline(lang),
    aintob: SISTERS.aintob(lang),
  };
  return `<script type="application/json" id="fs-config">${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>`;
}

export const CSP =
  "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'";

export function renderPage(page: PageDef, lang: Lang, assets: Assets): string {
  const c = CONTENT[lang];
  const p = c.pages[page.id];
  if (!p) throw new Error(`Missing copy for page "${page.id}" in ${lang}`);
  const url = SITE_URL + pageUrl(page.id, lang);
  const title = page.id === 'home' ? `${p.title} | ${SITE_NAME}` : `${p.title} | ${SITE_NAME}`;
  const own = langsOf(page);
  const alternates =
    own.length > 1
      ? [...own.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}${pageUrl(page.id, l)}">`), `<link rel="alternate" hreflang="x-default" href="${SITE_URL}${pageUrl(page.id, own.includes('en') ? 'en' : own[0])}">`].join('\n')
      : '';
  const noindex = page.group === 'legal' ? '<meta name="robots" content="noindex, follow">' : '';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.description)}">
${noindex}
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${LANG_META[lang].og}">
<meta property="og:image" content="${SITE_URL}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#5A3FD6">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
${assets.css.map((h) => `<link rel="stylesheet" href="${h}">`).join('\n')}
<script type="module" src="${assets.js}"></script>
${jsonLd(page, lang, c)}
</head>
<body class="page-${page.group}">
<a class="skip-link" href="#main">${esc(c.ui.nav.skip)}</a>
<div class="site">
${header(page, lang, c)}
<main id="main" class="site-main">
${mainHtml(page, lang, c)}
</main>
${footer(lang, c)}
</div>
${clientConfig(page, lang, c)}
</body>
</html>`;
}

export { PAGES, LANGS };
