import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildSystemsRss } from '../../lib/rss';

export const GET: APIRoute = async ({ site }) => {
  const entries = await getCollection('systems');
  const items = entries.map((entry) => ({
    slug: entry.id,
    title: entry.data.title,
    date: entry.data.date,
    teaser: entry.data.teaser,
    track: entry.data.track,
    order: entry.data.order,
  }));
  const xml = buildSystemsRss(items, site?.toString() ?? 'https://taommod.com');
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
