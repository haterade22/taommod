import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A player agrees to who reads a report, so the page must name every AI service that may get one. A new service is
// added to the page first, and here with it.
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8').replace(/\s+/g, ' ');
const crashPage = read('content/systems/crash-reports/index.md');
const botPage = read('pages/discord-bot.astro');

describe('who reads a crash report', () => {
  it.each(['Claude', 'Gemini', 'Codex', 'Grok', 'Kimi'])('the crash page names %s', (service) => {
    expect(crashPage).toContain(`**${service}**`);
  });

  it('a service whose use of our texts for training is not switched off is named as not yet a reader', () => {
    expect(crashPage).toContain('**Codex** (OpenAI) and **Kimi** (Moonshot AI) can join them, but only after');
  });

  it('the crash page no longer says that only the team can read a report', () => {
    expect(crashPage).not.toMatch(/only the team can read/i);
  });

  it('the crash page keeps the dump, older reports, co-op reports and Discord messages with Claude', () => {
    expect(crashPage).toContain('only Claude may read the crash dump');
    expect(crashPage).toContain(
      'only Claude of the AI services reads older reports, reports from the co-op tools, and the text of your Discord messages',
    );
  });

  it('the notice of the reader bot keeps the text of messages with Claude and names who reads an attached report', () => {
    expect(botPage).toContain('not allow giving the text of your messages to any other AI service');
    expect(botPage).toContain('Gemini, made by Google, and Grok, made by xAI');
    expect(botPage).toContain('/systems/crash-reports/#who-reads-your-report');
  });

  it('the promise on training names the bot it is about, because the page describes two', () => {
    expect(botPage).toContain('The data of The Great Eye is never sold, used for advertising, used to train AI models');
    expect(botPage).toContain('These are two different bots with different rules.');
  });
});
