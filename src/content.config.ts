import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const noticias = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/noticias" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    excerpt: z.string(),
    image: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

const instituicao = defineCollection({
  loader: file("src/content/instituicao/pilares.json"),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
  }),
});

export const collections = { noticias, instituicao };
