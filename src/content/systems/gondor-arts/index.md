---
title: 'Gondor: The Arts of Its Regions'
order: 9
track: 'Kingdoms'
status: design
teaser: 'A technique is what the soldiers of one region do best: the axe of Lossarnach, the glaive of Methir, the long draw of Lebennin.'
header: ./header.webp
date: 2026-12-05
source: '2026-12-gondor-techniques-newsletter/newsletter.md'
---
Friends of the Free Peoples, and servants of the Shadow,

This newsletter is about one part of the new troop design: **techniques**. A technique is what the soldiers of one region do best: the axe of Lossarnach, the glaive of Methir, the long draw of Lebennin. Gondor is the first kingdom they were designed for. Each one has a name, a rarity, some skill points and one to three small traits.

*Status: 14 techniques for Gondor are in the Tester Build. This letter shows the design of 5 December with 35, so names and numbers in the build differ, and nothing here is final. Every test result below comes from our battle simulator.*

**The short version**
- **35 techniques** from **24 regions** of Gondor, carried by 65 of its 188 troops
- **Five rarities**: Normal, Uncommon, Rare, Legendary and Unique
- Each gives **skill points** and **one to three small traits**, in the words the game uses for traits
- **9 tested in their band** in our simulator's melee and ranged tests. The mounted test has no bands yet, and 21 wait for a test that can measure all they give
- A first part is in the Tester Build, the rest is a design: we show it early so you can tell us what you think

## The whole system at a glance

![One technique and all its parts: the Methir Sun-Glaive on the Methir Sun Knight](./01_overview.webp)

![The same card, numbered 1 to 6](./02_overview_numbered.webp)

1. **Region**: every technique belongs to one region of Gondor, and to troops from there.
2. **Name and rarity**: in the game's rarity colours, from white for Normal to red for Unique.
3. **What it does**: the traits, in the words the troop page uses for traits.
4. **Skill points**: the full amount at tier 10. A troop of a lower tier gets a share of it.
5. **Carried by**: the troops that have it. Only specialists get a technique.
6. **Tested**: how often the side with the technique won in our simulator, against the band its rarity must stay in.

*A design preview: the trait words are the game's own, the card is ours. The screen in the game comes later.*

## Where it fits

We are working on a new way to build a troop's skills, from four layers: his kingdom, his culture, his fighting style and his technique. The first three apply to almost every soldier. The technique is the last layer, and only specialists get one.

Our first draft had 18 techniques on 52 troops, and some of them were shared: one Spear Hedge served the spearmen of 5 regions. This version gives every technique to one region. In this version, Anórien, Linhir, Ringló Vale and Cair Andros each have a brace of their own, and the count went up to 35 techniques on 65 troops.

## In the fight

