/** Links to pages on the sister sites, per language (urls and titles taken from those sites). */
import type { Lang } from './i18n.ts';

export interface FamilyLink { url: string; label: string }
export const FAMILY: Record<string, Record<Lang, FamilyLink>> = {
  'oh-merge': {
    en: { url: "https://ohfis.com/en/merge-pdf/", label: "Merge PDF files" },
    de: { url: "https://ohfis.com/de/pdf-zusammenfuegen/", label: "PDF-Dateien zusammenfügen" },
    cs: { url: "https://ohfis.com/cs/spojit-pdf/", label: "Spojit soubory PDF" },
    pl: { url: "https://ohfis.com/pl/polacz-pdf/", label: "Połącz pliki PDF" },
  },
  'oh-split': {
    en: { url: "https://ohfis.com/en/split-pdf/", label: "Split PDF" },
    de: { url: "https://ohfis.com/de/pdf-teilen/", label: "PDF teilen" },
    cs: { url: "https://ohfis.com/cs/rozdelit-pdf/", label: "Rozdělit PDF" },
    pl: { url: "https://ohfis.com/pl/podziel-pdf/", label: "Podziel PDF" },
  },
  'oh-pdf2word': {
    en: { url: "https://ohfis.com/en/pdf-to-word/", label: "Convert PDF to Word" },
    de: { url: "https://ohfis.com/de/pdf-in-word/", label: "PDF in Word umwandeln" },
    cs: { url: "https://ohfis.com/cs/pdf-na-word/", label: "Převést PDF na Word" },
    pl: { url: "https://ohfis.com/pl/pdf-na-word/", label: "Konwertuj PDF na Word" },
  },
  'oh-pdf2jpg': {
    en: { url: "https://ohfis.com/en/pdf-to-jpg/", label: "Convert PDF to JPG" },
    de: { url: "https://ohfis.com/de/pdf-in-jpg/", label: "PDF in JPG umwandeln" },
    cs: { url: "https://ohfis.com/cs/pdf-na-jpg/", label: "Převést PDF na JPG" },
    pl: { url: "https://ohfis.com/pl/pdf-na-jpg/", label: "Konwertuj PDF na JPG" },
  },
  'oh-protect': {
    en: { url: "https://ohfis.com/en/protect-pdf/", label: "Protect a PDF with a password" },
    de: { url: "https://ohfis.com/de/pdf-verschluesseln/", label: "PDF mit Passwort schützen" },
    cs: { url: "https://ohfis.com/cs/zaheslovat-pdf/", label: "Zabezpečit PDF heslem" },
    pl: { url: "https://ohfis.com/pl/zabezpiecz-pdf/", label: "Zabezpiecz PDF hasłem" },
  },
  'oh-ocr': {
    en: { url: "https://ohfis.com/en/ocr-pdf/", label: "OCR PDF: make scans searchable" },
    de: { url: "https://ohfis.com/de/pdf-ocr/", label: "PDF OCR: Scans durchsuchbar machen" },
    cs: { url: "https://ohfis.com/cs/ocr-pdf/", label: "OCR PDF: prohledávatelné skeny" },
    pl: { url: "https://ohfis.com/pl/ocr-pdf/", label: "OCR PDF: przeszukiwalne skany" },
  },
  'oo-pdf': {
    en: { url: "https://open-online.com/en/pdf", label: "Open PDF Online" },
    de: { url: "https://open-online.com/de/pdf", label: "PDF online öffnen" },
    cs: { url: "https://open-online.com/cs/pdf", label: "Otevřít PDF online" },
    pl: { url: "https://open-online.com/pl/pdf", label: "Otwórz PDF online" },
  },
  'oo-jpg': {
    en: { url: "https://open-online.com/en/jpg", label: "Open JPG Online" },
    de: { url: "https://open-online.com/de/jpg", label: "JPG online öffnen" },
    cs: { url: "https://open-online.com/cs/jpg", label: "Otevřít JPG online" },
    pl: { url: "https://open-online.com/pl/jpg", label: "Otwórz JPG online" },
  },
  'oo-png': {
    en: { url: "https://open-online.com/en/png", label: "Open PNG Online" },
    de: { url: "https://open-online.com/de/png", label: "PNG online öffnen" },
    cs: { url: "https://open-online.com/cs/png", label: "Otevřít PNG online" },
    pl: { url: "https://open-online.com/pl/png", label: "Otwórz PNG online" },
  },
  'oo-heic': {
    en: { url: "https://open-online.com/en/heic", label: "Open HEIC Online" },
    de: { url: "https://open-online.com/de/heic", label: "HEIC online öffnen" },
    cs: { url: "https://open-online.com/cs/heic", label: "Otevřít HEIC online" },
    pl: { url: "https://open-online.com/pl/heic", label: "Otwórz HEIC online" },
  },
  'oo-webp': {
    en: { url: "https://open-online.com/en/webp", label: "Open WebP Online" },
    de: { url: "https://open-online.com/de/webp", label: "WebP online öffnen" },
    cs: { url: "https://open-online.com/cs/webp", label: "Otevřít WebP online" },
    pl: { url: "https://open-online.com/pl/webp", label: "Otwórz WebP online" },
  },
  'oo-mp4': {
    en: { url: "https://open-online.com/en/mp4", label: "Open MP4 Online" },
    de: { url: "https://open-online.com/de/mp4", label: "MP4 online öffnen" },
    cs: { url: "https://open-online.com/cs/mp4", label: "Otevřít MP4 online" },
    pl: { url: "https://open-online.com/pl/mp4", label: "Otwórz MP4 online" },
  },
  'oo-mov': {
    en: { url: "https://open-online.com/en/mov", label: "Open MOV Online" },
    de: { url: "https://open-online.com/de/mov", label: "MOV online öffnen" },
    cs: { url: "https://open-online.com/cs/mov", label: "Otevřít MOV online" },
    pl: { url: "https://open-online.com/pl/mov", label: "Otwórz MOV online" },
  },
  'oo-mp3': {
    en: { url: "https://open-online.com/en/mp3", label: "Open MP3 Online" },
    de: { url: "https://open-online.com/de/mp3", label: "MP3 online öffnen" },
    cs: { url: "https://open-online.com/cs/mp3", label: "Otevřít MP3 online" },
    pl: { url: "https://open-online.com/pl/mp3", label: "Otwórz MP3 online" },
  },
  'oo-wav': {
    en: { url: "https://open-online.com/en/wav", label: "Open WAV Online" },
    de: { url: "https://open-online.com/de/wav", label: "WAV online öffnen" },
    cs: { url: "https://open-online.com/cs/wav", label: "Otevřít WAV online" },
    pl: { url: "https://open-online.com/pl/wav", label: "Otwórz WAV online" },
  },
  'oo-flac': {
    en: { url: "https://open-online.com/en/flac", label: "Open FLAC Online" },
    de: { url: "https://open-online.com/de/flac", label: "FLAC online öffnen" },
    cs: { url: "https://open-online.com/cs/flac", label: "Otevřít FLAC online" },
    pl: { url: "https://open-online.com/pl/flac", label: "Otwórz FLAC online" },
  },
  'oo-m4a': {
    en: { url: "https://open-online.com/en/m4a", label: "Open M4A Online" },
    de: { url: "https://open-online.com/de/m4a", label: "M4A online öffnen" },
    cs: { url: "https://open-online.com/cs/m4a", label: "Otevřít M4A online" },
    pl: { url: "https://open-online.com/pl/m4a", label: "Otwórz M4A online" },
  },
  'oo-webm': {
    en: { url: "https://open-online.com/en/webm", label: "Open WebM Online" },
    de: { url: "https://open-online.com/de/webm", label: "WebM online öffnen" },
    cs: { url: "https://open-online.com/cs/webm", label: "Otevřít WebM online" },
    pl: { url: "https://open-online.com/pl/webm", label: "Otwórz WebM online" },
  },
  'oo-docx': {
    en: { url: "https://open-online.com/en/docx", label: "Open DOCX Online" },
    de: { url: "https://open-online.com/de/docx", label: "DOCX online öffnen" },
    cs: { url: "https://open-online.com/cs/docx", label: "Otevřít DOCX online" },
    pl: { url: "https://open-online.com/pl/docx", label: "Otwórz DOCX online" },
  },
  'oo-pptx': {
    en: { url: "https://open-online.com/en/pptx", label: "Open PPTX Online" },
    de: { url: "https://open-online.com/de/pptx", label: "PPTX online öffnen" },
    cs: { url: "https://open-online.com/cs/pptx", label: "Otevřít PPTX online" },
    pl: { url: "https://open-online.com/pl/pptx", label: "Otwórz PPTX online" },
  },
  'oo-xlsx': {
    en: { url: "https://open-online.com/en/xlsx", label: "Open XLSX Online" },
    de: { url: "https://open-online.com/de/xlsx", label: "XLSX online öffnen" },
    cs: { url: "https://open-online.com/cs/xlsx", label: "Otevřít XLSX online" },
    pl: { url: "https://open-online.com/pl/xlsx", label: "Otwórz XLSX online" },
  },
  'oo-zip': {
    en: { url: "https://open-online.com/en/zip", label: "Open ZIP Online" },
    de: { url: "https://open-online.com/de/zip", label: "ZIP online öffnen" },
    cs: { url: "https://open-online.com/cs/zip", label: "Otevřít ZIP online" },
    pl: { url: "https://open-online.com/pl/zip", label: "Otwórz ZIP online" },
  },
  'ab-heic2jpg': {
    en: { url: "https://aintob.com/en/image/heic-to-jpg/", label: "HEIC to JPG Converter" },
    de: { url: "https://aintob.com/de/image/heic-to-jpg/", label: "HEIC in JPG umwandeln" },
    cs: { url: "https://aintob.com/cs/image/heic-to-jpg/", label: "Převodník HEIC na JPG" },
    pl: { url: "https://aintob.com/pl/image/heic-to-jpg/", label: "Konwerter HEIC na JPG" },
  },
  'ab-webp2jpg': {
    en: { url: "https://aintob.com/en/image/webp-to-jpg/", label: "WebP to JPG Converter" },
    de: { url: "https://aintob.com/de/image/webp-to-jpg/", label: "WebP in JPG umwandeln" },
    cs: { url: "https://aintob.com/cs/image/webp-to-jpg/", label: "Převodník WebP na JPG" },
    pl: { url: "https://aintob.com/pl/image/webp-to-jpg/", label: "Konwerter WebP na JPG" },
  },
  'ab-png2jpg': {
    en: { url: "https://aintob.com/en/image/png-to-jpg/", label: "PNG to JPG Converter" },
    de: { url: "https://aintob.com/de/image/png-to-jpg/", label: "PNG in JPG umwandeln" },
    cs: { url: "https://aintob.com/cs/image/png-to-jpg/", label: "Převodník PNG na JPG" },
    pl: { url: "https://aintob.com/pl/image/png-to-jpg/", label: "Konwerter PNG na JPG" },
  },
  'ab-jpg2webp': {
    en: { url: "https://aintob.com/en/image/jpg-to-webp/", label: "JPG to WebP Converter" },
    de: { url: "https://aintob.com/de/image/jpg-to-webp/", label: "JPG in WebP umwandeln" },
    cs: { url: "https://aintob.com/cs/image/jpg-to-webp/", label: "Převodník JPG na WebP" },
    pl: { url: "https://aintob.com/pl/image/jpg-to-webp/", label: "Konwerter JPG na WebP" },
  },
  'ab-jpg2pdf': {
    en: { url: "https://aintob.com/en/document/jpg-to-pdf/", label: "JPG to PDF Converter" },
    de: { url: "https://aintob.com/de/document/jpg-to-pdf/", label: "JPG in PDF umwandeln" },
    cs: { url: "https://aintob.com/cs/document/jpg-to-pdf/", label: "Převodník JPG na PDF" },
    pl: { url: "https://aintob.com/pl/document/jpg-to-pdf/", label: "Konwerter JPG na PDF" },
  },
  'ab-heic2pdf': {
    en: { url: "https://aintob.com/en/document/heic-to-pdf/", label: "HEIC to PDF Converter" },
    de: { url: "https://aintob.com/de/document/heic-to-pdf/", label: "HEIC in PDF umwandeln" },
    cs: { url: "https://aintob.com/cs/document/heic-to-pdf/", label: "Převodník HEIC na PDF" },
    pl: { url: "https://aintob.com/pl/document/heic-to-pdf/", label: "Konwerter HEIC na PDF" },
  },
  'ab-mp4': {
    en: { url: "https://aintob.com/en/video/mp4-converter/", label: "MP4 Converter" },
    de: { url: "https://aintob.com/de/video/mp4-converter/", label: "MP4-Konverter" },
    cs: { url: "https://aintob.com/cs/video/mp4-converter/", label: "Převodník MP4" },
    pl: { url: "https://aintob.com/pl/video/mp4-converter/", label: "Konwerter MP4" },
  },
  'ab-mov': {
    en: { url: "https://aintob.com/en/video/mov-converter/", label: "MOV Converter" },
    de: { url: "https://aintob.com/de/video/mov-converter/", label: "MOV-Konverter" },
    cs: { url: "https://aintob.com/cs/video/mov-converter/", label: "Převodník MOV" },
    pl: { url: "https://aintob.com/pl/video/mov-converter/", label: "Konwerter MOV" },
  },
  'ab-webm': {
    en: { url: "https://aintob.com/en/video/webm-converter/", label: "WebM Converter" },
    de: { url: "https://aintob.com/de/video/webm-converter/", label: "WebM-Konverter" },
    cs: { url: "https://aintob.com/cs/video/webm-converter/", label: "Převodník WebM" },
    pl: { url: "https://aintob.com/pl/video/webm-converter/", label: "Konwerter WebM" },
  },
  'ab-wav2mp3': {
    en: { url: "https://aintob.com/en/audio/wav-to-mp3/", label: "WAV to MP3 Converter" },
    de: { url: "https://aintob.com/de/audio/wav-to-mp3/", label: "WAV in MP3 umwandeln" },
    cs: { url: "https://aintob.com/cs/audio/wav-to-mp3/", label: "Převodník WAV na MP3" },
    pl: { url: "https://aintob.com/pl/audio/wav-to-mp3/", label: "Konwerter WAV na MP3" },
  },
  'ab-m4a2mp3': {
    en: { url: "https://aintob.com/en/audio/m4a-to-mp3/", label: "M4A to MP3 Converter" },
    de: { url: "https://aintob.com/de/audio/m4a-to-mp3/", label: "M4A in MP3 umwandeln" },
    cs: { url: "https://aintob.com/cs/audio/m4a-to-mp3/", label: "Převodník M4A na MP3" },
    pl: { url: "https://aintob.com/pl/audio/m4a-to-mp3/", label: "Konwerter M4A na MP3" },
  },
  'ab-mp3': {
    en: { url: "https://aintob.com/en/audio/mp3-converter/", label: "MP3 Converter" },
    de: { url: "https://aintob.com/de/audio/mp3-converter/", label: "MP3-Konverter" },
    cs: { url: "https://aintob.com/cs/audio/mp3-converter/", label: "Převodník MP3" },
    pl: { url: "https://aintob.com/pl/audio/mp3-converter/", label: "Konwerter MP3" },
  },
  'fo-exif': {
    en: { url: "https://files-online.com/en/remove-exif-metadata/", label: "Remove EXIF and metadata from photos and PDFs" },
    de: { url: "https://files-online.com/de/exif-daten-entfernen/", label: "EXIF-Daten und Metadaten entfernen" },
    cs: { url: "https://files-online.com/cs/odstranit-exif-z-fotek/", label: "Odstraňte EXIF a metadata z fotek a PDF" },
    pl: { url: "https://files-online.com/pl/usun-exif-ze-zdjec/", label: "Usuń EXIF i metadane ze zdjęć i PDF" },
  },
  'fo-zippw': {
    en: { url: "https://files-online.com/en/password-protect-zip/", label: "Create a password-protected ZIP file" },
    de: { url: "https://files-online.com/de/zip-mit-passwort/", label: "ZIP-Datei mit Passwort erstellen" },
    cs: { url: "https://files-online.com/cs/zaheslovane-zip-online/", label: "Vytvořte ZIP chráněný heslem" },
    pl: { url: "https://files-online.com/pl/zip-z-haslem/", label: "Utwórz ZIP z hasłem online" },
  },
  'fo-extract': {
    en: { url: "https://files-online.com/en/extract-archives-online/", label: "Extract ZIP, RAR and 7Z files online" },
    de: { url: "https://files-online.com/de/zip-rar-7z-entpacken/", label: "ZIP, RAR und 7Z online entpacken" },
    cs: { url: "https://files-online.com/cs/rozbalit-archiv-online/", label: "Rozbalte ZIP, RAR, 7Z a další archivy online" },
    pl: { url: "https://files-online.com/pl/rozpakuj-rar-zip-7z-online/", label: "Rozpakuj RAR, ZIP i 7Z online" },
  },
  'fo-folder': {
    en: { url: "https://files-online.com/en/folder-size-viewer/", label: "See what takes up space in a folder" },
    de: { url: "https://files-online.com/de/ordnergroesse-anzeigen/", label: "Ordnergröße anzeigen: Was belegt den Platz?" },
    cs: { url: "https://files-online.com/cs/co-zabira-misto-ve-slozce/", label: "Zjistěte, co zabírá místo ve složce" },
    pl: { url: "https://files-online.com/pl/co-zajmuje-miejsce-na-dysku/", label: "Zobacz, co zajmuje miejsce w folderze" },
  },
  'fo-meta': {
    en: { url: "https://files-online.com/en/file-metadata-viewer/", label: "See what is really inside any file" },
    de: { url: "https://files-online.com/de/datei-metadaten-anzeigen/", label: "Sieh, was wirklich in einer Datei steckt" },
    cs: { url: "https://files-online.com/cs/metadata-souboru/", label: "Zjistěte, co je v souboru doopravdy" },
    pl: { url: "https://files-online.com/pl/metadane-pliku/", label: "Zobacz, co naprawdę kryje każdy plik" },
  },
  'fo-checksum': {
    en: { url: "https://files-online.com/en/checksum-calculator/", label: "Calculate and verify file checksums" },
    de: { url: "https://files-online.com/de/pruefsumme-berechnen/", label: "Prüfsumme berechnen und Dateien prüfen" },
    cs: { url: "https://files-online.com/cs/kontrolni-soucet-souboru/", label: "Spočítejte kontrolní součet a ověřte soubor" },
    pl: { url: "https://files-online.com/pl/suma-kontrolna-pliku/", label: "Policz i sprawdź sumę kontrolną pliku" },
  },
  'cu-bandwidth': {
    en: { url: "https://culators.com/en/bandwidth-calculator/", label: "Bandwidth Calculator" },
    de: { url: "https://culators.com/de/downloadzeit-rechner/", label: "Downloadzeit-Rechner" },
    cs: { url: "https://culators.com/cz/kalkulacka-doby-prenosu/", label: "Kalkulačka doby přenosu" },
    pl: { url: "https://culators.com/pl/kalkulator-czasu-pobierania/", label: "Kalkulator czasu pobierania" },
  },
  'cu-duration': {
    en: { url: "https://culators.com/en/time-duration-calculator/", label: "Time Duration Calculator" },
    de: { url: "https://culators.com/de/zeitspannenrechner/", label: "Zeitspannenrechner" },
    cs: { url: "https://culators.com/cz/kalkulacka-casoveho-intervalu/", label: "Kalkulačka časového intervalu" },
    pl: { url: "https://culators.com/pl/kalkulator-czasu-trwania/", label: "Kalkulator czasu trwania" },
  },
  'cu-conversion': {
    en: { url: "https://culators.com/en/conversion-calculator/", label: "Conversion Calculator" },
    de: { url: "https://culators.com/de/einheitenumrechner/", label: "Einheitenumrechner" },
    cs: { url: "https://culators.com/cz/prevodnik-jednotek/", label: "Převodník jednotek" },
    pl: { url: "https://culators.com/pl/przelicznik-jednostek/", label: "Przelicznik jednostek" },
  },
  'cu-binary': {
    en: { url: "https://culators.com/en/binary-calculator/", label: "Binary Calculator" },
    de: { url: "https://culators.com/de/binaer-rechner/", label: "Binärrechner" },
    cs: { url: "https://culators.com/cz/kalkulacka-binarni/", label: "Binární kalkulačka" },
    pl: { url: "https://culators.com/pl/kalkulator-binarny/", label: "Kalkulator binarny" },
  },
  'cu-hex': {
    en: { url: "https://culators.com/en/hex-calculator/", label: "Hex Calculator" },
    de: { url: "https://culators.com/de/hexadezimal-rechner/", label: "Hexadezimalrechner" },
    cs: { url: "https://culators.com/cz/kalkulacka-hexadecimalni/", label: "Hexadecimální kalkulačka" },
    pl: { url: "https://culators.com/pl/kalkulator-szesnastkowy/", label: "Kalkulator szesnastkowy" },
  },
  'cu-percent': {
    en: { url: "https://culators.com/en/percent-calculator/", label: "Percentage Calculator" },
    de: { url: "https://culators.com/de/prozent-rechner/", label: "Prozentrechner" },
    cs: { url: "https://culators.com/cz/kalkulacka-procentni/", label: "Procentní kalkulačka" },
    pl: { url: "https://culators.com/pl/kalkulator-procentowy/", label: "Kalkulator procentowy" },
  },
};

