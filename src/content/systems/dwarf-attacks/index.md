---
title: 'From the Forge: Head Butts and Drop Kicks of the Dwarves'
order: 19
track: 'Battle'
status: design
teaser: 'A dwarf can still drop-kick an orc. A whole line of them no longer does it at once.'
header: ./header.webp
date: 2026-12-26
---
*From the Forge is our series on systems we are rebuilding: what a system did until now, what we did not like, and what we are making of it. The two attacks are in every build today. The changes on this page are built and we are testing them; they are in no build yet. The pictures are from the game.*

Dwarves in TAOM have two attacks that no other people has. A dwarf who stands right in front of an enemy may butt him with his helmet. A dwarf who is a few steps away may jump at him with both boots first.

![A dwarf of Erebor lies flat in the air in a drop kick, beside a fight of dwarves and orcs in the snow](./01_dropkick.webp)

Only dwarf soldiers on foot do this, and only on enemies on foot. Your own hero never does it, not even when you play a dwarf. You will not meet it in a tournament or in a practice fight at the training grounds either.

## What we did not like

One of you told us that every fight with dwarves brought a kick that nobody could avoid. They had a point, for three reasons:

- **They all did it at once.** Nothing held back a dwarf's first attack, so a whole line could jump in the moment the armies met.
- **Armour did nothing.** The blow hurt a man in plate as much as a man in a shirt.
- **A block helped only by half.** A shield took off half the damage and kept you on your feet. A weapon held in a block did nothing.

## What is being tested

**It is rare now.** All dwarves of one side together make at most one such attack in ten seconds. After it, the same dwarf waits at least three minutes.

We counted in a test battle of a hundred dwarves against a hundred orcs:

| | Head butts and drop kicks in the whole battle |
|---|---|
| **Before** | 80, and 50 of them within ten seconds |
| **After** | 2 |

That is one battle each, so your own count will differ.

**Your armour softens the blow.** This is the damage without armour and with a body armour of 40:

| | No armour | Body armour of 40 |
|---|---|---|
| **Head butt**: you stagger | 18 | 7 |
| **Drop kick**: you go down | 25 | 11 |

**A block stops it.** Face the dwarf and hold your block, with a shield or with a weapon. You take no damage and stay on your feet. Bare fists do not stop it. This part is tested in the code only: in our test battle nobody happened to block one.

## If you want it another way

In Mod Options, under Battle Tactics, you find Dwarf Attacks. You can turn both attacks off, or set their damage anywhere from 0 to 300 percent. At 0 nobody is hurt or knocked down. These two options are in the game already.

## Your turn

How often would you like to see a dwarf do this in one big battle: never, once or twice, or every minute? It is two numbers for us, so your answer can still change it.

Tell us on [our Discord server](https://discord.gg/taom), in the feedback channel.
