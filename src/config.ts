// Configuración central del sitio. Edita estos valores y vuelve a publicar.

export const CONFIG = {
  /** URL del juego web (Phaser, repositorio gravi-vacio). Vacío = "Próximamente". */
  gameUrl: 'https://jcgi.lat/gravi-vacio/',
  /** true solo si se copia un build del juego dentro de public/juego/ (ya no se usa). */
  gameBuildInSite: false,
  /** Página del juego en itch.io (opcional, se muestra como enlace alternativo). */
  itchUrl: '',
  /** Endpoint de Google Apps Script (ver integraciones/apps-script/Code.gs). Recibe comentarios y tests. */
  sheetsEndpoint: '',
  /** Código de GoatCounter (la parte "xxx" de https://xxx.goatcounter.com). Vacío = sin analítica. */
  goatcounterCode: '',
  /** Video de presentación (ruta dentro de public/). */
  videoSrc: 'assets/video/gravi-presentacion.mp4',
  videoReady: true,
  /** Presentación de la ponencia en el Foro Regional COMIE 2026 (Región Noreste). */
  ponenciaUrl: 'https://jcgi.lat/foro-2026/',
  /** Repositorio público del proyecto (opcional). */
  repoUrl: '',
  version: 'GRAVI.MRU.0.9',
};

/** Prefija una ruta con el base path de GitHub Pages. */
export const url = (path = '') => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
};
