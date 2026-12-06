import type { Lang } from '../i18n.ts';
import type { LegalCopy, PageCopy } from './types.ts';
import * as en from './en.ts';
import * as de from './de.ts';
import * as cs from './cs.ts';
import * as pl from './pl.ts';

export type Ui = en.Ui;

export interface Content {
  ui: Ui;
  pages: Record<string, PageCopy>;
  limitLabels: Record<string, string>;
  legal: LegalCopy;
}

export const CONTENT: Record<Lang, Content> = { en, de, cs, pl };
