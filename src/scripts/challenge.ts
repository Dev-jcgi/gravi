type Reto = { d: number; t: number; items: number[] };

// Los mismos retos y opciones que muestra el nivel de velocidad del juego.
const RETOS: Reto[] = [
  { d: 12, t: 2, items: [6, 2, 4] },
  { d: 40, t: 5, items: [7, 8, 3] },
  { d: 140, t: 10, items: [1, 9, 14] },
];

export function initChallenge(root: HTMLElement) {
  let i = 0;
  const q = <T extends Element>(s: string) => root.querySelector(s) as T;
  const items = q<HTMLElement>('.js-items');
  const fb = q<HTMLElement>('.js-feedback');
  const next = q<HTMLButtonElement>('.js-next');

  const render = () => {
    const r = RETOS[i];
    q<HTMLElement>('.js-d').textContent = `${r.d} m`;
    q<HTMLElement>('.js-t').textContent = `${r.t} s`;
    q<HTMLElement>('.js-step').textContent = `${i + 1} / ${RETOS.length}`;
    fb.textContent = '';
    fb.className = 'feedback mono js-feedback';
    next.hidden = true;
    items.innerHTML = '';
    r.items.forEach((v) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'item';
      b.innerHTML = `<span class="gem" aria-hidden="true"></span>${v}<small>m/s</small>`;
      b.setAttribute('aria-label', `${v} metros por segundo`);
      b.addEventListener('click', () => choose(b, v));
      items.appendChild(b);
    });
  };

  const choose = (b: HTMLButtonElement, v: number) => {
    const r = RETOS[i];
    const ok = r.d / r.t;
    items.querySelectorAll('.item').forEach((x) => x.classList.remove('wrong', 'right'));
    if (v === ok) {
      b.classList.add('right');
      fb.textContent = `✓ ${r.d} ÷ ${r.t} = ${ok} m/s. Gravi cruza el salto.`;
      fb.classList.add('good');
      next.hidden = false;
      next.textContent = i < RETOS.length - 1 ? 'Siguiente reto →' : 'Volver a empezar ↺';
    } else {
      b.classList.add('wrong');
      const tip = v < ok ? 'muy poco: Gravi no alcanza la plataforma' : 'demasiado: Gravi se pasa de largo';
      fb.textContent = `✗ ${v} m/s es ${tip}. Prueba con d ÷ t.`;
      fb.classList.add('bad');
    }
  };

  next.addEventListener('click', () => { i = (i + 1) % RETOS.length; render(); });
  render();
}
