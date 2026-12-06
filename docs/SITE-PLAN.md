# file-size.com — site plan (draft for agreement)

Status: proposal, nothing built yet. Volumes are Ubersuggest (US/global, English) from the CSV and screenshots supplied on 2026-12-06.

## 1. What the site is

**"Everything about file size"**: check a file's size, make it smaller (the money feature), make it bigger, check whether it fits a limit (Outlook, Gmail, Discord …), calculate sizes, and understand them.

Same principles as open-online.com:

- Static, prerendered site on GitHub Pages (`CNAME` → file-size.com), no backend.
- **Everything runs in the browser. Nothing is uploaded.** This is the main differentiator: almost every competitor (Adobe, Smallpdf, PDF24, FreeConvert, Kapwing, 8mb.video) uploads the file to its servers.
- No cookies, no analytics, no third-party CDNs, fonts self-hosted (Inter, same as open-online).
- English, German, Czech, Polish under `/en/ /de/ /cs/ /pl/`, `hreflang` + canonical on every page, `/` forwards to the browser language.
- Same stack as open-online (Vite + TypeScript + Preact, prerender script, sitemap, service worker), same design tokens and layout: big drop zone on top, short lead, then "how it works", FAQ, related tools.

## 2. Keyword clusters → pages

Each cluster gets **one hub page** plus child pages. One search intent = one URL; no two pages chase the same query.

### Cluster A — Compress / reduce (≈ 85% of all volume) → `/compress/`

| Keywords (vol.) | Page | Tool |
|---|---|---|
| file size reducer 110K, file size reduction 165K, file size compressor 40.5K, file size shrink 6.6K, file size reducer free 2.9K, how to file size reduce 12.1K | **`/compress/`** hub — "File size reducer" | Universal: drop any file, it routes to the right engine |
| file size reducer pdf 201K, how reduce file size of pdf 90.5K | `/compress/pdf` | PDF: recompress images, strip unused objects, choose level |
| file size reducer jpg 6.6K | `/compress/jpg` | MozJPEG quality slider, before/after |
| — | `/compress/png`, `/compress/gif`, `/compress/heic` (→ JPG/WebP) | |
| — | `/compress/image` (all formats, batch) | |
| file size reducer video 22.2K | `/compress/video` | WebCodecs re-encode (H.264/HEVC/AV1), resolution + bitrate |
| — | `/compress/mp4`, `/compress/mov` | |
| — | `/compress/audio`, `/compress/mp3`, `/compress/wav` | |
| — | `/compress/word`, `/compress/powerpoint`, `/compress/excel` | Unzip DOCX/PPTX/XLSX, recompress embedded images, rezip |
| — | `/compress/zip` | Make a folder/files smaller as a ZIP |

**Target-size pages** (high intent, low competition, each pre-sets the tool): `/compress/pdf-to-1mb`, `pdf-to-500kb`, `pdf-to-200kb`, `image-to-100kb`, `image-to-50kb`, `image-to-20kb`, `jpg-to-200kb`, `video-to-10mb` (Discord), `video-to-25mb` (email). Start with ~10; add more only when Search Console shows demand. Each needs its own copy (who asks for that size and why), otherwise Google treats them as doorway pages.

### Cluster B — Check / measure → homepage + `/checker`

| Keywords | Page |
|---|---|
| file size 9.9K, file size checker 1.6K, what are file sizes 480, how to see file size 170 | **Homepage** = checker: drop a file → exact bytes, KB/MB/GB *and* KiB/MiB, type, dimensions/duration/bitrate, "how much can it shrink?" estimate, "fits in Gmail / Outlook / Discord / WhatsApp?" badges, buttons *Compress* / *Open* (open-online) / *Convert* (aintob) |
| file size in kb 6.6K, file size in mb, file size mb or kb | `/units` — KB vs KiB, MB vs MiB, why Windows and macOS show different numbers, with a live converter |
| file size converter 4.4K, file size and format converter | `/converter` — byte unit converter (bytes ↔ KB ↔ MB ↔ GB ↔ TB, decimal and binary) with a "convert the file itself" link to /compress and aintob |

