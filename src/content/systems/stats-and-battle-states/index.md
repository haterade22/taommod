---
title: 'Every Choice Matters: Troop Stats and Battle Status Effects'
order: 4
track: 'Battle'
status: testing
teaser: 'Two systems we are testing, about one thing: what you recruit, and what you bring to a fight, should change how the battle goes.'
header: ./header.webp
date: 2026-12-05
source: '2026-12-stats-and-battle-states/newsletter.md'
---
Friends of the Free Peoples, and servants of the Shadow,

This time we open the workshop door on two systems we are testing. The first, the new troop stats, is not in a build yet. The second, Battle Status Effects, has its first part in the Tester Build since version 2.0.45.2, off by default. Both are about the same thing: what you recruit, and what you bring to a fight, should change how the battle goes.

*Everything below is work in progress, as we designed it on 5 December. The numbers come from our own simulator, not from the game, and they can still change.*

**The short version**
- **In testing:** a new way to build troop skills, from four layers: **Kingdom, Culture, Fighting Style and Technique**. We tried it on all 188 troops of Gondor.
- **In testing:** **techniques** for specialists, from Normal to Unique, and Unique techniques for great lords like Elrond and Boromir.
- **First part in the Tester Build:** **Battle Status Effects**: a meter for each side, and a state that can turn the battle, once.
- **In that first part:** a signature state for **30 realms**, from Gondor's Perfect Cohesion to Erebor's Baruk Khazâd!

## Balance & Troop Stats System

Players want balance. They crave it. But balance is a fairy tale. Something impossible to achieve.

What we believe players really want, is for each of their decisions to MATTER. They have to make an impact. You go against Rohan and didn't bring pike or spearmen? Oh, you are in for a LONG day my friend. You are facing down Rhûn and brought a massive amount of Archers to destroy their chariots, cavalry and lighter infantry? You are going to have an amazing day.

That is why we decided to revamp how we do troop stats as a test.

*A test on paper. We ran it on Gondor's 188 troops in our simulator. It is not in any build.*

### The problem with today's troops

Today, one shared formula sets the skills of our troops. The result: of Gondor's 188 troops, **112 share their exact skill numbers** with at least one other troop. At tier 3, nine of Gondor's eleven line troops have the very same row. A swordsman from Lamedon and a footman from Harondor are the same man on paper.

### Four layers

In the new system, every skill starts at zero. Four layers add to it:

- **Kingdom.** What every soldier of the realm learns. In Gondor that is the sword first, then Athletics and the spear, and a little skill with the sidearm he carries.
- **Culture.** Where he comes from. Gondor has 26 regions in the test. Dol Amroth breeds riders, Lossarnach axemen who throw as well as they cut, and the Blackroot Vale bowmen.
- **Fighting Style.** How he fights. Gondor's troops use 18 styles, from the Steady line soldier to the Swan Lance of the Swan Knights.
- **Technique.** Only for specialists: a trained art that marks the best men of a region. More on those below.

The four layers give a troop its shape. His tier decides how far that shape reaches: a tier 1 recruit gets a small share of the points, a tier 10 soldier all of them. Each tier also has a ceiling, set by the base game: 260 at tier 6, the most a base game soldier reaches at level 31. It runs from 35 at tier 1 to 435 at tier 10. **The ceiling is a guard rail: in our Gondor test, no troop touches it.**

![How the Swan Knight is built, layer by layer](./01_stats_build.webp)

Take the **Swan Knight** of Dol Amroth, a tier 9 rider. Gondor gives him the sword. Dol Amroth gives him the horse. His fighting style, the Swan Lance, and his Unique technique, Charge of the Swan Knights, add the rest. His Riding reaches 295, his Polearm 285 and his One-Handed 270, under the ceiling of his tier (390).

### Same rank, different homeland

With the layers, each region shows in its men. Four tier 3 troops of Gondor:

- **Lamedon Swordsman:** the best sword and the best legs of the four (80 One-Handed, 90 Athletics).
- **Harondor Footman:** he throws too: 30 Throwing, where the others have 5 to 15.
- **Osgiliath Veteran:** the best spear of the four (65 Polearm), and the most practice with a bow.
- **Arndir Noble:** he rides (25 Riding) and swings a greatsword (45 Two-Handed).

