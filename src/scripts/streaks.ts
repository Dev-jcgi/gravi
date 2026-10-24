// Fondo de rayas horizontales que se deslizan despacio (señal del Vacío).
export function montarRayas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cs = getComputedStyle(document.documentElement);
  let colores = [cs.getPropertyValue('--accent').trim(), cs.getPropertyValue('--pink').trim(), cs.getPropertyValue('--cyan').trim()];
  type Raya = { x: number; y: number; l: number; v: number; a: number; c: number; f: number };
  let rayas: Raya[] = [];
  let w = 0;
  let h = 0;
  let visible = true;

  const crear = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rayas = [];
    const filas = Math.floor(h / 7);
    for (let i = 0; i < filas; i++) {
      // más densas hacia los bordes, casi vacías en el centro (donde va el texto)
      const y = i * 7 + 3;
      const n = Math.random() < 0.55 ? 1 + Math.floor(Math.random() * 3) : 0;
      for (let k = 0; k < n; k++) {
        const borde = Math.random() < 0.5 ? Math.random() * w * 0.32 : w - Math.random() * w * 0.32;
        rayas.push({ x: Math.random() < 0.8 ? borde : Math.random() * w, y, l: 14 + Math.random() * 110, v: (Math.random() - 0.5) * 0.25, a: 0.05 + Math.random() * 0.28, c: Math.random() < 0.75 ? 0 : Math.random() < 0.6 ? 1 : 2, f: Math.random() * Math.PI * 2 });
      }
    }
  };

  const pintar = (t: number) => {
    ctx.clearRect(0, 0, w, h);
    for (const r of rayas) {
      if (!reduce) {
        r.x += r.v;
        if (r.x > w + 120) r.x = -120;
        if (r.x < -120) r.x = w + 120;
      }
      const parpadeo = reduce ? 1 : 0.65 + 0.35 * Math.sin(t / 900 + r.f);
      ctx.globalAlpha = r.a * parpadeo;
      ctx.fillStyle = colores[r.c];
      ctx.fillRect(r.x, r.y, r.l, 2);
    }
    ctx.globalAlpha = 1;
  };

  const bucle = (t: number) => {
    if (visible) pintar(t);
    if (!reduce) requestAnimationFrame(bucle);
  };

  crear();
  if (reduce) pintar(0);
  else requestAnimationFrame(bucle);
  new ResizeObserver(() => { crear(); if (reduce) pintar(0); }).observe(canvas);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(canvas);
  new MutationObserver(() => {
    const c2 = getComputedStyle(document.documentElement);
    colores = [c2.getPropertyValue('--accent').trim(), c2.getPropertyValue('--pink').trim(), c2.getPropertyValue('--cyan').trim()];
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
