---
title: 'From the Forge: Careers and Their Abilities'
order: 17
track: 'Battle'
status: testing
teaser: 'Each of the 91 careers now has a battle ability of its own, and your answer can still change it.'
header: ./header.webp
date: 2026-12-25
---
*From the Forge is our series on systems we are rebuilding: what a system did until now, what we did not like, and what we are making of it. The new work on this page is in the Tester Build since 28 December (v2.0.45). The pictures are our drawings, not the game.*

Every career in TAOM has a battle ability on a key. There are 91 careers, from the Ranger of Ithilien to the Olog-hai Warchief. We looked at all 91 abilities side by side, and we were not happy.

## What it did until now

Under 91 careers there were only three effects:

| Your career fights | What you and the friendly soldiers near you get |
|---|---|
| **On foot** | 15% more damage dealt, 10% less damage taken |
| **With the bow** | 15% more speed on foot, 20% more damage, a 20% faster draw |
| **On horseback** | a mount that is 20% faster, a charge that hits 25% harder, 10% more damage |

The ability is ready when the battle begins. It lasts 8 seconds (10 for the Olog-hai Warchief) and then rests for 30. This is how it still works in the Public Build and the Development Build, and in the Tester Build when you bring the old effects back in Mod Options. One career had a little more in the Tester Builds before v2.0.45: the Warden's ability also healed 15% of the hero's health.

## What we did not like

- **Many names, three effects.** A dwarf and an orc press the key and get the same thing.
- **It asks nothing of you.** There is no ground to hold, no enemy to pick and no moment to wait for.
- **You could hardly see whom it reached.** Was the second line close enough? You had to guess.
- **The choices were alike too.** 54 of the 91 careers share only three trees of choices between them.

## What is being tested: you see it work

![Seen from above: a wave runs out from the hero and shows how far the ability reaches](./01_wave.webp)

When you use your ability, a wave runs out from your feet, as far as the ability reaches. Each soldier it strengthens then stands in a circle, until the ability ends. The round display of your ability then says how many men it reached.

The colour is that of your people: grey for Gondor, red for Mordor, green for Mirkwood, and one for each of the others. In Mod Options you can choose a colour of your own instead, or turn the circles off.

![The same circles in the grey of Gondor, the red of Mordor and the green of Mirkwood](./02_colours.webp)

## What is being tested: an ability of its own for each career

The abilities now differ in what they do, and not only in a number. Some hold a piece of ground. Some strike fear, heal, or hunt one marked enemy. Some end with a soldier's first blow, and some last longer with each kill.

Two of them:

- **A captain of Osgiliath** marks a circle of ground, 15 metres in each direction. For 15 seconds his foot soldiers take less damage there, are not knocked down and do not flee, but only while they stand on it. So you choose the place before the enemy comes, and you must not chase him when he runs.
- **An Uruk berserker** sends the foot soldiers within 20 metres into a rage. They hit harder and get hurt more easily, and each kill makes the rage last a second longer. So you use it when the lines meet, and you keep on killing.

The career window says for each ability where it works, whom it reaches and how long it lasts.

What stayed the same:

- **The strength is a little below that of the old effects for most careers.** We measured all 91 in simulated battles. None is more than a tenth stronger than the old effects, so that no career becomes the only right choice.
- **Your points in the career tree keep counting.**
- **An option brings the old effects back** for those who like them better: A Career's Own Ability, in Mod Options.
- **In co-op each career has its own ability too**, since v2.0.45.3.

## What we have not tried yet

We measured all 91 abilities in simulated battles, but we have played only a few of them in the game itself. If one feels much too weak or too strong, tell us which.

## Your turn

Which career do you play, and what should its ability do that no other can?

Tell us on [our Discord server](https://discord.gg/taom), in general-chat or in feedback. The question stands [under our post in mod-progression](https://discord.com/channels/1303406999362605067/1337957023773626368/1586146858189987904).
