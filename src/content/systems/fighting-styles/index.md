---
title: 'How They Fight: Fighting Styles and Ways of War'
order: 1
track: 'Battle'
status: testing
teaser: 'Almost every soldier now fights in a style of his own, and every people has a way of war that all its soldiers share.'
header: ./header.webp
date: 2026-12-06
built: 2026-12-06
source: 'fighting-styles/newsletter/newsletter.md'
---
Friends of the Free Peoples, and servants of the Shadow,

This newsletter is about one new system: **Fighting Styles** and **Ways of War**. Almost every soldier in Tales From the Age of Men now fights in a style of his own, and every people has a way of war that all its soldiers share. Both sit on top of the troop roles you met in December.

*Status: in the Tester Build (version 2.0.44 and later). The Public Build and the Development Build do not have it yet. The numbers of styles and troops are those of version 2.0.45.3; the pictures and the test results are from the first version, of 6 December. Every strength number below comes from our battle simulator, and a few of them can still change.*

**The short version**
- **60 fighting styles** in five rarities, from Normal to Unique, on 1,235 troops
- **17 ways of war**, one for every people, always on
- Rage that grows: some styles hit harder as the man bleeds, and the hardest of them **never rout**
- **18 Unique styles** for the 37 Unique troops, each style made for a few of them
- Small on purpose: every row tested in **2,000 simulated fights**
- One switch in Mod Options, on by default

## The whole system at a glance

![The troop page, the kingdom page and the switch in Mod Options, numbered 1 to 4](./01_ui.webp)

1. **Style** (troop page): a new row under the tier, with the style's name in its rarity colour (white for Normal).
2. **Hover**: what the style does, then his people's way of war.
3. **Way of War** (kingdom page): after the specialist roles, each bonus on its own line.
4. **The switch**: Mod Options, Battle Balance, Troop Roles, **Enable Fighting Styles**. On by default, and a change takes effect in the next battle.

In battle there is nothing new on screen: the styles act on damage and on nerve. The Board Is Set is unchanged, and its odds read the troop's role alone, as before.

*The picture is a preview: the words are the game's own, the frame is ours. Screenshots from a real battle come with the build.*

## Where it started

The brief was short. Elves should be **agile, precise and ultra efficient**. Dwarves should fight with **a somewhat controlled rage**, with grudges and stubbornness.

Precise and ultra efficient came easily: every elf now ignores a small part of the armour of the man he hits. Agile was the hard one. We checked, and a faster swing barely matters, because a soldier waits far longer between blows than the swing itself takes. So the elves got their edge from precision, not speed.

The dwarves got all three of their words. Their rage grows as they get hurt. Their grudge is an extra 2% damage against orcs, goblins and Uruks. And their stubbornness is the simplest rule of all: below half health, a dwarf does not run. The goblins remember too: their way of war does 3% more damage to dwarves.

## Deep dive I: five rarities

![Five rarities, with one example style each](./02_rarity.webp)

Every troop with a style carries exactly one, picked for his role, his people and his tier. The rarity tells you how rare the style is and how strong: a Normal style is a small push, a Unique style is the strongest we allow.

- **Normal** (534 troops, 8 styles): the line, the bow and the saddle. **Steady** spearmen and shieldbearers take 3% less damage from every blow; **Brawlers** hit 3% harder.
- **Uncommon** (256 troops, 8 styles): trained men. **Shield Drill**, **Lance Drill**, **Keen Arrow**, and **Rage**, which wakes up below 60% health.
- **Rare** (229 troops, 13 styles): veterans. **Ironhide**, **Shield Breaker**, **Deadeye Volley**, and **Blood-Fury** for the berserkers.
- **Legendary** (179 troops, 13 styles): the elites of each people. **Controlled Rage** for the dwarves, **Elven Bladework** and **Elven Starbow**, **Wall of the Tower** for Gondor's shield elites, **Black Gate Fury**, **Eorlingas Thunder** and more.
- **Unique** (37 troops, 18 styles): one style for each small band of legends. More on them below.

Who gets what: a soldier gets his style and his people's way of war. Heroes get the way of war but no style, except 23 named lords such as Galadriel, Elrond and Boromir, who fight with a technique of their own. The beasts (trolls, great spiders and the Bear-warden) get neither: they already fight like nothing else on the field.

The specialist tiers from December multiply a role's bonuses for a kingdom's troops (x1.15 up to x1.75). A style does not grow with them: it adds its own few percent once, on top of the troop's role, whatever else he carries.

## Deep dive II: stronger when wounded

![Four styles whose melee bonus grows as the man loses health](./03_wounded.webp)

Four styles change as the fight goes on. **Rage** starts at +1% and jumps to +17% once the man drops below 60% of his health. **Blood-Fury** wakes up sooner, at 65%, hits harder, and below 40% the berserker never routs. **Controlled Rage** starts higher and climbs less: +6%, then +18% below half health. **Oathbound**, the Unique style of Erebor's Royal Warden and the King's Guard of Thorin's Halls, climbs the same way and also takes 3% less damage from every blow.

Now add the dwarves' way of war. An Erebor elite with Controlled Rage also carries Khazad Resolve, so below half health the two add up: **+26% melee damage**, and he will not run. That is the controlled rage from the brief: steady when he is fresh, and at his most dangerous when he should be falling.

No style costs a man any defence. An early idea did: a rage that lowered his guard. The simulator showed it lost more than it gained, so it never made it in.

## Deep dive III: the famous few

