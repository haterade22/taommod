import { describe, expect, it } from 'vitest';

import { reportPage } from '../../../scripts/import-report.mjs';

const REPORT = `# Paste-ready Discord post: progress

======== MESSAGE 1 of 2 ========

# 🏹 TAOM progress report: 8 to 22 December

Two weeks of battles, for testers and supporters.

**The short version**
🌲 New armour
🎯 Ballistas

## 🌲 Out now
- **Mirkwood:** new helmets.

======== MESSAGE 2 of 2 ========

**🛠️ Fixed**
- A crash.
**🙏 Thank you** to all.

======== END ========

## Sources (not for Discord)

- Picture 1: 1_uruks.jpg | Uruks of Isengard on the run
- Picture 2: 2_ballista.jpg | A ballista behind a shield wall
- secret note
`;

describe('reportPage', () => {
  const page = reportPage(REPORT);

  it('takes the title of the first message without its sign, and leaves it out of the text', () => {
    expect(page.title).toBe('TAOM progress report: 8 to 22 December');
    expect(page.body).not.toMatch(/^# /m);
  });

  it('keeps every message and nothing of the notes round them', () => {
    expect(page.body).toContain('- A crash.');
    expect(page.body).not.toMatch(/MESSAGE|END|Paste-ready|Sources|secret/);
  });

  it('uses the first paragraph as the line under the title', () => {
    expect(page.teaser).toBe('Two weeks of battles, for testers and patrons.');
  });

  it('keeps the line breaks Discord shows, and starts a new paragraph after a list', () => {
    expect(page.body).toContain('**The short version**  \n🌲 New armour  \n🎯 Ballistas\n');
    expect(page.body).toContain('- A crash.\n\n**🙏 Thank you**');
    expect(page.body).toContain('## 🌲 Out now\n- **Mirkwood:**');
  });

  it('heads the page with picture 1 and puts each later picture above its message', () => {
    expect(page.header).toEqual({ file: '1_uruks.jpg', alt: 'Uruks of Isengard on the run' });
    expect(page.pictures).toEqual(['2_ballista.jpg']);
    expect(page.body).toContain('![A ballista behind a shield wall](./2_ballista.webp)\n\n**🛠️ Fixed**');
  });

  it('writes patron, because the site never says supporter', () => {
    expect(page.body).toContain('testers and patrons');
    expect(page.body).not.toMatch(/supporter/i);
  });

  it('refuses a report without messages, a title or a first picture', () => {
    expect(() => reportPage('# Notes only')).toThrow(/no message/);
    expect(() => reportPage(REPORT.replace('# 🏹 TAOM', 'TAOM'))).toThrow(/title/);
    expect(() => reportPage(REPORT.replace('- Picture 1:', '- Bild 1:'))).toThrow(/Picture 1/);
  });
});
