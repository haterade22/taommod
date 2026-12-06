import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildCounterPages } from '../lib/counter-pages';

export const GET: APIRoute = async () => {
  const entries = await getCollection('systems');
  const pages = buildCounterPages({
    systemSlugs: entries.map((entry) => entry.id),
  });
  return new Response(`${JSON.stringify(pages, null, 2)}\n`, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
