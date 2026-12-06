/** Reference numbers used by guide tables and calculators (shared by all languages). */

/** Typical bitrates in Mbit/s for good-looking 30 fps video. */
export const VIDEO_BITRATES: Array<{ res: string; h264: number; h265: number; av1: number }> = [
  { res: '480p', h264: 2.5, h265: 1.4, av1: 1.1 },
  { res: '720p', h264: 5, h265: 2.8, av1: 2.2 },
  { res: '1080p', h264: 8, h265: 4.5, av1: 3.5 },
  { res: '1440p', h264: 16, h265: 9, av1: 7 },
  { res: '4K', h264: 40, h265: 20, av1: 16 },
];

/** MB (decimal) per minute for a bitrate in Mbit/s. */
export const mbPerMinute = (mbps: number) => (mbps * 60) / 8;

export const RESOLUTIONS: Array<{ id: string; w: number; h: number }> = [
  { id: '480p', w: 854, h: 480 },
  { id: '720p', w: 1280, h: 720 },
  { id: '1080p', w: 1920, h: 1080 },
  { id: '1440p', w: 2560, h: 1440 },
  { id: '4K', w: 3840, h: 2160 },
  { id: '8K', w: 7680, h: 4320 },
];

/** Bits per pixel at 30 fps "good quality" for H.264; others are relative factors. */
export const CODEC_FACTOR: Record<string, number> = { h264: 1, h265: 0.55, vp9: 0.6, av1: 0.42, prores: 18 };

/** Typical bytes per pixel for a 12 MP photo, by format. */
export const IMAGE_BPP: Array<{ id: string; low: number; high: number }> = [
  { id: 'bmp', low: 3, high: 3 },
  { id: 'png', low: 1.2, high: 2 },
  { id: 'jpg90', low: 0.25, high: 0.4 },
  { id: 'jpg75', low: 0.12, high: 0.2 },
  { id: 'heic', low: 0.08, high: 0.2 },
  { id: 'webp', low: 0.08, high: 0.16 },
  { id: 'avif', low: 0.05, high: 0.1 },
];

export const SPEEDS_MBPS = [1, 10, 16, 50, 100, 250, 1000];
