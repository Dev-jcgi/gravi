# Roadmap — Gravi en el Vacío: del proyecto de tesis a un juego web publicado

**Proyecto:** `E:\jc-gi\Gravi_Claude` · Unity 6.5 (6000.5.0f1) · URP 2D · módulo Web instalado
**Meta:** que cualquier persona pueda jugar Gravi desde el navegador, con un sitio del proyecto y un video de presentación.
**Fecha de corte del diagnóstico:** 4 de octubre de 2026

Prioridades: **P0** bloquea la publicación · **P1** necesario para una buena primera versión · **P2** mejora posterior.
Esfuerzo: **S** ≤ medio día · **M** 1–3 días · **L** 1 semana o más.

---

## Diagnóstico actual (lo que se encontró en el proyecto)

| Área | Situación | Impacto en web |
|---|---|---|
| Control de versiones | `Gravi_Claude` no tiene Git; la migración a Unity 6.5 no tiene punto de retorno | Riesgo alto de perder trabajo |
| Tamaño | `Assets/Resources` pesa **633 MB** (audio 575 MB: soundtrack de Hollow Knight 312 MB, música ambiental en WAV 151 MB, voces 111 MB). Unity incluye en el build **todo** lo que hay en `Resources`, se use o no | Descarga inviable para web |
| Derechos de autor | Banda sonora de *Hollow Knight* dentro del proyecto; packs de sprites (CyberPunk, Ashen One) e imágenes generadas con IA (carpetas `AI-SORA`, archivos `Gemini_Generated_*`) sin licencias documentadas | No se puede publicar sin resolverlo |
| Menú principal | El botón **Play** carga `Position_Level`, escena cancelada que no está en el build | El juego falla al presionar Play |
| Botón Quit | `Application.Quit()` no hace nada en navegador | Botón muerto en web |
| Registro de datos | `GameLogger.cs` escribe en *Mis Documentos* con `File.AppendAllText` | En WebGL no se guarda nada útil para la tesis |
| Audio | El navegador bloquea el audio hasta que el jugador interactúa | Prólogo sin voz si arranca solo |
| Configuración Web | Compresión Gzip, **Decompression Fallback desactivado**, plantilla Default, `companyName: DefaultCompany` | Falla en GitHub Pages; presentación genérica |
| Código | Usa APIs obsoletas en Unity 6 (`FindObjectOfType`), scripts vacíos (`ManagerSalto`, `NewBehaviourScript`) | Avisos; deuda técnica |
| Textos | Distance: "El tiempo **solo fue solo** el comienzo"; Aula: "conduces un vehiculo" (sin tilde) | Detalles de calidad |
| Nombres de sprites | En `Sprites/Num` los archivos no coinciden con el número que dibujan (`5.png` muestra 6, `6.png` muestra 14…) | Confunde a quien edite el Nivel 3 |

---

## Fase 0 — Bloqueantes de publicación (P0)

| # | Tarea | Esfuerzo | Criterio de terminado |
|---|---|---|---|
| 0.1 | Poner el proyecto en **Git + Git LFS** (`.gitignore` de Unity; LFS para png, wav, mp3, psd) y subirlo a un repositorio privado | S | Primer commit con `Library/` excluida; el repo se clona y abre sin errores |
| 0.2 | **Reemplazar la banda sonora de Hollow Knight** y verificar la licencia de "A to Jump" y "ostcrunch". Usar música libre (CC0 / CC-BY de OpenGameArt, Pixabay Music, Kenney) o composición propia | M | Ningún audio sin licencia comprobable; créditos listos |
| 0.3 | **Inventario de licencias** de sprites, fuentes e imágenes generadas con IA (términos de uso de cada herramienta). Retirar arte de *Hollow Knight*: `Sprites/Menu/Voidheart_menu_BG.png`, `vheart_title.png` y las referencias visuales del GDD (pantallas "HOLLOW", "Cloud Step") | S | Archivo `CREDITS.md` con autor, licencia y enlace de cada recurso; ningún arte de terceros sin permiso |
| 0.4 | **Sacar de `Resources` todo lo que no se carga por código** (mover a `Assets/Audio`, `Assets/Art`…). Borrar lo que no se usa | M | `Resources` < 20 MB; el juego sigue funcionando completo |
| 0.5 | Corregir el **botón Play** para que cargue `Tutorial_Level` (o `0-Transition`) y ocultar **Quit** en WebGL (`#if UNITY_WEBGL`) | S | Play inicia la partida; Quit no aparece en navegador |
| 0.6 | Mover a una carpeta `_Archivo/` o eliminar escenas canceladas (`Position_Level`, `2-Transition`, `MainMenu-CANCELLED`) | S | Lista de Build sin referencias rotas |
| 0.7 | Recorrer el flujo completo Prólogo → Aula Educativa y confirmar que `4-Transition` lleva a `PreFinal` → `Final_Level` → `AulaEducativa` | S | Partida completa sin atajos del Editor |

