/** Small animation helpers. Everything respects prefers-reduced-motion. */

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeOutExpo = (x: number) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));

/** Animates a number from → to, calling render(value) on every frame. */
export function tween(from: number, to: number, ms: number, render: (v: number) => void, ease = easeOutExpo): Promise<void> {
  if (reduced() || ms <= 0) {
    render(to);
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      render(from + (to - from) * ease(p));
      if (p < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reduced() ? 0 : ms));

/** Ripple ring at a point inside an element. */
export function ripple(host: HTMLElement, x?: number, y?: number) {
  if (reduced()) return;
  const r = host.getBoundingClientRect();
  const span = document.createElement('span');
  span.className = 'ripple';
  span.style.left = `${(x ?? r.left + r.width / 2) - r.left}px`;
  span.style.top = `${(y ?? r.top + r.height / 2) - r.top}px`;
  host.append(span);
  span.addEventListener('animationend', () => span.remove());
}

/** Emits small "byte" squares from an element while running; returns a stop function. */
export function byteStream(host: HTMLElement, source: () => DOMRect | null, color?: string): () => void {
  if (reduced()) return () => {};
  let alive = true;
  const spawn = () => {
    if (!alive) return;
    const hr = host.getBoundingClientRect();
    const sr = source();
    if (sr && hr.width) {
      const n = 2;
      for (let i = 0; i < n; i++) {
        const b = document.createElement('span');
        b.className = 'byte';
        if (color) b.style.background = color;
        const fromLeft = Math.random() < 0.5;
        const x0 = (fromLeft ? sr.left : sr.right) - hr.left;
        const y0 = sr.top - hr.top + Math.random() * sr.height;
        b.style.left = `${x0}px`;
        b.style.top = `${y0}px`;
        host.append(b);
        const dx = (fromLeft ? -1 : 1) * (30 + Math.random() * 90);
        const dy = -20 - Math.random() * 70;
        const rot = Math.random() * 360;
        b.animate(
          [
            { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
            { transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(0.4)`, opacity: 0 },
          ],
          { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.22,1,.36,1)' },
        ).onfinish = () => b.remove();
      }
    }
    setTimeout(spawn, 90);
  };
  spawn();
  return () => {
    alive = false;
  };
}

/** A short burst of confetti from the centre of an element. */
export function confetti(host: HTMLElement, at?: DOMRect) {
  if (reduced()) return;
  const hr = host.getBoundingClientRect();
  const r = at ?? hr;
  const cx = r.left + r.width / 2 - hr.left;
  const cy = r.top + r.height / 2 - hr.top;
  const colors = ['#5a3fd6', '#18a36b', '#f5b400', '#e8553e', '#2f8fd6', '#8b74f0'];
  for (let i = 0; i < 28; i++) {
    const c = document.createElement('span');
    c.className = 'confetti';
    c.style.left = `${cx}px`;
    c.style.top = `${cy}px`;
    c.style.background = colors[i % colors.length];
    host.append(c);
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 120;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist * 0.6 - 40;
    c.animate(
      [
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: 0.7 },
        { transform: `translate(${dx * 1.1}px, ${dy + 60}px) rotate(${Math.random() * 900}deg)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.3,1)' },
    ).onfinish = () => c.remove();
  }
}
