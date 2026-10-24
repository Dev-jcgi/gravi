import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const niveles = defineCollection({
  loader: glob({ base: './src/content/niveles', pattern: '*.md' }),
  schema: z.object({
    orden: z.number(),
    piso: z.string(),
    titulo: z.string(),
    archivo: z.string(),
    estado: z.string(),
    estadoTipo: z.enum(['ok', 'run']),
    imagen: z.string().optional(),
    arte: z.array(z.string()).optional(),
    alt: z.string(),
    concepto: z.string(),
    codigo: z.string(),
  }),
});

const faq = defineCollection({
  loader: file('./src/data/faq.json'),
  schema: z.object({ pregunta: z.string(), respuesta: z.string() }),
});

const roadmap = defineCollection({
  loader: file('./src/data/roadmap.json'),
  schema: z.object({
    semana: z.number(),
    titulo: z.string(),
    detalle: z.string(),
    estado: z.enum(['hecho', 'en curso', 'pendiente']),
  }),
});

export const collections = { niveles, faq, roadmap };
