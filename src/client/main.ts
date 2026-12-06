import './styles/main.css';

// Close open <details> menus when clicking elsewhere or pressing Escape.
document.addEventListener('click', (e) => {
  for (const d of document.querySelectorAll<HTMLDetailsElement>('details.menu[open]')) {
    if (!d.contains(e.target as Node)) d.open = false;
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  for (const d of document.querySelectorAll<HTMLDetailsElement>('details.menu[open]')) d.open = false;
});

const root = document.getElementById('tool');
if (root) {
  const tool = root.dataset.tool;
  const load = async () => {
    switch (tool) {
      case 'checker':
        return (await import('./tools/checker.ts')).mountChecker(root);
      case 'compress':
        return (await import('./tools/compress.ts')).mountCompress(root);
      case 'limits':
        return (await import('./tools/limits.ts')).mountLimits(root);
      case 'increase':
        return (await import('./tools/increase.ts')).mountIncrease(root);
      case 'units':
        return (await import('./tools/units.ts')).mountUnits(root);
      case 'calc-video':
      case 'calc-audio':
      case 'calc-image':
      case 'calc-download':
        return (await import('./tools/calc.ts')).mountCalc(root, tool);
    }
  };
  void load();
}