![Methir's line in a recorded battle: the glaive line against Harad, the glaive square, and the archers](./03_fight.webp)

These pictures come from a battle we recorded in the game on 5 December: Methir's line against the Serpent troops of Harad. No technique was in the game on that day, so you see the troops without one. In the design, the Sun Wardens and Sun Knights at the front carry the Methir Sun-Glaive (+2% melee damage), and the Composite Archers behind them carry the Methir Sun Shot (they shoot from up to 8% farther away).

**Try this**, once it is in: give the glaive line room. A glaive needs space for the sweep, so they are a poor choice to hold a doorway.

## Deep dive I: a map of Gondor's arts

![All 24 regions and their 35 techniques, in their rarity colours](./04_map.webp)

Lossarnach leads with 7 troops: the **Axe Heft** for its noble axemen and the **Axe-Cast** for its throwers. Most regions have one or two techniques. A few have a single troop with a technique of his own, such as the Dome Guard of Osgiliath and the Anchor Guard of Pelargir.

123 of Gondor's 188 troops have no technique. That is the point of one: it marks a specialist. The militia has none.

## Deep dive II: four kinds of technique

![The four kinds of technique, what each gives, and which techniques belong to it](./05_kinds.webp)

In the design, every technique gives skill points. What sets one apart is its traits, and they come in four kinds.

- **Strike harder** (7): more melee damage, or armour piercing. The Lossarnach Axe Heft, the Methir Sun-Glaive and the Calembel Greatsword Form are here.
- **Ride them down** (5): Gondor's horsemen hit riders and mounts harder. The Swan Knights keep their seat instead: they resist being unhorsed.
- **Shoot farther** (10): more range, a quicker reload or a steadier aim. The archers of the Blackroot Vale shoot farther and reload faster.
- **Hold the line** (13): the braces and stands of the spear and shield companies. More damage against riders, and resistance to missiles, to being knocked down, knocked back or staggered.

Every value is small, and most are 2 to 5%. Only range (8 to 10%) and the resistances to fear and to being unhorsed (15%) go higher.

**Try this**, once it is in: form the Anórien Infantry to face the enemy horse, and keep the line still until the riders commit.

## Deep dive III: the famous few

![The 5 Unique and 3 Legendary techniques and the troops that carry them](./06_famous.webp)

The 5 Unique techniques, and the troops that carry them:

- **Swan Knight Charge**: the Swan Knights of Dol Amroth resist being unhorsed (+15%), and below 40% of their health they never rout.
- **Silver Swan Bulwark**: the Swan Guard, Dol Amroth's men on foot, do 4% more damage to riders and mounts, and they too never rout when badly hurt.
- **Oath of the White Tree**: the Fountain Guard and the Citadel Guard Captain resist fear (dread drains 15% less of their morale), and below 40% of their health they never rout.
- **Ithilien Ambush Draw** and **Ithil Moon Draw**: the Rangers of Ithilien and the Moon Guard shoot from up to 8% farther away, and below 40% of their health they never rout.

Three Legendary techniques come next: the **Morthond Shadow-Draw** of the Blackroot Vale archers, and the **Lebennin Sea Guard** and **Pelargir Anchor Stand**, two shield companies who throw before they close.

**Try this**, once it is in: put the Fountain Guard where the line will be hurt. Below 40% of their health, they never rout.

## Deep dive IV: small on purpose, and how we tested it

![How strong each tested technique is in simulation, against the band its rarity must stay in](./07_tested.webp)

How strong should a technique be? We used the battle simulator from our fighting styles work. It fights 30 men against 30 men of the same troop, one side with the technique and one without, 2,000 times. It does this for six troops in one of three test groups: melee, ranged or mounted, by what the technique's troops do. Then it counts how often the side with the technique comes out ahead. 50 means the technique does nothing.

Each rarity has a band it must stay in. An Uncommon technique must land between 51.5 and 53.0, and a Unique one between 53.5 and 54.5.

Our first tries missed. With +1% melee damage, the Uncommon techniques came out at 50.8: too weak, so they went up to +2% (52.24). Armour piercing of 2% went the other way, at 54.1: too strong, so it came down to 1.5% (52.25). The Calembel Greatsword Form needed +3% to reach the Rare band (52.6).

A technique's own number does not depend on the fighting styles. Every stack below, and the test of Gondor as a whole, uses the styles as they stand on 5 December. The ranged styles are being rebalanced now, and these tests run again after that.

The ranged test found one technique too strong. The **Lond-Galen Pavise Crank** was Rare at first, with a quicker reload and resistance to missiles, and it came out at 55.31, over the Rare band. Its troops' style, Longshot Mastery, with Gondor's way of war comes out ahead in 63.47 fights of 100 before any technique. We tried 4 other sizes. The 2 that reached the Rare band put that stack over our limit of 64, and the 2 smaller ones fell under the band. In the design it is now Uncommon, with a quicker reload only: 51.9 alone, and 63.7 in the stack.

We also tested every technique on top of its troops' fighting style and their people's way of war. Of the 31 stacks the melee and ranged tests can judge, 29 stayed under our limit of 64. The strongest, at 63.7, are the Crank's and the Morthond Shadow-Draw's: both quicken the reload of troops with Longshot Mastery. Two are over it: the Ithilien Rangers (70.12) and the Moon Guard (69.1). Their style, Ithilien Mark, with Gondor's way of war is over the limit with no technique at all (69.08).

The mounted test has no bands yet, so its 5 techniques have a number but no verdict. The strongest mounted stack is the Swan Knights', at 66.8. Their style, Swan Lance, with Gondor's way of war comes out at 66.25 with no technique. The mounted bands come next.

Then Gondor as a whole. Each of its 188 troops, with its new skills, fought today's version of itself 300 times. On average the new troop won 1.1 points more often; the first draft won 0.8 more. 19 moved by 10 points or more: 14 up and 5 down.

One honest gap: 13 techniques give what their test group cannot use, such as resistance to missiles or extra damage against riders in the melee test. They read near 50 (49.57 to 50.4), which tells us nothing about their strength. 2 more read under their band because the test cannot measure range. 6 give only range or a brace against riders, which no test measures yet. All of these wait for a new test, and then a run in the game.

## What's next

- Rhûn, Harad, and Erebor with the Iron Hills get their regional techniques next, with a newsletter for each.
- Bands for the mounted test, and a test that can measure range, fear and bracing.
- Every stack and the test of Gondor as a whole run again once the ranged styles are rebalanced, the Ithilien Rangers and the Moon Guard first.
- A run in the game, once the design holds up.

One question for you: which region of Gondor would you raise your army from, and which technique do you most want to see in a real battle? Tell us in the comments.