![The Unique styles of the Free Peoples and the troops that carry them](./04_unique_free.webp)

37 troops carry a Unique style, and there are 18 of those styles, so each one belongs to one, two or a handful of troops. They are the same troops that carry the Unique specialty of their kingdom.

- The Palace Guard of Mirkwood fights **Ultra Efficient**: it ignores 4% of every man's armour and hits 5% harder. That is the brief's own phrase, given to the one troop who earns it.
- Erebor's Royal Warden and the King's Guard of Thorin's Halls are **Oathbound**: +6% melee damage, 3% less damage taken, and another +12% below half health.
- Gondor's Swan Knights ride with the **Swan Lance**, and the Riders of Rohan with the **King's Riddermark**, both with a bonus against mounted men.
- The Bowmasters of Lothlórien draw the **Starlit Volley**, and Dale's Dalian Barding the **Black Arrow Draw**.

![The Unique styles of the Shadow and the troops that carry them](./05_unique_evil.webp)

- **Khamûl's Shadow Art** for six of Khamûl's guards, knights and reapers.
- **Unstoppable Frenzy** for the Uruk berserkers of Isengard and Gundabad.
- The **Serpent Strike** and the **Serpent Bow** for the Serpent Guard of Harad, and the **Black Numenorean Rite** for the temple guard of Mordor.

Between the two stands Umbar. Its Naru n'Aru Royal Guard holds the one Neutral Unique style, **Corsair Reaver**: +7% melee damage and 4% less damage from every blow.

## Deep dive IV: a way of war for every people

A way of war belongs to a people, not to a troop. Every soldier and every hero of the culture carries it, always. There are 17 of them, and each one is a single, simple idea.

![The ways of war of the Free Peoples](./06_ways_free.webp)

- **Elven Precision**: ignores 1.5% of the armour of the man hit.
- **Khazad Resolve**: the grudge against orcs, a hide that takes 3% less from missiles, and the dwarf who will not run.
- **Gondorian Discipline**: 3% less damage from every blow.
- **Rohirric Charge**: harder blows and arrows, and more damage against a mounted man.

![The ways of war of the Neutral Peoples](./07_ways_neutral.webp)

The neutral peoples have **Rhovanion Hardiness**, **Wildwood Kin** and **Corsair Raiding**. Others share a way with a neighbour: Cardolan keeps the Dúnedain Vigil, Rhudaur fights with Dunlending Ferocity, Khand with the Easterling Order, and Shaghâna and Âbanissa with Haradrim Swiftness.

![The ways of war of the Shadow](./08_ways_evil.webp)

The Shadow has **Shadow of Mordor**, the **White Hand Drill**, **Gundabad Cruelty**, **Dol Guldur Malice** and the **Goblin Swarm**, and the Men who serve it fight with **Dunlending Ferocity**, the **Easterling Order** and **Haradrim Swiftness**.

It stacks with everything each people already did. In December we showed you orcs that fight worse under the sun, elves at home under the trees and dwarves in the mountains. That all stays. The way of war is the part that is always on.

## Deep dive V: small on purpose, and how we tested it

![How strong each rarity is in simulation, against the band it must stay in](./09_tested.webp)

How strong should a style be? We did not want to guess, so we built a battle simulator. It fights 30 men against 30 men of the same troop: one side with the style, one side without. It runs 2,000 of those fights for every row and counts how often the styled side comes out ahead. 50 means the style does nothing.

Before we trusted it, we checked it against 215 battles recorded in the game. The time between blows came out within a tenth of a second of the real battles (5.75 and 5.81 seconds).

Several plans went through it. One looked great on paper, but its Unique troops came out ahead in 70 to 71.5 fights of 100. Far too strong, so we dropped it. The plan that won gives every rarity a band it must stay in, and a check measures every style of the foot soldiers and the archers against its band.

The latest run, on the values in this build: the ways of war came out at 52.3 to 53.9. Normal styles 52.8, Uncommon 55.3, Rare 57.1, Legendary 58.8, Unique 60.7. The strongest way and style together were two archer pairs, the Dúnedain Vigil with the Dúnedain Mark and Haradrim Swiftness with the Serpent Bow, at 63.8. No single foot soldier or archer went above 67.8.

One pair sits right on the edge. Isengard's White Hand Drill with Unstoppable Frenzy read 63.7 in that run, but with other dice it crosses the limit of 64 in some runs. It is on our list to tune.

The archers are in these numbers too. The simulator now fights bow and crossbow troops as well, and its first run showed the bow styles too strong: the Unique bows came out about three points over the top of their band. We cut them back, and in the latest run every bow style stays inside its band. Riders have a test of their own, but no bands yet, so we will judge them in real battles.

We want an edge, not a decider. A Unique fighter should win more of his duels; your numbers, your ground and your orders should still win the battle.

## What's next

- A hundred against a hundred in the real game, styles on and styles off.
- Each people's own rules for ground, night and sieges, shown under its way of war in the encyclopedia.
- Tuning, once you have played it.

One question for you: Legendary styles are on 179 troops, about one in seven. Too many, or just right? And which style do you want to see in that hundred against a hundred? Tell us in the comments.

## The bigger picture

Every piece in this newsletter is small on its own. Stacked together with the roles, the specialists and the people's own ground, they make an Erebor axe-guard fight differently from a Gondor spearman, and both of them differently from an Uruk of the White Hand.

I hope you see what we are trying to do. Build out core and vital systems that all work together to provide you the ultimate experience in a Lord of the Rings setting with Bannerlord... for now ;)
