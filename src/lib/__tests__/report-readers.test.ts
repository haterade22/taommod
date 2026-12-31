import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A player agrees to who reads a report, so the page must name every AI model that may get one. A new model is
// added to the page first, and here with it.
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8').replace(/\s+/g, ' ');
const crashPage = read('content/systems/crash-reports/index.md');
const botPage = read('pages/discord-bot.astro');
const readers = /the AI models that work for it: [^.]*\./;

describe('who reads a crash report', () => {
  it.each(['Claude', 'Gemini', 'Codex', 'Grok', 'Kimi'])('both pages name %s as a reader', (model) => {
    expect(crashPage.match(readers)?.[0]).toContain(`**${model}**`);
    expect(botPage.match(readers)?.[0]).toContain(model);
  });

  it('both pages say that all five read messages, reports, logs and dumps, also the older ones', () => {
    expect(crashPage).toContain('your report, your logs, the crash dump and your messages on our Discord');
    expect(crashPage).toContain('also what you sent us before this day');
    expect(botPage).toContain('All five can read the messages, crash reports, logs and crash dumps that you give us');
  });

  it('no page still keeps something for Claude alone or for the team alone', () => {
    expect(crashPage).not.toMatch(/only the team can read|only Claude may read|can join them, but only after/i);
    expect(botPage).not.toMatch(/not allow giving the text of your messages|goes to Claude only|An AI, Claude, reads/);
  });

  it('both pages say what is not cleaned, and that a deletion does not reach the companies behind the models', () => {
    expect(crashPage).toContain('The crash dump is not cleaned, and neither is a file that you attach');
    expect(crashPage).toContain('Names of players in the game can stand in a log');
    expect(botPage).toContain('We do not clean a file that you attach');
    for (const page of [crashPage, botPage]) {
      expect(page).toContain('We cannot promise that the company behind an AI model deletes what it has read');
    }
    expect(botPage).toContain('/systems/crash-reports/#who-reads-your-report');
  });

  it('the notice names the help tickets before the bot reads them all', () => {
    const reads = botPage.slice(botPage.indexOf('<h3>What it reads</h3>'), botPage.indexOf('<h3>What it keeps</h3>'));
    const changes = botPage.slice(botPage.indexOf('<h3>Changes</h3>'));
    expect(reads).toContain('help tickets');
    expect(reads).toContain('The bot writes nothing in a ticket');
    expect(changes).toContain('the bot can now read the help tickets');
  });

  it('the promise on training names the bot it is about, because the page describes two', () => {
    expect(botPage).toContain('The data of The Great Eye is never sold, used for advertising, used to train AI models');
    expect(botPage).toContain('These are two different bots with different rules.');
  });
});