## Fase 1 — Port a WebGL (P0/P1)

| # | Tarea | Prioridad | Esfuerzo | Detalle |
|---|---|---|---|---|
| 1.1 | Cambiar plataforma a **Web** y crear un perfil de build | P0 | S | Módulo Web ya instalado en 6000.5 |
| 1.2 | **Pantalla "Clic para comenzar"** antes del prólogo | P0 | S | Desbloquea el audio del navegador; también da foco al teclado dentro del iframe |
| 1.3 | **Compresión de audio**: WAV → Vorbis (calidad 50–70 %), voces en mono, música con *Streaming* | P0 | S | Reduce cientos de MB |
| 1.4 | **Texturas**: Sprite Atlas por escena, tamaño máximo 1024–2048, compresión ASTC/DXT con crunch | P1 | M | Concept art de 1920×1080 usado como sprite es lo más pesado |
| 1.5 | Configuración Player para Web: **Brotli + Decompression Fallback** (GitHub Pages no envía `Content-Encoding`), *Strip Engine Code*, *Managed Stripping: Medium*, sin excepciones en Release | P0 | S | Meta: descarga inicial < 60 MB |
| 1.6 | **Plantilla WebGL propia** con portada de Gravi, barra de carga y botón de pantalla completa; relación 16:9 | P1 | S | Coherente con el sitio web |
| 1.7 | **Escalado de UI**: Canvas Scaler en *Scale With Screen Size* (1920×1080, match 0.5) en todos los canvas | P1 | S | Se ve bien en 1366×768 y en 4K |
| 1.8 | Sustituir `GameLogger` por **telemetría web**: eventos (inicio/fin de nivel, tiempo, aciertos y errores) enviados a un endpoint (Google Apps Script + Sheets, Supabase o Unity Analytics) con aviso de consentimiento | P1 | M | Datos utilizables en la evaluación de la tesis |
| 1.9 | Actualizar APIs obsoletas (`FindObjectOfType` → `FindFirstObjectByType`), borrar scripts vacíos, revisar consola sin avisos | P2 | S | Consola limpia en el build |
| 1.10 | **Rendimiento**: medir FPS en laptop con GPU integrada; desactivar post-procesado costoso y luces 2D sobrantes en Web | P1 | M | ≥ 50 FPS estables en Chrome |
| 1.11 | **Pruebas** en Chrome, Edge, Firefox y Safari (macOS). Documentar navegadores soportados | P0 | S | Lista de compatibilidad en el sitio |

## Fase 2 — Mejoras de juego y aprendizaje (P1/P2)

