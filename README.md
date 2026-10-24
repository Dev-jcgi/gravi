# Sitio web de Gravi en el Vacío

Sitio estático hecho con **Astro 7**, **anime.js**, **JointJS** y **Tailwind 4**. Se publica en **GitHub Pages**.

| Página | Qué contiene |
|---|---|
| `/` | Héroe con estrellas 3D, la torre (Gravi sube con el scroll), reto interactivo v = d/t, personajes, galería, formas de uso, video, roadmap, preguntas frecuentes y comentarios |
| `/jugar/` | El juego WebGL embebido (o "próximamente"), controles y requisitos |
| `/docentes/` | Sesión de 50 minutos, pre-test / post-test de MRU y formulario para docentes |
| `/proyecto/` | Objetivo, tecnología, roadmap detallado (desde `ROADMAP.md`), créditos y equipo |

## Desarrollo local

```bash
npm install
npm run dev
```

Abre http://localhost:4321/gravi/. `npm run build` genera `dist/`.

Antes de cada `dev` y `build`, `scripts/sync-docs.mjs` copia `ROADMAP.md` y el GDD desde la raíz del proyecto Unity. **Confirma esas copias en Git** (`src/data/ROADMAP.md`, `public/descargas/`), porque GitHub Actions no tiene acceso al proyecto Unity.

## Qué editar

| Quiero cambiar… | Archivo |
|---|---|
| Enlaces del juego, endpoint de datos, analítica, video | `src/config.ts` |
| Textos de cada piso de la torre | `src/content/niveles/*.md` |
| Preguntas frecuentes | `src/data/faq.json` |
| Roadmap resumido (tarjetas) | `src/data/roadmap.json` |
| Preguntas del pre-test / post-test | `src/pages/docentes.astro` (`preguntas`) |
| Colores y estilos | `src/styles/global.css` (tokens al inicio) |
| Equipo y créditos | `src/pages/proyecto.astro` |

## Publicar en GitHub Pages (jcgi.lat/gravi)

El sitio está listo para el repositorio `Dev-jcgi/gravi`; GitHub Pages con el dominio propio lo sirve en
`https://jcgi.lat/gravi/` (el juego vive aparte en `https://jcgi.lat/gravi-vacio/`).

1. En GitHub crea el repositorio vacío **gravi** en la cuenta Dev-jcgi.
2. En *Settings → Pages → Source* elige **GitHub Actions**.
3. Desde esta carpeta:
   ```bash
   git remote add origin https://github.com/Dev-jcgi/gravi.git
   git push -u origin main
   ```
   El workflow `.github/workflows/deploy.yml` compila con `SITE_URL=https://jcgi.lat` y `BASE_PATH=/gravi`.

## Diseño y animación

- Estilo: fondo oscuro con rayas (canvas), titulares Inter Tight, interfaz JetBrains Mono, detalles Press Start 2P.
- Animaciones: **anime.js 4.5** (`src/scripts/motion.ts`, `pantalla.ts`).
- Diagramas de arquitectura, recorrido y ciclo de aprendizaje: **JointJS** (`src/scripts/diagramas.ts`, `src/components/Diagramas.astro`).

## Conectar los servicios (opcionales y gratuitos)

### Comentarios y pre/post test → Google Sheets
1. Sigue las instrucciones al inicio de `integraciones/apps-script/Code.gs`.
2. Pega la URL `/exec` en `src/config.ts` → `sheetsEndpoint`.
3. Las respuestas llegan a las pestañas `comentario` y `test` de tu hoja.

Mientras `sheetsEndpoint` esté vacío, los formularios se muestran en modo demostración; el botón "Solo ver mi puntaje" del test funciona igual.

### Datos del juego (tesis) → Google Sheets
1. Copia `integraciones/unity/TelemetriaWeb.cs` a `Assets/Scripts/` del proyecto Unity.
2. Agrégalo a un GameObject de la escena `Prologue` y pega la misma URL `/exec` en el campo **endpoint**.
3. Registra eventos desde otros scripts, por ejemplo en `Puzzle.PuzzleCompletado()`:
   ```csharp
   TelemetriaWeb.Registrar("puzzle_completado", "Time_Level 1", valor: tiempoRestante);
   ```
   Los eventos llegan a la pestaña `evento`, agrupados por un identificador de sesión anónimo.

### Analítica → GoatCounter
1. Crea una cuenta en https://www.goatcounter.com (gratis, sin cookies).
2. Pega tu código (la parte `xxx` de `xxx.goatcounter.com`) en `src/config.ts` → `goatcounterCode`.

## Subir el juego WebGL

- **Dentro de este sitio:** copia el build de Unity (`index.html`, `Build/`, `TemplateData/`) a `public/juego/` y pon `gameBuildInSite: true` en `src/config.ts`. Activa **Decompression Fallback** en Unity, porque GitHub Pages no envía cabeceras de compresión.
- **En itch.io:** pon la URL en `gameUrl` (y en `itchUrl` si quieres el botón alternativo).

## Video de presentación

Cuando tengas el MP4 renderizado, cópialo a `public/assets/video/gravi-presentacion.mp4` y pon `videoReady: true` en `src/config.ts`.
