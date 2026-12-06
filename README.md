# file-size.com

Everything about file size, in English, German, Czech and Polish. Drop a file to see its exact size and where it fits (Gmail, Outlook, Discord …), compress PDFs, images, video, audio and Office files, or pad a file up to a minimum size. Everything runs in the browser; nothing is uploaded.

The site plan and keyword clusters are in [docs/SITE-PLAN.md](docs/SITE-PLAN.md).

## Develop

Needs Node 23.6 or newer (the page build runs TypeScript directly).

```bash
npm install
npm run build      # type-check, bundle the client, prerender 307 pages into dist/
npm run preview    # serve dist/ on http://localhost:4174
```

## How it is built

- `src/site/` – page registry (`pages.ts`), localised slugs, limits and reference data, and the HTML renderer. Copy for each language lives in `src/site/content/<lang>.ts`; every language file is typed against the English one, so a missing key fails the build.
- `scripts/build-pages.ts` – prerenders every page for every language, plus `sitemap.xml` (with hreflang), `robots.txt`, `404.html` and the root language redirect.
- `src/client/` – the browser code: drop zone, file checker, animated compression view, calculators. Compression runs in a Web Worker (`engines/`): images with OffscreenCanvas, PDFs with pdf-lib (pdf.js for the raster fallback), video and audio with WebCodecs via mediabunny, Office files and ZIP with fflate.
- Fonts (Inter) are self-hosted; the page loads nothing from third-party hosts.

## Deploy

`.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages on every push to `main`. In the repository settings, set **Pages → Source** to **GitHub Actions**; `public/CNAME` sets the custom domain.

## Updating limits

Platform limits are in `src/site/limits.ts`, with the review date in `CHECKED`. Labels per language are in each content file's `limitLabels`.