(`/checker` is not needed as its own page; the homepage owns "file size checker".)

### Cluster C — Limits → `/limits/`

| Keywords | Page |
|---|---|
| file size limit outlook 4.4K, limit file size 1K | `/limits/outlook` |
| — | `/limits/gmail`, `/limits/discord`, `/limits/whatsapp`, `/limits/email`, `/limits/teams`, `/limits/slack`, `/limits/github` |
| hub | `/limits/` — table of every platform's limit, with a drop zone that tests your file against all of them |

Each limit page: current limit (with "checked on" date), what to do if the file is too big, one-click "compress to fit" with the target pre-filled. Limits change (Discord dropped to 10 MB for free accounts), so the data lives in one JSON file with a review date.

### Cluster D — Increase → `/increase/`

| Keywords | Page |
|---|---|
| file size increaser 12.1K | `/increase/` — pad any file to an exact size |
| file size increase pdf 880 | `/increase/pdf` (padding after `%%EOF`, file stays valid) |
| — | `/increase/jpg` (forms that demand "min. 50 KB" photos: re-encode at higher quality / embed padding in a comment segment) |

Low competition and an odd niche; cheap to build.

### Cluster E — Calculators → `/calculator/`

| Keywords | Page |
|---|---|
| file size calculator 1.9K | `/calculator/` hub |
| 4k file size vs 1080p, file size vs resolution | `/calculator/video` (resolution × fps × bitrate × duration) |
| — | `/calculator/audio` (bitrate/sample rate × duration) |
| file size and pixel converter, file size vs dpi, file size and dimensions | `/calculator/image` (pixels × bit depth, print size at DPI) |
| — | `/calculator/download-time` (size ÷ connection speed) |

### Cluster F — Guides → `/guides/`

Comparison and explanation queries are small one by one but add up, earn links and feed the tools. Group so each page is substantial:

