---
title: 'From the Forge: How Each Kingdom Thinks in Battle'
order: 21
track: 'Battle'
status: design
teaser: 'An army led by the computer now sees whether it is winning or losing, and each kingdom answers in its own way.'
header: ./header.webp
date: 2026-12-31
---
*From the Forge is our series on systems we are rebuilding: what a system did until now, what we did not like, and what we are making of it. Kingdom Minds is built and we are testing it. It is in no build you can load yet. The pictures are from the game.*

Each people in TAOM has its own battle plans: the shield wall of the dwarves, the archers of the elves in a ring, the orcs all together on foot, the riders of Rohan in front. What was missing came after that. Once an army had chosen its plan, it followed the plan to the end.

## What we did not like

- **Armies stood and looked at each other.** We let two armies of 200 fight each other, 26 times. In 9 of these battles both sides still had more than 25 men when the time was over.
- **Nobody reacted.** An army that was winning did not see it. An army that was losing did not see it either.
- **You could not tell why an army did something.**

## What it does now

**An army looks once a second at its losses and at the enemy's.** Then it does one of three things: it follows its plan, it attacks with everything, or it stops and closes its ranks.

**Each kingdom has its own character.** The rules are the same for all of them; only the numbers differ. When we say "points" here, we mean this: an army that has lost 10 of every 100 men while the enemy has lost 16 is 6 points ahead.

| Kingdom | When it attacks | What it does when it is losing |
|---|---|---|
| **Gondor** | when it is 6 points ahead | stops and closes its ranks, 14 points behind |
| **Erebor** | when it is 3 points ahead | notices after 3 seconds, 8 points behind, and closes its ranks |
| **Gundabad** | when it is 2 points ahead | notices only after 12 seconds, 20 points behind, stops once, then attacks again |
| **Mordor** | after 30 seconds of waiting; a small orc army holds back longer | closes up for about 15 seconds and sends the next wave |
| **Rohan** | when it is 5 points ahead | attacks |

Some kingdoms have more reasons to attack than the table shows. Many also attack when they have enough men more than you.

![Riders of Rohan with green cloaks and round shields ride to the attack](./01_rohan.webp)

**A line on the screen tells you**, in the words of that people. "Rohan rides! Forth Eorlingas!" is one, and "Erebor halts and locks shields." is another.

**What stays the same:** no soldier gets stronger, and your own soldiers never move without your order. Only armies that the computer leads have a mind.

## An example

This is a test battle, 200 men against 200, Mordor against Gondor.

| Time | What happened |
|---|---|
| Half a minute | "The whips of Mordor crack. A wave comes on." |
| Second 84 | Gondor has lost 3 of every 100 men, Mordor 9. "Gondor goes forward, all the line together." |
| Second 88 | "The wave is broken. The captains drive up another." |
| Second 104 | The second wave comes. |
| Second 183 | Gondor has lost 37 of every 100 men, Mordor 56, and Mordor stops again. |

You can use this. Gundabad is too proud to see that it is losing, so hold your line and let it run in.

## What our tests show, and what they do not

- **Fewer battles stand still.** The same 26 battles with Kingdom Minds: 3 stood still at the end, not 9.
- **Armies do not win more often with it.** In 23 of the 26 battles the same side was ahead with it and without it. It makes a kingdom fight differently, not better.
- **Not every change comes in time.** When Erebor and Gundabad met in equal numbers, both armies changed what they did in only 3 of 10 battles. An army that notices when half its men are down has few left to answer with.
- **We have not seen it in a battle of a co-op game,** and we have not yet seen a small orc army of Mordor hold back.

To switch it off: Mod Options, Battle Tactics, Culture Doctrine, Kingdom Minds.

## Your turn

Which kingdom should be the hardest to read in battle, and what should give it away?

Tell us on [our Discord server](https://discord.gg/taom), in the feedback channel.
