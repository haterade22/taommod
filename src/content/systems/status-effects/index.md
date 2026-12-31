---
title: 'Blows That Leave a Mark: Status Effects in TAOM'
order: 3
track: 'Battle'
status: testing
teaser: 'In TAOM, a hard blow can now leave a mark on the man it hits.'
header: ./header.webp
date: 2026-12-06
built: 2026-12-02
source: '2026-12-effects-newsletter/newsletter.md'
---
*A system deep dive. Everything here is in the Tester Build (version 2.0.44 and later), except where we say it is still in the works. The Public Build and the Development Build do not have it yet.*

In vanilla Bannerlord, a blow does its damage and that is the end of it. In TAOM, a hard blow can now **leave a mark** on the man it hits. A wound that keeps bleeding. Armour beaten in. A horse that can no longer run. A soldier whose nerve is shaking.

These are **status effects**, and they come from the troop roles we wrote about in our last letter. What a soldier is decides what his blows leave behind. A berserker opens wounds. A shock trooper dents armour. A spearman slows horses. Every effect works for your soldiers and for the enemy's, and every effect works on you.

![The hero in the thick of it: bleeding, his armour dented, and both on screen](./00_effects_hud.webp)

## The effects

**Wounds**
- **Bleeding.** Berserkers open wounds that keep costing a man health every second.
- **Puncture.** The thrust of a spear or a pike, and a crossbow bolt that goes home, leave a small, deep wound that keeps bleeding. A cut with the edge or a hit on the shield leaves none.
- **Poison.** The arrows of orcs, goblins and Uruks, the blades of Dol Guldur and the Snow Orcs, and the bite of the great spiders. Poison keeps working long after the blow.

**Armour and footing**
- **Dented armour.** Shock infantry and crossbowmen beat the enemy's armour in, up to a quarter of it. Everyone who strikes that man after them gains by it.
- **Stun.** A hard hit from a shock trooper's mace or hammer can put a man on foot on his back.
- **Knocked down by the wheels.** A chariot that runs through a line at speed throws men off their feet.

**Horses**
- **Slowed mounts.** When spearmen, pikemen or skirmishers wound a horse or its rider, the horse slows down, by up to almost half its speed.

**Nerve**
- **Unsteadied.** A cavalry charge, or a blow from the saddle, can shake a man on foot. For a few seconds he loses heart, he hits softer, and every fear takes more from him.
- **Suppressing fire.** Arrows and bolts wear a man's courage down, even when his shield stops them.
- **Dread.** Every wounding blow from an orc, a goblin or an Uruk takes heart from the man it hits.

**The beasts**
- **Fearless and reckless.** Trolls, great spiders and the Bear-warden fear nothing and never run. A beast that kills can go reckless: it ignores your orders and hunts, and every further kill keeps it going.

![One mark for each effect](./02_effects_card.webp)

### The rules that make it fair

- **Most effects stack, whoever lands the blow.** Three of your spearmen can work on one rider together.
- **Every effect has a limit.** A Unique troop reaches the limit sooner, but no troop goes past it.
- **A blocked blow leaves nothing.** A good shield is your best cure.
- **The Shield Wall is your answer to arrows.** In a Shield Wall, a man with a shield takes no harm to his courage from enemy fire.
- **Kingdom specialties make an effect stronger.** A kingdom that is known for its shock troops dents armour faster than one that is not.

## New: Hearten, the leader's cure

A good leader does more than give orders. **Hearten** is a cure: it takes bad effects off your men in the middle of the fight.

- The general rolls for his whole army, and every captain rolls for his own formation, about every half a minute.
- On a win, each man in reach loses one, two or all of his bad effects. A bleeding wound closes. A dented plate is set right. A shaken man finds his feet.
- What is already lost stays lost. Hearten ends effects. It does not heal.
- When a leader on your side clears an effect, your feed says "Heartened".

Keep your heroes alive and in the fight. Their men are the ones who get back up.

## You feel it too

The player is not safe. Bleeding, puncture and poison take your health. Your armour dents. Your horse slows down. A mace can put you on the ground, and a rider can shake your arm.

Your courage is your own. Suppressing fire and dread do nothing to you. The effects on your health follow the damage setting of your game, so on the easier settings they bite less.

## See it on your screen

![The hero in the thick of it: bleeding, his armour dented, and both shown on screen](./00_effects_hud_explained.webp)

**How to read it**

1. **An effect on you.** Its name, how strong it is now (here, 0.44 health a second), and the seconds left. The line under it runs down as the effect ends.
2. **A second effect** stands under the first. Here his armour is dented: 8% less armour for 8 more seconds.
3. **The mark.** The same picture as on the troop page and at the crosshair, in the colour of the effect.
4. **Your feed.** A line for each effect that starts on you.
5. **Your ring.** Your health falls as the wound bleeds.

![Your effect bar: what you suffer now, how strong it is, and how long it lasts](./03_effect_bar.webp)

- **Your effect bar** sits beside your health. It shows each effect on you, how strong it is, and the seconds it still lasts. With nothing on you, the bar is gone.
- **Your feed** tells you when something new starts: "You are bleeding", "Your armour is dented". When your own blow leaves a mark on an enemy, the feed tells you that too.
- **The man at your crosshair** shows the marks of what his blows leave, and a second row with the effects that he suffers right now.
- **The troop page, the troop tree and the party screen** show each troop's marks. Point at one to read its numbers.
- **After the battle,** the battle report counts what each effect did.

![Your feed lines](./04_feed_lines.webp)

![Read the battle at a glance](./06_ui_card.webp)

## Concussed

This effect came after we wrote this letter, and it is in the Tester Build now. **Some blows hit so hard that a man does not know where he is.**

A mace or a hammer to the head in the hands of shock infantry, or the fist of a troll, can **concuss** a soldier on foot. For three seconds he is lost: he staggers, he does not attack, and every blow that lands on him does 20% more. Then he comes back to himself, and for six seconds he cannot be concussed again.

**Still in the works:** a new animation for it, a soldier holding his head like he just took the hit of his life. Until then he staggers.

## Three things to try tonight

- **Wear them down, then strike.** Send crossbowmen at a heavy enemy line first, then your shock infantry. The dents the bolts leave make every blow after them count.
- **Stop the horse, then the man.** Put spearmen on your flank. A slow horse cannot ride away from the next spear.
- **Keep your captains close.** Put a hero in each formation that will take the hardest blows, and watch for "Heartened".

## Why this matters

Status effects turn a battle from a trade of hit points into a fight where who you bring, and how you use them, decides the day. They work because the roles under them work. And they are the base for what comes next.

I hope you see what we are trying to do. Build out core and vital systems that all work together to provide you the ultimate experience in a Lord of the Rings setting with Bannerlord... for now ;)
