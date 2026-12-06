export type Level = 'light' | 'balanced' | 'strong';
export type Stage = 'read' | 'analyze' | 'encode' | 'pack';
export type EngineId = 'pdf' | 'image' | 'video' | 'audio' | 'office' | 'zip';

export interface EngineOptions {
  level: Level;
  /** bytes; aim below this */
  target?: number;
  out?: 'jpg' | 'png' | 'mp3';
  /** badge label from detection, e.g. "PNG" */
  label?: string;
}

export type Progress = (p: number, stage?: Stage) => void;

/** Note keys map to strings in the UI dictionary (tool.*). */
export type NoteKey = 'rasterNote' | 'zipNote' | 'outputNote' | 'animatedGif';

export interface EngineResult {
  blob: Blob;
  name: string;
  /** the original was returned because nothing smaller was possible */
  kept?: boolean;
  notes: NoteKey[];
  /** format label of the output, for "Saved as X" */
  format?: string;
  targetMissed?: boolean;
  /** PDF: image recompression was not enough for the target; main thread rasterises */
  needsRaster?: boolean;
}

export class EngineError extends Error {
  code: 'encrypted' | 'cantDecode' | 'noVideoEncoder' | 'canceled' | 'generic';
  constructor(code: EngineError['code'], message: string = code) {
    super(message);
    this.code = code;
  }
}

export const baseName = (name: string) => name.replace(/\.[^.]+$/, '') || 'file';
