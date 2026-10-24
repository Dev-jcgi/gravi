// Diagramas de diseño y arquitectura del juego: JointJS dibuja los nodos y enlaces,
// anime.js anima su aparición, el trazo de los enlaces y los "paquetes" que viajan por ellos.
import { dia, shapes } from '@joint/core';
import { animate, stagger, svg, createTimeline } from 'animejs';

type Tipo = 'unity' | 'tool' | 'data' | 'web' | 'cloud' | 'nivel' | 'narrativa' | 'aula' | 'ciclo' | 'centro';
type Nodo = { id: string; t: string; d?: string; tipo: Tipo; w?: number };
type Arista = { de: string; a: string; txt?: string };
type Pos = Record<string, [number, number]>;
type Diagrama = {
  nombre: string;
  nodos: Nodo[];
  aristas: Arista[];
  pos: Pos;
  posMovil: Pos;
  notas: Record<string, string>;
  leyenda: [Tipo, string][];
  secuencial?: boolean;
};

const ANCHO = 230;
const ALTO = 72;

const ARQUITECTURA: Diagrama = {
  nombre: 'arquitectura',
  nodos: [
    { id: 'unity', t: 'Unity 6 · juego original', d: '13 escenas .unity, prefabs,\nsprites, voces y animaciones', tipo: 'unity' },
    { id: 'gdd', t: 'GDD v2 y guion', d: 'retos, textos y decisiones', tipo: 'unity' },
    { id: 'exp', t: 'exportar_unity.py', d: 'aplana escenas y prefabs\n(YAML → coordenadas Phaser)', tipo: 'tool' },
    { id: 'anim', t: 'unity_anim · timeline', d: 'segundos de textos, voces\ny cinemáticas', tipo: 'tool' },
    { id: 'build', t: 'build_assets.py', d: 'hojas de Gravi, audio\ny fuente Press Start 2P', tipo: 'tool' },
    { id: 'assets', t: 'public/assets/unity', d: '8 escenas JSON\n61 atlas (≈ 6 MB)', tipo: 'data' },
    { id: 'seq', t: 'data/secuencias.js', d: 'prólogo, transiciones\ne intros de cada nivel', tipo: 'data' },
    { id: 'phaser', t: 'Phaser 3.90 + Vite', d: 'Boot → Escenario → NivelBase\nTutorial · Tiempo · Distancia · Velocidad', tipo: 'web', w: 270 },
    { id: 'fire', t: 'Firebase · Firestore', d: 'telemetría anónima\n(sin datos personales)', tipo: 'cloud' },
    { id: 'gh', t: 'GitHub Actions → Pages', d: 'jcgi.lat/gravi-vacio', tipo: 'cloud' },
    { id: 'nav', t: 'Navegador', d: 'teclado · sin instalar', tipo: 'aula' },
  ],
  aristas: [
    { de: 'unity', a: 'exp', txt: '.unity' },
    { de: 'unity', a: 'anim', txt: '.anim' },
    { de: 'unity', a: 'build', txt: 'audio' },
    { de: 'gdd', a: 'seq', txt: 'textos' },
    { de: 'exp', a: 'assets', txt: 'JSON + atlas' },
    { de: 'anim', a: 'seq', txt: 'tiempos' },
    { de: 'build', a: 'assets' },
    { de: 'assets', a: 'phaser' },
    { de: 'seq', a: 'phaser' },
    { de: 'phaser', a: 'nav', txt: 'juego' },
    { de: 'phaser', a: 'fire', txt: 'eventos' },
    { de: 'phaser', a: 'gh', txt: 'dist/' },
    { de: 'gh', a: 'nav', txt: 'publica' },
  ],
  pos: {
    unity: [0, 70], gdd: [0, 330],
    exp: [300, 0], anim: [300, 150], build: [300, 300],
    assets: [600, 70], seq: [600, 280],
    phaser: [900, 150], fire: [900, 330], gh: [900, 450],
    nav: [1230, 150],
  },
  posMovil: {
    unity: [0, 0], gdd: [260, 0],
    exp: [0, 130], anim: [260, 130], build: [0, 260],
    assets: [0, 390], seq: [260, 390],
    phaser: [100, 520], fire: [0, 660], gh: [260, 660],
    nav: [130, 790],
  },
  notas: {
    unity: 'La fuente de verdad: el juego de la tesis hecho en Unity. La versión web no se dibujó a mano; se leyó de aquí.',
    gdd: 'El documento de diseño fija los retos: 70 s para el retrato, 100 m de camino correcto, v = d / t.',
    exp: 'Lee cada escena .unity con sus prefabs anidados y exporta cada sprite, colisión, zona y script con su posición exacta.',
    anim: 'Extrae de los AnimationClip y Timeline de Unity los segundos en que aparece cada texto y suena cada voz.',
    build: 'Prepara las animaciones de Gravi, la música, las 34 voces, los efectos y la fuente del juego.',
    assets: 'Lo que el navegador descarga: la descripción de cada escena y las texturas recortadas a lo que se usa.',
    seq: 'Guion sincronizado: qué línea aparece, dónde y cuándo, igual que en Unity.',
    phaser: 'El motor web: construye la escena exportada, coloca a Gravi, la cámara, los diálogos, el portal y cada mecánica.',
    fire: 'Cada partida envía eventos anónimos (tiempos, caminos, ítems elegidos) para la evaluación de la tesis.',
    gh: 'Cada cambio en el repositorio se compila y se publica solo en GitHub Pages.',
    nav: 'El estudiante juega en Chrome, Edge o Firefox, sin instalar nada.',
  },
  leyenda: [['unity', 'Unity (origen)'], ['tool', 'Herramientas Python'], ['data', 'Datos exportados'], ['web', 'Motor web'], ['cloud', 'Servicios'], ['aula', 'Jugador']],
};

