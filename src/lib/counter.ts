// Set to 'https://count.lotraom.com/v' when the counter service is live; empty switches the client off.
export const COUNTER_URL: string = '';

export const COUNTER_PRIVACY_TEXT =
  'We count page views with our own counter. It stores, per day, how many times each page was opened and from which link (Patreon, Discord, the launcher, RSS). It stores no IP address, no browser details and no cookie, and nothing that can tell two visits apart.';

const ALLOWED_SOURCES = new Set(['patreon', 'discord', 'launcher', 'rss']);

export function counterSource(search: string): string {
  const value = new URLSearchParams(search).get('from');
  if (value === null) return 'none';
  return ALLOWED_SOURCES.has(value) ? value : 'other';
}

export function counterBody(path: string, source: string): string {
  return `${path}\n${source}`;
}

export function stripFrom(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (!url.searchParams.has('from')) return null;
  url.searchParams.delete('from');
  return url.toString();
}

export function counterScript(url: string): string {
  if (!url) return '';
  const safeUrl = JSON.stringify(url).replace(/</g, '\\u003c');
  return [
    '(() => {',
    '  if (window.__taomCounterBound) return;',
    '  window.__taomCounterBound = true;',
    '  const sources = { patreon: 1, discord: 1, launcher: 1, rss: 1 };',
    '  const send = () => {',
    '    if (navigator.webdriver || document.prerendering || !navigator.sendBeacon) return;',
    '    const u = new URL(location.href);',
    "    const raw = u.searchParams.get('from');",
    "    const src = raw === null ? 'none' : Object.prototype.hasOwnProperty.call(sources, raw) ? raw : 'other';",
    "    const body = location.pathname + '\\n' + src;",
    `    const ok = navigator.sendBeacon(${safeUrl}, new Blob([body], { type: 'text/plain' }));`,
    '    if (ok && raw !== null) {',
    "      u.searchParams.delete('from');",
    "      history.replaceState(history.state, '', u.toString());",
    '    }',
    '  };',
    "  document.addEventListener('astro:page-load', send);",
    '})();',
  ].join('\n');
}
