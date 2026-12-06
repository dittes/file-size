/**
 * Upload / attachment limits. Shared by the pages (tables) and the client (checks).
 * Update CHECKED whenever the values are reviewed. Values are per file unless
 * the label says otherwise. Sizes are stored in bytes.
 */

export const CHECKED = '2026-12';

/** Base64 + MIME overhead when a file travels as an e-mail attachment. */
export const EMAIL_OVERHEAD = 1.37;

const MB = 1000 * 1000;
const MiB = 1024 * 1024;
const GB = 1000 * MB;

export interface LimitEntry {
  /** label key, translated in the content files (limitLabels) */
  key: string;
  bytes: number;
  /** e-mail attachment: the file itself must be ~27 % smaller than the limit */
  email?: boolean;
  /** the limit as the service writes it, when that differs from the exact bytes (Discord says "10 MB" but means 10 MiB) */
  stated?: string;
}

export interface Platform {
  id: string;
  name: string;
  /** Only shown in these languages (local services). Default: all. */
  langs?: Array<'en' | 'de' | 'cs' | 'pl'>;
  limits: LimitEntry[];
  /** index of the entry used for "fits?" checks and "compress to fit" */
  main: number;
}

export const PLATFORMS: Platform[] = [
  {
    id: 'outlook',
    name: 'Outlook',
    limits: [
      { key: 'outlookCom', bytes: 20 * MB, email: true },
      { key: 'exchangeOnline', bytes: 35 * MB, email: true },
      { key: 'oneDriveLink', bytes: 250 * GB },
    ],
    main: 0,
  },
  {
    id: 'gmail',
    name: 'Gmail',
    limits: [
      { key: 'gmailSend', bytes: 25 * MB, email: true },
      { key: 'gmailReceive', bytes: 50 * MB, email: true },
      { key: 'driveLink', bytes: 5000 * GB },
    ],
    main: 0,
  },
  {
    id: 'email',
    name: 'E-mail',
    limits: [
      { key: 'gmail', bytes: 25 * MB, email: true },
      { key: 'outlookCom', bytes: 20 * MB, email: true },
      { key: 'yahoo', bytes: 25 * MB, email: true },
      { key: 'icloud', bytes: 20 * MB, email: true },
      { key: 'proton', bytes: 25 * MB, email: true },
    ],
    main: 1,
  },
  {
    id: 'discord',
    name: 'Discord',
    limits: [
      { key: 'discordFree', bytes: 10 * MiB, stated: '10 MB' },
      { key: 'discordBasic', bytes: 50 * MiB, stated: '50 MB' },
      { key: 'discordNitro', bytes: 500 * MiB, stated: '500 MB' },
    ],
    main: 0,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    limits: [
      { key: 'whatsappDoc', bytes: 2 * GB },
      { key: 'whatsappStatus', bytes: 16 * MB },
    ],
    main: 0,
  },
  { id: 'teams', name: 'Microsoft Teams', limits: [{ key: 'teamsFile', bytes: 250 * GB }], main: 0 },
  { id: 'slack', name: 'Slack', limits: [{ key: 'slackFile', bytes: 1 * GB }], main: 0 },
  {
    id: 'github',
    name: 'GitHub',
    limits: [
      { key: 'githubWeb', bytes: 25 * MB },
      { key: 'githubPush', bytes: 100 * MB },
      { key: 'githubIssue', bytes: 10 * MB },
      { key: 'githubRelease', bytes: 2 * 1024 * MiB, stated: '2 GB' },
    ],
    main: 1,
  },
  {
    id: 'telegram',
    name: 'Telegram',
    limits: [
      { key: 'telegramFree', bytes: 2000 * MiB, stated: '2 GB' },
      { key: 'telegramPremium', bytes: 4000 * MiB, stated: '4 GB' },
    ],
    main: 0,
  },
  {
    id: 'wetransfer',
    name: 'WeTransfer',
    limits: [
      { key: 'wetransferFree', bytes: 3 * GB },
      { key: 'wetransferStarter', bytes: 300 * GB },
    ],
    main: 0,
  },
  {
    id: 'icloud',
    name: 'iCloud Mail',
    limits: [
      { key: 'icloud', bytes: 20 * MB, email: true },
      { key: 'mailDrop', bytes: 5 * GB },
    ],
    main: 0,
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    limits: [
      { key: 'linkedinVideo', bytes: 5 * GB },
      { key: 'linkedinAd', bytes: 500 * MB },
    ],
    main: 0,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    limits: [{ key: 'youtubeVideo', bytes: 256 * GB }],
    main: 0,
  },
  {
    id: 'webde',
    name: 'WEB.DE',
    langs: ['de'],
    limits: [
      { key: 'webdeFree', bytes: 20 * MB, email: true },
      { key: 'webdePremium', bytes: 100 * MB, email: true },
    ],
    main: 0,
  },
  {
    id: 'elster',
    name: 'ELSTER',
    langs: ['de'],
    limits: [
      { key: 'elsterFile', bytes: 10 * MB },
      { key: 'elsterTotal', bytes: 14 * MB },
    ],
    main: 0,
  },
  {
    id: 'datova-schranka',
    name: 'Datová schránka',
    langs: ['cs'],
    limits: [
      { key: 'dsStandard', bytes: 20 * MB },
      { key: 'dsLarge', bytes: 100 * MB },
    ],
    main: 0,
  },
];

export const PLATFORM_BY_ID = new Map(PLATFORMS.map((p) => [p.id, p]));

/** The biggest file that still fits under a limit entry. */
export function usableBytes(e: LimitEntry): number {
  return e.email ? Math.floor(e.bytes / EMAIL_OVERHEAD) : e.bytes;
}

/** Badges on the checker: [platform id, entry index]. */
export const CHECKER_BADGES: Array<[string, number]> = [
  ['discord', 0],
  ['outlook', 0],
  ['gmail', 0],
  ['github', 1],
  ['slack', 0],
  ['whatsapp', 0],
];