const PDF = ['oh-merge', 'oh-split', 'oh-pdf2word', 'oh-ocr', 'oh-protect', 'oo-pdf'];
const IMAGE = ['ab-heic2jpg', 'ab-png2jpg', 'ab-jpg2webp', 'ab-jpg2pdf', 'fo-exif', 'oo-jpg'];
const VIDEO = ['ab-mp4', 'ab-mov', 'ab-webm', 'oo-mp4'];
const AUDIO = ['ab-mp3', 'ab-wav2mp3', 'ab-m4a2mp3', 'oo-mp3'];
const CALC = ['cu-bandwidth', 'cu-duration', 'cu-conversion', 'cu-percent'];

/** Sister-site links that fit a page; none where nothing fits. */
const BY_PAGE: Record<string, string[]> = {
  'compress-pdf': PDF,
  'guide-mac-pdf': PDF,
  'increase-pdf': ['oh-merge', 'oh-split', 'oo-pdf'],
  'compress-image': IMAGE,
  'compress-jpg': ['ab-jpg2webp', 'ab-jpg2pdf', 'fo-exif', 'oo-jpg'],
  'compress-png': ['ab-png2jpg', 'fo-exif', 'oo-png'],
  'compress-webp': ['ab-webp2jpg', 'oo-webp'],
  'compress-heic': ['ab-heic2jpg', 'ab-heic2pdf', 'fo-exif', 'oo-heic'],
  'increase-jpg': ['ab-jpg2pdf', 'oo-jpg'],
  'guide-image-formats': ['ab-heic2jpg', 'ab-png2jpg', 'ab-jpg2webp', 'ab-webp2jpg'],
  'compress-video': VIDEO,
  'compress-mp4': ['ab-mp4', 'oo-mp4'],
  'compress-mov': ['ab-mov', 'oo-mov'],
  'compress-mkv': ['ab-mp4'],
  'compress-webm': ['ab-webm', 'oo-webm'],
  'guide-iphone-video': ['ab-mov', 'ab-mp4', 'oo-mov'],
  'guide-video-codecs': ['ab-mp4', 'ab-webm'],
  'compress-audio': AUDIO,
  'compress-mp3': ['ab-mp3', 'oo-mp3'],
  'compress-wav': ['ab-wav2mp3', 'oo-wav'],
  'compress-flac': ['ab-mp3', 'oo-flac'],
  'compress-m4a': ['ab-m4a2mp3', 'oo-m4a'],
  'compress-word': ['oo-docx', 'oh-pdf2word'],
  'guide-word': ['oo-docx', 'oh-pdf2word'],
  'compress-powerpoint': ['oo-pptx'],
  'compress-excel': ['oo-xlsx'],
  'compress-zip': ['fo-zippw', 'fo-extract', 'oo-zip'],
  calculator: CALC,
  'calc-video': ['cu-bandwidth', 'cu-duration', 'cu-conversion'],
  'calc-audio': ['cu-duration', 'cu-conversion'],
  'calc-image': ['cu-conversion', 'cu-percent'],
  'calc-download': ['cu-bandwidth', 'cu-duration'],
  units: ['cu-conversion', 'cu-binary', 'cu-hex'],
  converter: ['cu-conversion', 'cu-binary', 'cu-hex'],
  'guide-check': ['fo-meta', 'fo-folder', 'fo-checksum'],
  'guide-disk': ['fo-folder', 'fo-meta'],
};

export function familyFor(id: string): string[] {
  if (BY_PAGE[id]) return BY_PAGE[id];
  const m = /^compress-(pdf|image|jpg|video)-/.exec(id); // target-size pages
  if (m) return BY_PAGE[`compress-${m[1]}`] ?? [];
  return [];
}