const RECORRIDO: Diagrama = {
  nombre: 'recorrido',
  secuencial: true,
  nodos: [
    { id: 'pro', t: 'Prólogo', d: 'la voz de I.N.', tipo: 'narrativa' },
    { id: 'menu', t: 'Menú', d: 'Gravi frente a la luna', tipo: 'narrativa' },
    { id: 'tut', t: 'Tutorial', d: 'moverse, saltar,\nempujar la caja', tipo: 'nivel' },
    { id: 't0', t: 'Transición', d: 'el diario del abuelo', tipo: 'narrativa' },
    { id: 'tie', t: 'Nivel 1 · Tiempo', d: 'retrato 4 × 4\nen 70 s', tipo: 'nivel' },
    { id: 't1', t: 'Transición', d: '“Tiempo, distancia…”', tipo: 'narrativa' },
    { id: 'dis', t: 'Nivel 2 · Distancia', d: '3 caminos · 100 m\nTP a los 40 s', tipo: 'nivel' },
    { id: 't3', t: 'Transición', d: '“todo debe medirse”', tipo: 'narrativa' },
    { id: 'vel', t: 'Nivel 3 · Velocidad', d: '12/2 · 40/5 · 140/10\nv = d / t', tipo: 'nivel' },
    { id: 't4', t: 'Transición', d: '“Entiendo ahora”', tipo: 'narrativa' },
    { id: 'pre', t: 'PreFinal', d: 'el ascensor', tipo: 'narrativa' },
    { id: 'fin', t: 'Final', d: 'los recuerdos de I.N.', tipo: 'narrativa' },
    { id: 'aula', t: 'Aula educativa', d: 'repaso de MRU', tipo: 'aula' },
  ],
  aristas: [],
  pos: {},
  posMovil: {},
  notas: {
    pro: 'Siete líneas del abuelo sobre fondo negro, con su voz y el piano de apertura.',
    menu: 'La ilustración de Gravi de espaldas frente a la luna.',
    tut: 'Se aprenden los controles: la caja sobre el botón activa la plataforma que lleva al portal.',
    t0: 'Gravi lee el diario: “el vacío…, vacío…, vacío…”.',
    tie: 'Arrastrar 16 piezas del retrato del abuelo antes de que el reloj llegue a 00:00.',
    t1: '“El diario habla de fórmulas. Tiempo, distancia… ¿Qué es lo que viene?”',
    dis: 'Cada caja mide 10 m. Solo el camino de 100 m lleva al portal; a los 40 s Gravi se teletransporta.',
    t3: '“Encontré otra entrada en su diario… hablaba de distancia.”',
    vel: 'Tres saltos: el ítem correcto es la velocidad d ÷ t. Los demás no alcanzan.',
    t4: '“El viaje fue un reflejo. De él… y de mí.”',
    pre: 'Gravi sale del portal y sube al ascensor mientras caen bloques de la torre.',
    fin: 'Reloj de arena, flecha A → B y la fórmula de la velocidad: los recuerdos de I.N.',
    aula: 'New repasa tiempo, distancia y velocidad con los ejemplos de cada nivel.',
  },
  leyenda: [['narrativa', 'Narrativa'], ['nivel', 'Nivel jugable'], ['aula', 'Repaso']],
};
// recorrido en zigzag: 5 / 5 / 3 en escritorio, 2 columnas en celular
RECORRIDO.nodos.forEach((n, i) => {
  if (i) RECORRIDO.aristas.push({ de: RECORRIDO.nodos[i - 1].id, a: n.id });
  const fila = Math.floor(i / 5);
  const col = i % 5;
  RECORRIDO.pos[n.id] = [(fila % 2 ? 4 - col : col) * 270, fila * 170];
  const f2 = Math.floor(i / 2);
  const c2 = i % 2;
  RECORRIDO.posMovil[n.id] = [(f2 % 2 ? 1 - c2 : c2) * 270, f2 * 130];
});

