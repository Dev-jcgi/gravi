// Carrusel de la pantalla del hero: capturas reales del juego web con globos de estado
// (como las etiquetas de la oficina de munderdiffl.in), animados con anime.js.
import { animate, stagger } from 'animejs';

export function montarPantalla(root: HTMLElement) {
  const imgs = [...root.querySelectorAll<HTMLImageElement>('.screen-in img')];
  const capas = [...root.querySelectorAll<HTMLElement>('.screen-in [data-capa]')];
  const hud = root.querySelector<HTMLElement>('.screen-hud [data-hud]');
  const dots = [...root.querySelectorAll<HTMLButtonElement>('.dots button')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0;
  let timer = 0;

  const mostrar = (n: number) => {
    const prev = i;
    i = (n + imgs.length) % imgs.length;
    imgs.forEach((im, k) => {
      if (k === i) {
        im.classList.add('on');
        if (!reduce && k !== prev) animate(im, { opacity: [0, 1], scale: [1.04, 1], duration: 900, ease: 'outCubic' });
      } else if (k === prev && k !== i) {
        if (reduce) im.classList.remove('on');
        else animate(im, { opacity: [1, 0], duration: 700, ease: 'inOutSine', onComplete: () => im.classList.remove('on') });
      }
    });
    capas.forEach((c) => (c.hidden = c.dataset.capa !== String(i)));
    const burbujas = root.querySelectorAll<HTMLElement>(`[data-capa="${i}"] .bubble`);
    if (!reduce) animate(burbujas, { opacity: [0, 1], y: [10, 0], scale: [0.85, 1], duration: 500, delay: stagger(220, { start: 350 }), ease: 'outBack' });
    if (hud) hud.textContent = imgs[i].dataset.hud ?? '';
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
  };

  const programar = () => {
    clearInterval(timer);
    if (!reduce) timer = window.setInterval(() => mostrar(i + 1), 5200);
  };

  dots.forEach((d, k) => d.addEventListener('click', () => { mostrar(k); programar(); }));
  mostrar(0);
  programar();
  document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : programar()));
}