| # | Mejora | Prioridad | Esfuerzo | Por qué |
|---|---|---|---|---|
| 2.1 | **Subtítulos** para todos los diálogos de voz (Prólogo, transiciones, New, Abuelo) | P1 | M | Accesibilidad; jugar sin audio en aula |
| 2.2 | **Menú de pausa** (Esc): continuar, reiniciar nivel, volver al menú, volumen | P1 | S | Indispensable en web |
| 2.3 | **Retroalimentación del cálculo** en el Nivel 3: al fallar, mostrar `v = d / t → 140 ÷ 10 = 14 m/s` | P1 | S | Convierte el error en aprendizaje |
| 2.4 | Nivel 2: mostrar los puntos **A y B** y la distancia de cada camino al terminar | P2 | S | Refuerza que la distancia se mide entre puntos |
| 2.5 | Nivel 1: pista visual al minuto y conteo de piezas colocadas | P2 | S | Reduce frustración |
| 2.6 | **Selector de niveles** desbloqueable al terminar el juego y guardado de progreso con `PlayerPrefs` | P2 | M | Permite repasar un concepto |
| 2.7 | Tutorial: textos de teclas iguales al código (A/D o flechas, Espacio, S/Ctrl, E) | P1 | S | Hoy el GDD y las pantallas pueden no coincidir |
| 2.8 | **Pre-test / post-test** opcional (5 preguntas de MRU) dentro del juego o enlazado desde el sitio | P2 | M | Evidencia de aprendizaje para la tesis |
| 2.9 | Idioma inglés con el paquete **Localization** | P2 | L | Difusión internacional |
| 2.10 | Controles táctiles para tablet | P2 | L | Uso en aula con tabletas |
| 2.11 | Renombrar sprites de `Sprites/Num` según el número que muestran | P2 | S | Mantenimiento |

## Fase 3 — Publicación y difusión

| # | Tarea | Detalle |
|---|---|---|
| 3.1 | **itch.io** (recomendado para jugar) | Proyecto HTML5, *Embed in page* 1280×720, botón de pantalla completa, capturas y GIF. Admite archivos grandes y maneja bien la compresión |
| 3.2 | **GitHub Pages** (alternativa o espejo) | Repositorio `gravi-webgl`, build con Decompression Fallback, archivo `.nojekyll` |
| 3.3 | **Sitio del proyecto** | Carpeta `Publicacion/web` de este proyecto; desplegable en GitHub Pages, Netlify o Vercel. Enlaza al juego, al GDD, al video y al roadmap |
| 3.4 | **Video de presentación** | Carpeta `Publicacion/video` (HyperFrames); exportar MP4 1080p y subir a YouTube |
| 3.5 | Página de **créditos y licencias** | Equipo, asesores, universidad, recursos de terceros |
| 3.6 | Formulario de **retroalimentación** para docentes y estudiantes | Enlazado desde el juego y el sitio |

## Fase 4 — Contenido futuro (lo que el GDD original planteaba)

- Nivel **Posición** (coordenadas X, Y) como nivel propio — la escena existe en `CANCELADO-1-Position`.
- Nivel **Aceleración** (rampas y pendientes, MRUA).
- **Modo Explorador** y **créditos interactivos** con pedestales.
- **Cargar partida** en el menú.

---

## Orden sugerido (6 semanas)

| Semana | Entregable |
|---|---|
| 1 | Fase 0 completa: Git, licencias, música nueva, `Resources` depurado, botón Play corregido |
| 2 | Primer build Web funcionando en local (1.1–1.5) |
| 3 | Plantilla propia, escalado de UI, pantalla de inicio, pruebas en navegadores |
| 4 | Subtítulos, menú de pausa, retroalimentación del Nivel 3, telemetría |
| 5 | Publicación en itch.io + sitio del proyecto + video |
| 6 | Prueba con estudiantes, ajustes y versión 1.0 |

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Perder trabajo durante la limpieza de `Resources` | Hacer 0.1 (Git) antes que nada; una rama por fase |
| Música de reemplazo que cambie la atmósfera | Elegir pistas ambientales oscuras/mecánicas similares; probar con 3–4 personas |
| Build web demasiado pesado | Medir el tamaño después de cada cambio con *Build Report*; meta < 60 MB |
| Audio que no suena en Safari | Pantalla de inicio con clic (1.2) y probar en macOS |
| Datos de estudiantes menores de edad | Telemetría anónima, sin nombres; aviso a docentes; cumplir el reglamento de la universidad |