const CICLO: Diagrama = {
  nombre: 'ciclo',
  nodos: [
    { id: 'reto', t: '1 · Reto', d: 'un salto imposible,\nun reloj, tres caminos', tipo: 'ciclo' },
    { id: 'medir', t: '2 · Medir', d: 'cronómetro, contador\nde metros, vista general', tipo: 'ciclo' },
    { id: 'calc', t: '3 · Calcular', d: 'v = d / t', tipo: 'ciclo' },
    { id: 'act', t: '4 · Actuar', d: 'mover la pieza, elegir\nel camino o el ítem', tipo: 'ciclo' },
    { id: 'retro', t: '5 · Retroalimentación', d: 'caer y reaparecer,\nteletransporte, portal', tipo: 'ciclo' },
    { id: 'mru', t: 'Movimiento Rectilíneo Uniforme', d: 'tiempo · distancia · velocidad', tipo: 'centro', w: 280 },
  ],
  aristas: [
    { de: 'reto', a: 'medir' }, { de: 'medir', a: 'calc' }, { de: 'calc', a: 'act' },
    { de: 'act', a: 'retro' }, { de: 'retro', a: 'reto', txt: 'otra vez' },
  ],
  pos: {},
  posMovil: {},
  notas: {
    reto: 'Primero aparece el problema: la fórmula llega después, como herramienta para pasar.',
    medir: 'El juego da instrumentos: el reloj del rompecabezas, el contador “Distancia: N mts.” y la vista de 15 s de cada salto.',
    calc: 'Con los datos del enunciado (12 m en 2 s) el estudiante calcula la velocidad necesaria.',
    act: 'La decisión se juega: tomar el ítem de 6, de 8 o de 14 m/s; elegir el camino de 100 m.',
    retro: 'El error no se castiga con una marca roja: Gravi cae, reaparece y lo intenta otra vez.',
    mru: 'Los tres conceptos de la tesis, uno por nivel, y la Aula educativa para cerrarlos.',
  },
  leyenda: [['ciclo', 'Paso del ciclo'], ['centro', 'Concepto']],
};
['reto', 'medir', 'calc', 'act', 'retro'].forEach((id, i) => {
  const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
  CICLO.pos[id] = [470 + Math.cos(ang) * 330 - ANCHO / 2, 250 + Math.sin(ang) * 210 - ALTO / 2];
  CICLO.posMovil[id] = [40, 130 + i * 120];
});
CICLO.pos.mru = [470 - 140, 250 - ALTO / 2];
CICLO.posMovil.mru = [15, 0];

export const DIAGRAMAS: Record<string, Diagrama> = { arquitectura: ARQUITECTURA, recorrido: RECORRIDO, ciclo: CICLO };

function colores() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  const tipo: Record<Tipo, string> = {
    unity: v('--ink-2'), tool: v('--cyan'), data: '#ffd34d', web: v('--accent'), cloud: v('--pink'),
    nivel: v('--accent'), narrativa: v('--cyan'), aula: v('--ok'), ciclo: v('--accent'), centro: v('--cyan'),
  };
  return { tipo, surface: v('--surface'), surface2: v('--surface-2'), ink: v('--ink'), ink2: v('--ink-2'), ink3: v('--ink-3'), line: v('--line-2'), bg: v('--bg-2'), accent: v('--accent') };
}

