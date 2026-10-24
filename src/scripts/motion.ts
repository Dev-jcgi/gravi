// Animaciones del sitio con anime.js: entrada del hero, revelado al hacer scroll,
// contadores, marquesina, la subida de Gravi por la torre y parallax.
import { animate, stagger, onScroll, splitText } from 'animejs';

export function initMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    document.querySelectorAll<HTMLElement>('.reveal').forEach((el) => (el.style.opacity = '1'));
    document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => (el.textContent = el.dataset.count + (el.dataset.suffix ?? '')));
    return;
  }

  // Hero: el titular entra palabra por palabra y luego el resto
  const h1 = document.querySelector<HTMLElement>('.hero h1, .page-head h1');
  if (h1) {
    const { words } = splitText(h1, { words: { wrap: 'clip' } });
    animate(words, { y: ['100%', '0%'], duration: 1000, delay: stagger(70), ease: 'outExpo' });
  }
  const entrada = document.querySelectorAll('.hero .badges, .hero .version, .hero .lead, .hero .cta-row, .hero .fine, .page-head .kicker, .page-head .sub, .page-head .cta-row');
  animate(entrada, { opacity: [0, 1], y: [22, 0], duration: 900, delay: stagger(90, { start: 250 }), ease: 'outExpo' });
  const pantalla = document.querySelector('.screen');
  if (pantalla) animate(pantalla, { opacity: [0, 1], y: [80, 0], rotateX: [14, 0], duration: 1500, delay: 450, ease: 'outExpo' });

  // Revelado al entrar en pantalla
  document.querySelectorAll<HTMLElement>('.reveal').forEach((el) => {
    animate(el, { opacity: [0, 1], y: [30, 0], duration: 900, ease: 'outCubic', autoplay: onScroll({ target: el, enter: 'bottom-=40 top', repeat: false }) });
  });

  // Contadores
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const fin = Number(el.dataset.count);
    const suf = el.dataset.suffix ?? '';
    const obj = { v: 0 };
    animate(obj, {
      v: fin, duration: 1600, ease: 'outCubic', modifier: (v: number) => Math.round(v),
      onUpdate: () => (el.textContent = obj.v + suf),
      autoplay: onScroll({ target: el, enter: 'bottom top', repeat: false }),
    });
  });

  // Marquesina infinita
  const pista = document.querySelector<HTMLElement>('.marquee-track');
  if (pista) animate(pista, { x: ['0%', '-50%'], duration: 34000, ease: 'linear', loop: true });

  // Torre: Gravi sube por el riel siguiendo el scroll
  const escena = document.querySelector<HTMLElement>('.tower-stage');
  const escalador = document.querySelector<HTMLElement>('.climber');
  if (escena && escalador) {
    animate(escalador, {
      y: [() => escena.offsetHeight - 70, 0], ease: 'linear',
      autoplay: onScroll({ target: escena, enter: 'bottom-=30% top', leave: 'top+=40% bottom', sync: 0.6 }),
    });
  }
  document.querySelectorAll<HTMLElement>('.floor .window').forEach((w) => {
    animate(w, { x: [70, 0], opacity: [0, 1], duration: 1000, ease: 'outExpo', autoplay: onScroll({ target: w, enter: 'bottom-=60 top', repeat: false }) });
  });

  // Parallax
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const d = Number(el.dataset.parallax) || -10;
    animate(el, { y: ['0%', `${d}%`], ease: 'linear', autoplay: onScroll({ target: el, sync: true }) });
  });
}