| Keywords | Page |
|---|---|
| file size png vs jpg 90, raw file size vs jpeg 110, file size and color/compression/quality | `/guides/image-formats-file-size` (PNG vs JPG vs WebP vs AVIF vs HEIC vs RAW, with a measured table) |
| file size h264 vs h265, av1 vs h264, mkv vs mp4 | `/guides/video-codecs-file-size` |
| 4k file size vs 1080p | `/guides/video-file-size-per-minute` (table: 720p/1080p/4K × codecs) |
| file size vs size on disk 50, size on disk vs disk usage | `/guides/size-on-disk` |
| normal file size, normal office file size, file sizes from smallest to largest, what are file sizes | `/guides/typical-file-sizes` (photo, song, film, Word doc, e-mail, game) |
| ls with file size 1.3K, size file linux, filesize php, filesize npm | `/guides/check-file-size` — Windows, macOS, Linux (`ls -lh`, `du`, `stat`), PHP `filesize()`, JS `file.size`, Python, Node |
| parquet file size vs csv | `/guides/csv-vs-parquet` (fits open-online's data audience; optional) |
| game with biggest file size 1K | `/guides/biggest-games` (optional, later) |

Skip: "where winds meet file size", "who files", "paper file size" / "file for a4 size paper" (paper sizes, not files), "file size deutsch/in german" (served by the German site itself).

### Page count, phase 1

~45 pages per language × 4 = ~180 prerendered pages. Phase 2 adds more target-size and limit pages driven by Search Console data.

## 3. URL and language decisions

```
/                         language router
/en/                      checker (home)
/en/compress/             reducer hub
/en/compress/pdf          …
/en/limits/outlook
/de/…  /cs/…  /pl/…
```

**Recommendation: localised slugs** for the money pages (`/de/komprimieren/pdf`, `/cs/komprimovat/pdf`, `/pl/kompresja/pdf`), unlike open-online and aintob, which reuse English slugs. German, Czech and Polish users search for "pdf verkleinern", "zmenšit pdf", "zmniejszyć pdf", and words in the URL still help a little in those markets. Cost: a slug map per language (one table, same as the routes file in open-online). If you prefer consistency with the sister sites, identical English slugs also work.

Before writing DE/CS/PL copy we should pull German, Czech and Polish keyword data (Ubersuggest per country). The volumes above are English only. The main local terms to check: *Dateigröße verkleinern / PDF verkleinern / Datei komprimieren*, *zmenšit velikost souboru / komprimovat PDF*, *zmniejszyć rozmiar pliku / kompresja PDF*.

## 4. Links to the sister sites

| From file-size.com | To | Where |
|---|---|---|
| Checker result "Open this file" | open-online.com/<lang>/<format> | homepage result card, every compress page |
| "Convert to a smaller format" (PNG→WebP, WAV→MP3, MOV→MP4, HEIC→JPG) | aintob.com/<lang>/… converter pages | compress pages, image/audio/video guides |
| Other PDF jobs (merge, split, OCR, protect) | ohfis.com PDF tools | /compress/pdf "next steps" |
| Folder sizes, duplicate files, checksums | files-online.com (`folder-size-viewer`, `find-duplicate-files`, `checksum-calculator`) | /guides/size-on-disk, /guides/check-file-size, homepage "whole folder?" link |

Back-links: open-online's File info panel shows the size → "Make it smaller" link to file-size.com; aintob converter pages → "Compress instead"; ohfis and files-online footers.

**Overlap to decide:** ohfis already has `compress-pdf`, `pdf-compress-to-size`, `image-compressor`, `video-compressor`; files-online has `compress-pdf`; aintob has `compress-image`, `resize-image`. These compete with file-size.com for the same queries. Options: (a) leave them, accept some overlap; (b) keep the tools there but point their "compress" copy and links at file-size.com, so file-size.com becomes the authority for compression. I recommend (b), done after file-size.com is live and indexed.

## 5. How the tools work (in the browser)

| Type | Engine |
|---|---|
| JPG / PNG / WebP / AVIF | jSquash (MozJPEG, OxiPNG, libwebp, libavif as WASM) in a Web Worker; target-size mode = binary search on quality |
| HEIC | libheif WASM → JPG/WebP |
| GIF | gifsicle WASM (lossy, colours, frame drop) |
| PDF | pdf-lib + own image recompression (extract embedded images → recompress → reinsert, downsample to chosen DPI), object stream/linearise cleanup. Note: Ghostscript-WASM gives better results but is AGPL; only usable if the site's source is published under AGPL |
| Video | WebCodecs (hardware encoder, fast, handles GB files) + Mediabunny for MP4/WebM demux/mux; target size → computed bitrate |
| Audio | WebCodecs AAC/Opus; MP3 via a LAME WASM build |
| DOCX / PPTX / XLSX | unzip, recompress `media/` images, rezip with max deflate |
| ZIP | fflate, level 9 |

Every result shows: before → after size, % saved, quality preview, and "still too big? try …".

## 6. Design

Copy open-online's tokens, header, drop zone, cards and footer so the family looks related; own accent colour and a simple logo (e.g. a bar shrinking). Header nav: **Compress · Check · Limits · Calculators · Guides** + language switcher. Imprint/privacy reuse open-online's legal texts with the site name changed.

## 7. Suggested build order

1. Skeleton: build pipeline, i18n, layout, homepage checker, legal pages, sitemap (all 4 languages).
2. `/compress/` hub + PDF, image (JPG/PNG), video — covers ~95% of the volume.
3. Limits (Outlook first) + target-size pages.
4. Increase, calculators, units/converter.
5. Guides.
6. Office/audio/GIF/ZIP compressors.
7. Cross-links on the sister sites.

## 8. Open decisions

1. Localised slugs or English slugs in every language?
2. Phase 1 scope as in §7, steps 1–3?
3. Sister-site overlap: option (a) or (b) in §4?
4. Pull DE/CS/PL keyword data first, or write from the English plan and adjust later?