export function montarDiagramas(root: HTMLElement) {
  const cont = root.querySelector<HTMLElement>('.diagram-paper')!;
  const nota = root.querySelector<HTMLElement>('.diagram-note')!;
  const leyenda = root.querySelector<HTMLElement>('.diagram-legend')!;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-diagrama]')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let actual = 'arquitectura';
  let paper: dia.Paper | null = null;
  let animaciones: { pause: () => unknown; revert?: () => unknown }[] = [];
  let visto = false;

  const limpiar = () => {
    animaciones.forEach((a) => (a.revert ? a.revert() : a.pause()));
    animaciones = [];
    paper?.remove();
    paper = null;
    cont.innerHTML = '';
  };

  const dibujar = () => {
    limpiar();
    const d = DIAGRAMAS[actual];
    const c = colores();
    const movil = cont.clientWidth < 760;
    const graph = new dia.Graph({}, { cellNamespace: shapes });
    const el = document.createElement('div');
    cont.appendChild(el);
    paper = new dia.Paper({
      el, model: graph, width: cont.clientWidth, height: cont.clientHeight, gridSize: 1, interactive: false,
      background: { color: 'transparent' }, cellViewNamespace: shapes, async: false,
      defaultConnectionPoint: { name: 'boundary', args: { offset: 4 } },
    });

    const celdas: Record<string, dia.Element> = {};
    for (const n of d.nodos) {
      const [x, y] = (movil ? d.posMovil : d.pos)[n.id];
      const color = c.tipo[n.tipo];
      const w = n.w ?? ANCHO;
      const lineas = (n.d ?? '').split('\n').length;
      const nodo = new shapes.standard.HeaderedRectangle({
        position: { x, y },
        size: { width: w, height: 30 + 16 * lineas + 14 },
        attrs: {
          body: { fill: c.surface, stroke: color, strokeWidth: 1.5, rx: 9, ry: 9 },
          header: { fill: c.surface2, stroke: color, strokeWidth: 1.5, rx: 9, ry: 9, height: 30 },
          headerText: { text: n.t, fill: color, fontFamily: 'JetBrains Mono, monospace', fontSize: 12.5, fontWeight: 700 },
          bodyText: { text: n.d ?? '', fill: c.ink2, fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, lineHeight: 16, x: 'calc(0.5*w)', y: 'calc(0.5*h+15)', textAnchor: 'middle', textVerticalAnchor: 'middle' },
        },
      });
      nodo.set('nid', n.id);
      celdas[n.id] = nodo;
    }
    graph.addCells(Object.values(celdas));
    const enlaces = d.aristas.map((a) => {
      const l = new shapes.standard.Link({
        source: { id: celdas[a.de].id },
        target: { id: celdas[a.a].id },
        router: d.nombre === 'ciclo' && !movil ? { name: 'normal' } : { name: 'manhattan', args: { padding: 14, step: 10 } },
        connector: d.nombre === 'ciclo' && !movil ? { name: 'curve' } : { name: 'rounded', args: { radius: 10 } },
        attrs: { line: { stroke: c.line, strokeWidth: 2, targetMarker: { type: 'path', d: 'M 9 -4.5 0 0 9 4.5 z', fill: c.line, stroke: 'none' } } },
      });
      if (a.txt) {
        l.appendLabel({
          attrs: {
            text: { text: a.txt, fill: c.ink3, fontFamily: 'JetBrains Mono, monospace', fontSize: 10.5 },
            rect: { fill: c.bg, stroke: 'none' },
          },
          position: { distance: 0.62 },
        });
      }
      return l;
    });
    graph.addCells(enlaces);
    paper.transformToFitContent({ padding: movil ? 12 : 26, maxScale: 1.05, minScale: 0.3, horizontalAlign: 'middle', verticalAlign: 'middle' });

    // leyenda y nota
    leyenda.innerHTML = d.leyenda.map(([t, txt]) => `<span><i style="background:${c.tipo[t]}"></i>${txt}</span>`).join('');
    nota.textContent = 'Pasa el cursor o toca un nodo para ver qué hace.';

    // resalta un nodo y sus enlaces
    const resaltar = (id: string | null) => {
      for (const l of enlaces) {
        const on = id && (l.source().id === celdas[id]?.id || l.target().id === celdas[id]?.id);
        l.attr('line/stroke', on ? c.accent : c.line);
        l.attr('line/targetMarker/fill', on ? c.accent : c.line);
      }
      for (const [nid, e] of Object.entries(celdas)) e.attr('body/strokeWidth', nid === id ? 3 : 1.5);
    };
    paper.on('element:pointerenter element:pointerclick', (v: dia.ElementView) => {
      const id = v.model.get('nid');
      nota.textContent = d.notas[id] ?? '';
      resaltar(id);
    });
    paper.on('element:pointerleave', () => resaltar(null));

    if (reduce) return;
    const vistasN = Object.values(celdas).map((e) => e.findView(paper!).el as unknown as HTMLElement);
    const vistasL = enlaces.map((l) => l.findView(paper!) as dia.LinkView);
    const trazos = vistasL.map((v) => v.el.querySelector('[joint-selector="line"]') as SVGPathElement);
    vistasN.forEach((v) => (v.style.opacity = '0'));
    vistasL.forEach((v) => ((v.el as unknown as HTMLElement).style.opacity = '0'));

    const tl = createTimeline({ autoplay: false });
    tl.add(vistasN, { opacity: [0, 1], duration: 500, ease: 'outCubic', delay: stagger(d.secuencial ? 70 : 90) });
    tl.add(vistasL.map((v) => v.el), { opacity: [0, 1], duration: 200 }, '-=300');
    tl.add(svg.createDrawable(trazos), { draw: ['0 0', '0 1'], duration: 700, ease: 'inOutQuad', delay: stagger(d.secuencial ? 60 : 50) }, '<<');
    animaciones.push(tl);

    // paquetes que recorren los enlaces
    const paquete = (v: dia.LinkView, color: string) => {
      const ns = 'http://www.w3.org/2000/svg';
      const g = document.createElementNS(ns, 'g');
      const halo = document.createElementNS(ns, 'circle');
      halo.setAttribute('r', '9');
      halo.setAttribute('fill', color);
      halo.setAttribute('opacity', '0.22');
      const punto = document.createElementNS(ns, 'circle');
      punto.setAttribute('r', '4');
      punto.setAttribute('fill', color);
      g.append(halo, punto);
      g.style.opacity = '0';
      v.el.appendChild(g);
      return g;
    };
    const arrancarPaquetes = () => {
      if (d.secuencial) {
        // un solo paquete recorre todo el juego, escena por escena
        const tp = createTimeline({ loop: true, loopDelay: 600 });
        vistasL.forEach((v, i) => {
          const g = paquete(v, c.accent);
          tp.add(g, { opacity: [{ to: 1, duration: 80 }, { to: 1, duration: 520 }, { to: 0, duration: 80 }], ...svg.createMotionPath(trazos[i]), duration: 680, ease: 'linear' });
        });
        animaciones.push(tp);
      } else {
        vistasL.forEach((v, i) => {
          const color = c.tipo[d.nodos.find((n) => celdas[n.id].id === enlaces[i].source().id)!.tipo];
          const g = paquete(v, color);
          animaciones.push(animate(g, {
            ...svg.createMotionPath(trazos[i]),
            opacity: [{ to: 1, duration: 150 }, { to: 1, duration: 1300 }, { to: 0, duration: 250 }],
            duration: 1700, ease: 'inOutSine', loop: true, loopDelay: 900 + (i % 4) * 250, delay: 400 + i * 180,
          }));
        });
      }
    };
    tl.then(arrancarPaquetes);
    if (visto) tl.play();
  };

  // se dibuja y anima al entrar en pantalla
  new IntersectionObserver((entradas, obs) => {
    if (!entradas.some((e) => e.isIntersecting)) return;
    obs.disconnect();
    visto = true;
    dibujar();
  }, { threshold: 0.25 }).observe(root);

  tabs.forEach((b) => b.addEventListener('click', () => {
    actual = b.dataset.diagrama!;
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === b)));
    visto = true;
    dibujar();
  }));

  let ancho = cont.clientWidth;
  new ResizeObserver(() => {
    if (Math.abs(cont.clientWidth - ancho) < 40 || !visto) return;
    ancho = cont.clientWidth;
    dibujar();
  }).observe(cont);
  new MutationObserver(() => visto && dibujar()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
