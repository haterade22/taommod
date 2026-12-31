---
title: 'Crash Reports That Reach Us'
order: 12
track: 'Tools'
status: tools
teaser: 'After a crash, the launcher offers to send the crash files to the TAOM team, and you get a short code to post in the Discord.'
header: ./header.webp
date: 2026-12-06
source: '2026-12-systems/text/1-crash-reports.md'
---
Friends of the Free Peoples, and servants of the Shadow,

This is the first of a few short newsletters, each about one system we built in the last days. This one is about the moment nobody likes: the game crashes.

**The short version**
- **Everyone with the TAOM Launcher:** after a crash, the launcher offers to send the crash files to the TAOM team
- You get a short code such as **CR-7KQ2M**. Post it in the TAOM Discord, and we have the files we need
- Private details come out of the text before anything leaves your PC
- After the send, the launcher deletes the game's crash folder, which can be more than a gigabyte

![overview](./01_troubleshooting.webp)

## Why we built it

When TAOM crashes on our own PC, we read the TAOM log, the game's own logs and the crash dump. From a player, we often got one of them, or a log from the wrong session. A crash inside the game engine without its dump leaves us a single line, and a single line rarely shows the cause.

Now the launcher collects the same files we read on our own PC, from the same session, and sends them in one go.

![map](./02_troubleshooting_numbered.webp)

## What to do after a crash

1. The game shows a small box titled "*_*": "The application faced a problem. We need to collect necessary files to fix this problem. Would you like to proceed?" Press **Yes**. No is the default button, and No means no crash dump.
2. If the TaleWorlds crash window opens next, press **Close**, not Send. A send to TaleWorlds deletes the crash folder, and with it the dump we need.
3. Start the TAOM Launcher. With the game closed, it reads your recent TAOM logs. The **Troubleshooting** panel shows a card that starts "TAOM ended without a clean exit", with the date.
4. Click **Send crash report**. The launcher shows your code.
5. Post the code in the TAOM Discord, with one line about what you were doing.

![flow](./03_crash_flow.webp)

The launcher offers each crash until you send it or click **Not now**. A crash followed by one clean game is still offered, and a freeze that you ended in Task Manager counts as a crash too. **Open the files** on the crash card saves the report zip for you, so you can see what would be sent.

## What we receive

- The TAOM log of the crashed game, and of the game before it
- The game's own logs of the same session (rgl, errors and watchdog)
- Four small files from the game's crash folder, such as the module list
- Since launcher 2.2.26: lines from Windows' own record of the crashes and freezes of the game, at most five and at most seven days back. A line about a crash names the time, the file that failed, its version, the error code and the address; a line about a freeze names only the time. Up to five more lines say when the graphics driver failed. The Troubleshooting panel shows you these lines before you send
- A small copy of the crash dump

The full crash dump is large: about 1.1 GB in our own test crash. The small copy keeps only the stack of each thread, which is the part we need to find the crash, and drops the rest. In that test the whole report was **1.9 MB**, and our tools still named the exact place of the crash from it.

Do we need the full dump? Tick the box, and the launcher sends it in parts. We keep a full dump for 26 days.

![numbers](./04_crash_numbers.webp)

## Your privacy

- Before the send, the launcher removes from the text your Windows user name, your PC name, Steam ids, IP addresses, e-mail addresses and passwords.
- The crash dump holds game memory and is not cleaned. The panel tells you so before you click Send.
- Reports go to a private place, never to a public page. The server keeps a report for 30 days.

### Who reads your report

_Changed on December 29, 2026._

- The TAOM team, and the AI models that work for it: **Claude** (Anthropic), **Gemini** (Google), **Codex** (OpenAI), **Grok** (xAI) and **Kimi** (Moonshot AI).
- All five can read what you give us: your report, your logs, the crash dump and your messages on our Discord. They read a report or a log to help you, to find the fault and to repair the mod. We use it for nothing else.
- The launcher still takes the data named above out of the text before the send. The crash dump is not cleaned, and neither is a file that you attach on our Discord yourself: it is read as you send it. Names of players in the game can stand in a log.
- What an AI model reads is sent to the company behind it. That company's own privacy terms apply there, also on how long the text is kept and whether it is used to train its models.
- **What changed:** on December 28 we wrote here that, of the AI models, only Claude reads crash dumps, older reports, reports from the co-op tools and the text of your Discord messages; that our own program first cleans a file from Discord; and that Codex and Kimi join only after we have switched off the use of our texts for training there. That no longer holds. All five can read all of it, also what you sent us before this day.
- Before version 1.2.39 the window of the co-op tools said that only Team TAOM can open a report. That sentence is out of date; this page is right. Since version 1.2.39 the window names the AI models too.
- Do you want your report removed? Give a moderator on our Discord your code, and we delete the report from our server and our PC. We cannot promise that the company behind an AI model deletes what it has read.

## Your disk gets space back

When you close the TaleWorlds window, the crash folder stays on your PC, and each one can hold a dump of several hundred megabytes or more. After a successful send, the launcher deletes that crash folder, as the TaleWorlds window does after its own send. If the folder holds the only full copy of a dump that did not reach us, the launcher keeps it.

## Even when the game did not crash

- **Send my logs** sends your newest TAOM log and the game's own logs, also without a crash, for a bug or something that looks wrong. It sends no crash dump.
- If a crash dump is missing and the launcher finds the reason, the panel tells you: you pressed No in the crash box, the game could not write the dump, or the TaleWorlds window sent the report and deleted the dump.

## What happens on our side

Your code opens the report on our PC, in the same folder layout as on yours. A tool reads the dump and names the place in the game where it crashed. We find the cause, fix it, test the fix, and ship it in a build.

When the fix is done, one command cleans up behind it. It deletes your report and any full dump from the server, closes the bug report with a note about the fix, and deletes our own copy. Lines of a log can stay longer in the work logs of our AI helpers and with the companies behind the AI models that read them.

I hope you see what we are trying to do. Build out core and vital systems that all work together to provide you the ultimate experience in a Lord of the Rings setting with Bannerlord... for now ;)
