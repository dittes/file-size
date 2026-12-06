/** Strength + target size controls shared by compress tools. */
import { icon } from '../../site/icons.ts';
import { cfg, h, num, t } from '../config.ts';
import type { Level } from '../engines/types.ts';

export interface OptionsState {
  level: Level;
  target?: number;
}

export function optionsPanel(initial: OptionsState, onChange: (s: OptionsState) => void, opts: { showTarget?: boolean; runLabel?: string; onRun?: () => void } = {}) {
  const state: OptionsState = { ...initial };
  const seg = h('div.segmented', { role: 'radiogroup', 'aria-label': t('level') });
  const levels: Array<[Level, string, string]> = [
    ['light', t('levelLight'), t('levelLightHint')],
    ['balanced', t('levelBalanced'), t('levelBalancedHint')],
    ['strong', t('levelStrong'), t('levelStrongHint')],
  ];
  const buttons = levels.map(([lv, name, hint]) => {
    const b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(lv === state.level) }, name, h('small', null, hint));
    b.classList.toggle('is-active', lv === state.level);
    b.addEventListener('click', () => {
      state.level = lv;
      for (const x of buttons) {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-checked', String(on));
      }
      onChange({ ...state });
    });
    return b;
  });
  seg.append(...buttons);
  const panel = h('div.copts', null, h('div.copts__group', null, h('span.copts__label', null, t('level')), seg));

  if (opts.showTarget !== false) {
    const input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: t('targetNone'), 'aria-label': t('target') }) as HTMLInputElement;
    const unit = h('select', { 'aria-label': 'Unit' }, h('option', { value: '1000' }, 'KB'), h('option', { value: '1000000' }, 'MB')) as HTMLSelectElement;
    if (state.target) {
      const mb = state.target >= 1_000_000;
      unit.value = mb ? '1000000' : '1000';
      input.value = (state.target / (mb ? 1_000_000 : 1000)).toLocaleString(cfg.lang, { maximumFractionDigits: 2, useGrouping: false });
    }
    const update = () => {
      const v = parseFloat(input.value.replace(',', '.'));
      state.target = Number.isFinite(v) && v > 0 ? Math.round(v * Number(unit.value)) : undefined;
      onChange({ ...state });
    };
    input.addEventListener('input', update);
    unit.addEventListener('change', update);
    panel.append(h('div.copts__group', null, h('label.copts__label', null, t('target')), h('div.target-input', null, input, unit)));
  }
  if (opts.onRun) {
    const run = h('button.btn.btn--primary.btn--lg.copts__go', { type: 'button', html: `${icon('shrink', 18)}<span>${opts.runLabel ?? t('compress')}</span>`, onclick: opts.onRun });
    panel.append(run);
  }
  if (opts.showTarget !== false) panel.append(h('p.copts__hint', null, t('targetHint')));
  return { panel, state };
}
