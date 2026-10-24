// Copia ROADMAP.md y el GDD desde la raíz del proyecto Unity (si existen) al sitio.
// En GitHub Actions el proyecto Unity no está disponible, así que se usan las copias ya versionadas.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const unity = resolve(site, '..', '..');
const copias = [
  ['ROADMAP.md', 'src/data/ROADMAP.md'],
  ['ROADMAP.md', 'public/descargas/ROADMAP.md'],
  ['Gravi_Guion-GDD_v2.docx', 'public/descargas/Gravi_Guion-GDD_v2.docx'],
];

for (const [origen, destino] of copias) {
  const de = resolve(unity, origen);
  const a = resolve(site, destino);
  if (!existsSync(de)) {
    console.log(`[sync-docs] ${origen} no está disponible; se usa la copia existente.`);
    continue;
  }
  mkdirSync(dirname(a), { recursive: true });
  copyFileSync(de, a);
  console.log(`[sync-docs] ${origen} → ${destino}`);
}