![Four tier 3 troops of Gondor: the tick is today, the bar is new](./02_stats_compare.webp)

### Techniques: the art of the specialist

Only specialists get a technique: **52 of Gondor's 188 troops** in the test. There are **18 techniques**, and each has a rarity: Normal, Uncommon, Rare, Legendary or Unique. A few of them:

- **Gondor Spear Hedge** (Normal): the spear lines of Anórien, Linhir, Ringlo Vale, Cair Andros and Osgiliath, ten troops in all.
- **Lossarnach Axe-Cast** (Uncommon): the three axe throwers of Lossarnach.
- **Morthond Shadow-Draw** (Legendary): the Blackroot Vale Ranger, Vanguard and Shadowbow.
- **Ithilien Ambush Draw** (Unique): the Ithilien Rangers and the Moon Guard.
- **Charge of the Swan Knights** (Unique): the Swan Knights, and no one else.

![The 18 techniques of Gondor, by rarity](./03_stats_techniques.webp)

### Great lords, Unique techniques

Lords get techniques too, at Unique. A lord's technique adds to the skills he has today.

- **Elrond, Gondolin Form:** One-Handed +30, Athletics +20, Bow +20. Two troops of Imladris learn the same form.
- **Boromir, Oath of the White Tree:** One-Handed +30, Polearm +20, Athletics +15.
- **Elphir, Charge of the Swan Knights:** Polearm +45, Riding +35. The same charge as his Swan Knights.
- **Aragorn, Blade of Andúril:** Athletics +40, Bow +25, One-Handed +20. His alone.
- **Sauron, Dominion of the Ring:** a technique that works on his army, not on himself. This one is still an idea.

