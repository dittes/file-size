/** Video and audio re-encoding with WebCodecs via Mediabunny (runs in the worker). */
import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Conversion,
  Input,
  Mp3OutputFormat,
  Mp4OutputFormat,
  Output,
  canEncodeAudio,
  getFirstEncodableAudioCodec,
  getFirstEncodableVideoCodec,
} from 'mediabunny';
import { registerMp3Encoder } from '@mediabunny/mp3-encoder';
import { EngineError, baseName, type EngineOptions, type EngineResult, type Level, type Progress } from './types.ts';

let mp3Ready = false;
async function ensureMp3() {
  if (mp3Ready) return;
  if (!(await canEncodeAudio('mp3'))) registerMp3Encoder();
  mp3Ready = true;
}

export interface Running {
  cancel?: () => Promise<void>;
}

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** bits per pixel per frame at 30 fps for each level (H.264) */
const BPP: Record<Level, number> = { light: 0.13, balanced: 0.08, strong: 0.045 };
const SHORT_SIDE: Record<Level, number> = { light: 2160, balanced: 1080, strong: 720 };
const AUDIO_BPS: Record<Level, number> = { light: 160_000, balanced: 128_000, strong: 96_000 };

export async function compressVideo(file: File, opts: EngineOptions, progress: Progress, running: Running): Promise<EngineResult> {
  progress(0.02, 'read');
  if (typeof VideoEncoder === 'undefined') throw new EngineError('noVideoEncoder');
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const vt = await input.getPrimaryVideoTrack();
  if (!vt) throw new EngineError('generic', 'No video track');
  const at = await input.getPrimaryAudioTrack();
  const duration = Math.max(0.1, await input.computeDuration());
  progress(0.05, 'analyze');

  const srcW = vt.displayWidth;
  const srcH = vt.displayHeight;
  const srcShort = Math.min(srcW, srcH);
  const srcBps = (file.size * 8) / duration;

  let videoBps: number;
  let audioBps = at ? AUDIO_BPS[opts.level] : 0;
  let short: number;

  if (opts.target) {
    if (file.size <= opts.target) return { blob: file, name: file.name, kept: true, notes: [] };
    const total = (opts.target * 8 * 0.94) / duration;
    if (at) audioBps = total > 1_500_000 ? 128_000 : total > 500_000 ? 96_000 : total > 200_000 ? 64_000 : 48_000;
    videoBps = Math.max(60_000, total - audioBps);
    // largest standard size that keeps at least ~0.035 bits per pixel at 30 fps
    const sizes = [2160, 1440, 1080, 720, 540, 480, 360, 240].filter((s) => s <= srcShort);
    short = sizes.find((s) => videoBps / ((s * (16 / 9)) * s * 30) >= 0.035) ?? sizes[sizes.length - 1] ?? srcShort;
  } else {
    short = Math.min(srcShort, SHORT_SIDE[opts.level]);
    const scale = short / srcShort;
    const px = srcW * scale * srcH * scale;
    videoBps = Math.min(px * 30 * BPP[opts.level], srcBps * (opts.level === 'light' ? 0.6 : opts.level === 'balanced' ? 0.45 : 0.28));
    videoBps = Math.max(150_000, videoBps);
  }
  const scale = Math.min(1, short / srcShort);
  const width = even(srcW * scale);
  const height = even(srcH * scale);

  const codec = await getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9', 'av1'], { width, height, bitrate: Math.round(videoBps) });
  if (!codec) throw new EngineError('noVideoEncoder');
  const audioCodec = at ? await getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: Math.min(2, at.numberOfChannels), sampleRate: at.sampleRate, bitrate: audioBps }) : null;

  const attempt = async (vbps: number): Promise<Blob> => {
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
    const conversion = await Conversion.init({
      input,
      output,
      video: { width, height, fit: 'fill', codec, bitrate: Math.round(vbps), forceTranscode: true, keyFrameInterval: 4 },
      audio: at && audioCodec ? { codec: audioCodec, bitrate: audioBps, numberOfChannels: Math.min(2, at.numberOfChannels), forceTranscode: true } : { discard: true },
    });
    if (!conversion.isValid) throw new EngineError('noVideoEncoder', conversion.discardedTracks.map((d) => d.reason).join(', '));
    running.cancel = () => conversion.cancel();
    conversion.onProgress = (p) => progress(0.06 + p * 0.9, 'encode');
    await conversion.execute();
    return new Blob([output.target.buffer!], { type: 'video/mp4' });
  };

  let blob = await attempt(videoBps);
  if (opts.target && blob.size > opts.target) {
    blob = await attempt(videoBps * (opts.target / blob.size) * 0.93);
  }
  progress(0.99, 'pack');
  const name = `${baseName(file.name)}.mp4`;
  if (blob.size >= file.size && !opts.target) return { blob: file, name: file.name, kept: true, notes: [] };
  return { blob, name, notes: /\.mp4$/i.test(file.name) ? [] : ['outputNote'], format: 'MP4', targetMissed: !!opts.target && blob.size > opts.target };
}

const MP3_RATES = [32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320].map((k) => k * 1000);
const MP3_BPS: Record<Level, number> = { light: 192_000, balanced: 128_000, strong: 64_000 };

export async function compressAudio(file: File, opts: EngineOptions, progress: Progress, running: Running): Promise<EngineResult> {
  progress(0.02, 'read');
  await ensureMp3();
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const at = await input.getPrimaryAudioTrack();
  if (!at) throw new EngineError('generic', 'No audio track');
  const duration = Math.max(0.1, await input.computeDuration());
  progress(0.06, 'analyze');
  const srcBps = (file.size * 8) / duration;

  let bps = MP3_BPS[opts.level];
  if (opts.target) {
    if (file.size <= opts.target) return { blob: file, name: file.name, kept: true, notes: [] };
    const want = (opts.target * 8 * 0.97) / duration;
    bps = [...MP3_RATES].reverse().find((r) => r <= want) ?? 32_000;
  }
  const isMp3 = at.codec === 'mp3';
  if (isMp3 && bps >= srcBps * 0.95 && !opts.target) return { blob: file, name: file.name, kept: true, notes: [] };

  const output = new Output({ format: new Mp3OutputFormat(), target: new BufferTarget() });
  const channels = opts.level === 'strong' || bps <= 64_000 ? 1 : Math.min(2, at.numberOfChannels);
  const conversion = await Conversion.init({
    input,
    output,
    audio: { codec: 'mp3', bitrate: bps, numberOfChannels: channels, forceTranscode: true },
    video: { discard: true },
  });
  if (!conversion.isValid) throw new EngineError('generic', conversion.discardedTracks.map((d) => d.reason).join(', '));
  running.cancel = () => conversion.cancel();
  conversion.onProgress = (p) => progress(0.08 + p * 0.9, 'encode');
  await conversion.execute();
  const blob = new Blob([output.target.buffer!], { type: 'audio/mpeg' });
  progress(0.99, 'pack');
  if (blob.size >= file.size) return { blob: file, name: file.name, kept: true, notes: [] };
  return { blob, name: `${baseName(file.name)}.mp3`, notes: isMp3 ? [] : ['outputNote'], format: 'MP3', targetMissed: !!opts.target && blob.size > opts.target };
}
