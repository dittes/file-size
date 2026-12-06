import { h, num, t } from '../config.ts';

const UNITS: Array<{ id: string; factor: number; group: 'dec' | 'bin' | 'bit' }> = [
  { id: 'B', factor: 1, group: 'dec' },
  { id: 'KB', factor: 1e3, group: 'dec' },
  { id: 'MB', factor: 1e6, group: 'dec' },
  { id: 'GB', factor: 1e9, group: 'dec' },
  { id: 'TB', factor: 1e12, group: 'dec' },
  { id: 'KiB', factor: 1024, group: 'bin' },
  { id: 'MiB', factor: 1024 ** 2, group: 'bin' },
  { id: 'GiB', factor: 1024 ** 3, group: 'bin' },
  { id: 'TiB', factor: 1024 ** 4, group: 'bin' },
  { id: 'bit', factor: 1 / 8, group: 'bit' },
  { id: 'kbit', factor: 1e3 / 8, group: 'bit' },
  { id: 'Mbit', factor: 1e6 / 8, group: 'bit' },
  { id: 'Gbit', factor: 1e9 / 8, group: 'bit' },
];

function pretty(v: number): string {
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs >= 1e15 || abs < 1e-6) return v.toExponential(3);
  const digits = abs >= 1000 ? 0 : abs >= 1 ? 4 : 8;
  return num(v, digits);
}

export function mountUnits(root: HTMLElement) {
  const input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: '1' }) as HTMLInputElement;
  const unit = h('select', null, ...UNITS.map((u) => h('option', { value: u.id }, u.id))) as HTMLSelectElement;
  unit.value = 'MB';
  input.id = 'units-value';
  unit.id = 'units-unit';
  const form = h('div.form-grid', null, h('div.field', null, h('label', { for: 'units-value' }, t('value')), input), h('div.field', null, h('label', { for: 'units-unit' }, t('unit')), unit));

  const makeTable = (title: string, group: 'dec' | 'bin' | 'bit') => {
    const tbody = h('tbody');
    const rows = new Map<string, { tr: HTMLTableRowElement; td: HTMLTableCellElement }>();
    for (const u of UNITS.filter((x) => x.group === group || (group !== 'bit' && x.id === 'B'))) {
      const td = h('td');
      const tr = h('tr', null, h('th', { scope: 'row' }, u.id), td);
      rows.set(u.id, { tr, td });
      tbody.append(tr);
    }
    const el = h('div.table-wrap', null, h('table.table.units-table', null, h('thead', null, h('tr', null, h('th', { colspan: '2' }, title))), tbody));
    return { el, rows };
  };
  const dec = makeTable(t('decimal'), 'dec');
  const bin = makeTable(t('binary'), 'bin');
  const bits = makeTable(t('bits'), 'bit');
  root.replaceChildren(form, h('div.units-grid', null, dec.el, bin.el), h('div.units-grid', null, bits.el));

  const update = () => {
    const v = parseFloat(input.value.replace(',', '.'));
    const b = (Number.isFinite(v) ? v : 0) * UNITS.find((u) => u.id === unit.value)!.factor;
    for (const tbl of [dec, bin, bits]) {
      for (const [id, { tr, td }] of tbl.rows) {
        const u = UNITS.find((x) => x.id === id)!;
        const text = pretty(b / u.factor);
        if (td.textContent !== text) {
          td.textContent = text;
          tr.classList.remove('flash');
          void tr.offsetWidth;
          tr.classList.add('flash');
        }
        tr.classList.toggle('is-hit', id === unit.value);
      }
    }
  };
  input.addEventListener('input', update);
  unit.addEventListener('change', update);
  update();
}