![Concept: a troop's card in the encyclopedia](./04_stats_troop_card.webp)

![Concept: Elrond's card, with his Unique technique](./05_stats_lord_card.webp)

Both cards are concepts for the in-game screens. The bar shows where each point comes from: kingdom, culture, style and technique. The white tick marks today's value.

### What our test showed

![The test in numbers](./06_stats_numbers.webp)

- **Troops become their own.** Today 112 of Gondor's 188 troops share their exact skill numbers with another troop. With the layers, 8 do.
- **The power level stays.** On average, a combat skill moves by less than one point.
- **Some troops change in a fight, and the average does not.** In our simulator, each new troop fought today's version of itself, 30 against 30, 300 times. On average the new troop won 1.0 point more often. 18 of the 188 moved by 10 points or more: 12 up and 6 down. The Arndir Foot-Knight gains the most (25 points), and the Dol Amroth Foot Knight loses the most (20 points).
- **The simulator is not the game.** It leaves out Athletics, crushing through a block, the cleaving blow and the shield bash. Only a run in the game shows the real effect.

If the test holds up, the next steps are a second kingdom and a run in the game.

## Battle Status Effects

*The first part is in the Tester Build since version 2.0.45.2: the two kinds of meter and the signature state of each of the 30 realms. It is off by default. To try it, open Mod Options, Battle Balance, Battle States, and turn on Enable Battle States. It works in field battles and sieges, not in co-op, and a message tells you when a state begins and ends. The meter on the battle screen, the smaller states and the six states that can come to any army are still in design. The numbers can still change.*

Every battle has a moment where it turns. A line that should break holds. A charge lands at exactly the right time. Battle Status Effects give those moments a place in the game.

Each side has a meter that fills as the battle goes. When it is full, the whole army enters its state for 35 seconds (30 seconds for six of the hosts, such as Gundabad and the Goblins). **Each army gets its state once a battle.**

![Perfect Cohesion in battle (concept)](./07_bse_cohesion_screen.webp)

### Perfect Cohesion

> There is a time in battle where all of the long years of training kicks in. And everything just clicks. You were forged for this. You know this. You are this.

Gondor and the Elves of Imladris, Lothlórien, Lasgalen and Lindon share this state, in purple. The meter grows out of your banner and fills from what your army does well: a kill, a blow stopped on a shield, a parry. When it is full, for 35 seconds:

- 20% more melee damage, 15% more missile damage, and charges 20% harder
- 15% less damage taken
- fear halved, and no panic at all
- 15 morale at once, stamina back half again as fast, and nobody is unsteadied

Each realm adds its own touch. Gondor takes 20% less damage instead of 15%. Imladris pierces armour 15% better. Lothlórien shoots 25% harder. Lasgalen's foes lose heart a quarter faster. Lindon's shields turn more arrows.

### Baruk Khazâd!

The Dwarves fight another way: with rage, and with cunning. Very dangerous. Every dwarf who falls fills their meter, and so does every blow they block or stop on a shield. It never comes in the first half minute of a battle. When it does come:

- 25% more melee damage, and armour pierced 20% better
- 35% more damage to shields, and armour dents half again as deep
- no dwarf can be knocked down or unsteadied

That is Erebor's state. The Dwarves of Ered Luin have their own: the Wrath of Nogrod.

![Perfect Cohesion and Baruk Khazâd!](./08_bse_signatures.webp)

### Two kinds of meter

- **The tempo meter** fills from what the army does, and leaks away in a lull, so a slow fight never gets there. Gondor, the Elves, Rohan, Dale, Isengard, Dol Guldur and most of the realms of Men use it.
- **The pressure meter** fills from what the army suffers. The Dwarves, Mordor, Gundabad, the Goblins, the Misty Mountain Orcs, Dunland, Rhudaur and the Carrock use it.

In our simulated even battles, a meter fills in about six battles of ten, and only after about half of the fighting. The side that fills first wins only about a third of those battles, so the state is a chance to turn a fight around.

![The meter on the battle screen, from locked to spent (concept)](./09_bse_meter_states.webp)

### Every realm its own

30 realms have a signature state. Each realm also has two smaller states that wake at the right moment. Most are strengths, and twelve are weaknesses your enemy can use. Some examples:

- **Rohan, Forth Eorlingas:** the riders charge 30% harder.
- **Dale, The Black Arrow:** bowmen and crossbowmen hit 25% harder and pierce armour 15% better.
- **Mordor, The Eye Turns:** 20% more melee damage, no panic, and the enemy loses heart 40% faster.
- **Dunland, Old Grudge:** 25% more melee damage, and 32% against Rohan.
- **Rhûn, Wainrider Storm:** riders and chariots charge 30% harder.
- **Gondor, The Tower Holds** (a strength): when a Shield Wall or Square stops 20 blows or missiles in 12 seconds, it takes 15% less damage and cannot be knocked down or unsteadied, for 25 seconds.
- **Mordor, The Will Breaks** (a weakness): when Sauron, a Nazgûl or the general falls, the orcs lose heart.

![Every realm its own state](./10_bse_realms.webp)

### Any army can turn

Six states can come to any army, whoever it fights for:

- **Wavering:** a side that loses 15% of its men in 20 seconds loses heart 30% faster and hits 8% softer.
- **Breakthrough:** when an enemy company in contact with yours loses half its men, your company hits and charges 12% harder.
- **Cornered:** a side down to less than a quarter of its men and outnumbered 2.5 to 1 never panics, and hits 12% harder, but takes 10% more damage.
- **Second Wind:** a side that lost a quarter of its men and then has 15 seconds with almost no losses gets stamina back twice as fast, and 10 morale.
- **Steadfast:** a company whose shields stop 25 missiles in 10 seconds takes 15% less missile damage.
- **Crossfire:** when two companies each land 6 missiles on one enemy company in 5 seconds, that company takes 12% more missile damage.

![The two meters, and the six states any army can reach](./11_bse_meters.webp)

All 96 states have their names. Your battles will decide the numbers.

### Your turn

Which realm's state do you want to see first? Which troop of Gondor deserves a Unique technique? And which kingdom should we build this way next? Tell us in the comments.

I hope you see what we are trying to do. Build out core and vital systems that all work together to provide you the ultimate experience in a Lord of the Rings setting with Bannerlord... for now ;)
