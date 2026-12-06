import { describe, expect, it } from 'vitest';
import { COUNTER_URL, counterBody, counterScript, counterSource, stripFrom } from '../counter';
import { buildCounterPages } from '../counter-pages';

describe('counterSource', () => {
  it.each(['patreon', 'discord', 'launcher', 'rss'])('keeps allowed source %s', (source) => {
    expect(counterSource(`?from=${source}`)).toBe(source);
    expect(counterSource(`?build=public&from=${source}&tab=1`)).toBe(source);
  });

  it('returns none when from is absent', () => {
    expect(counterSource('')).toBe('none');
    expect(counterSource('?build=public')).toBe('none');
  });

  it('returns other for any other from value', () => {
    expect(counterSource('?from=reddit')).toBe('other');
    expect(counterSource('?from=')).toBe('other');
    expect(counterSource('?from=Discord')).toBe('other');
  });
});

describe('counterBody', () => {
  it('joins path and source with a newline', () => {
    expect(counterBody('/systems/troop-roles/', 'discord')).toBe('/systems/troop-roles/\ndiscord');
    expect(counterBody('/', 'none')).toBe('/\nnone');
  });
});

describe('stripFrom', () => {
  it('removes the from parameter and preserves other params and hash', () => {
    expect(stripFrom('https://taommod.com/systems/?from=discord')).toBe('https://taommod.com/systems/');
    expect(stripFrom('https://taommod.com/systems/?from=rss#top')).toBe('https://taommod.com/systems/#top');
    expect(stripFrom('https://taommod.com/features/?build=public&from=patreon#armies')).toBe(
      'https://taommod.com/features/?build=public#armies',
    );
  });

  it('returns null when from is absent or the URL is invalid', () => {
    expect(stripFrom('https://taommod.com/')).toBeNull();
    expect(stripFrom('https://taommod.com/mod-info/features/?build=public')).toBeNull();
    expect(stripFrom('not a url')).toBeNull();
  });
});

describe('COUNTER_URL and counterScript', () => {
  it('is switched off by default', () => {
    expect(COUNTER_URL).toBe('');
    expect(counterScript(COUNTER_URL)).toBe('');
  });

  it('builds a minimal beacon script when enabled', () => {
    const script = counterScript('https://count.lotraom.com/v');
    expect(script).toContain('https://count.lotraom.com/v');
    expect(script).toContain('navigator.webdriver');
    expect(script).toContain('document.prerendering');
    expect(script).toContain('navigator.sendBeacon');
    expect(script).toContain("type: 'text/plain'");
    expect(script).toContain('history.replaceState');
    expect(script).not.toContain('cookie');
    expect(script).not.toContain('localStorage');
    expect(script).not.toContain('sessionStorage');
  });
});

describe('buildCounterPages', () => {
  it('includes / and /systems/ along with built page routes', () => {
    const pages = buildCounterPages();
    expect(pages).toContain('/');
    expect(pages).toContain('/systems/');
    expect(pages).toContain('/systems/troop-roles/');
    expect(pages).toContain('/database/');
    expect(pages).toContain('/news/');
    expect(pages).toContain('/factions/empire_w/');
    expect(pages).toContain('/factions/gondor/');
    expect(pages).toContain('/kingdoms/empire_w/');
    expect(pages).not.toContain('/404/');
    expect(pages).not.toContain('/counter-pages.json');
    expect(pages).not.toContain('/lords-bios.json');
    expect(pages).not.toContain('/systems/rss.xml');
    expect(new Set(pages).size).toBe(pages.length);
  });
});
