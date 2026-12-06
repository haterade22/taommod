import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { STATUS_LABELS, TRACKS } from './lib/systems';

// One folder per system essay: src/content/systems/<slug>/index.md with its pictures beside it.
// scripts/import-system-essays.mjs writes these folders from the newsletters.
const systems = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: './src/content/systems',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number(),
      track: z.enum(TRACKS),
      status: z.enum(Object.keys(STATUS_LABELS) as [keyof typeof STATUS_LABELS, ...(keyof typeof STATUS_LABELS)[]]),
      teaser: z.string(),
      header: image(),
      date: z.coerce.date(),
      built: z.coerce.date().optional(),
      source: z.string().optional(),
    }),
});

export const collections = { systems };
