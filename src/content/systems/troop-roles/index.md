---
title: 'Every Soldier Has a Purpose: Troop Roles, Weights and Functions'
order: 2
track: 'Battle'
status: testing
teaser: 'Every troop in TAOM now has a role: a weight (how heavy he is) and a function (what he is for).'
header: ./header.webp
date: 2026-12-06
built: 2026-11-29
source: '2026-12-roles-newsletter/newsletter.md'
---
*A system deep dive. Everything here is in the Tester Build (version 2.0.44 and later). The Public Build and the Development Build do not have it yet.*

For years, Bannerlord has known four kinds of soldier: infantry, archer, cavalry and horse archer. To the game, a Gondor spearman and an Uruk berserker were the same thing with different gear.

That is over. **Every one of the more than 1,200 troops in TAOM now has a role, the trolls and the other beasts included.** The role is two things put together: a **weight** (how heavy he is) and a **function** (what he is for). A "Heavy Shock Infantry" is a different soldier from a "Light Skirmisher", and he fights like it.

This letter is about that system: how it works, what it does in battle, and how you see it on your screen.

![The whole battle screen of the roles system](./00_full_hud.webp)

## The functions: what a soldier is for

A function is the job a soldier does on the field. There are 20 of them in use today, and each one has its own strengths.

**On foot**
- **Melee Infantry:** the backbone. Sword and shield, steady and reliable.
- **Spearmen and Pikemen:** the answer to horses. A spearman who stands still with his spear set hits a charging rider 40% harder, and the horse may rear.
- **Shieldbearers:** the men who hold when the line bends. Their shields turn arrows aside, and in a Shield Wall or a Square no horse rides them down from the front.
- **Shock Infantry:** two-handed weapons, or a big weapon and no shield. They hit hardest when they run into the enemy, and they break shields.
- **Berserkers:** the rarest and the wildest. Their blows open wounds that keep bleeding.
- **Dual Wielders** (since version 2.0.45): a blade or an axe in each hand. A strong attack that opens bleeding wounds, but no protection from arrows.
- **Skirmishers:** throwers who harry and wear the enemy down.

**At range**
- **Bowmen, Crossbowmen and Marksmen:** three kinds of archer. Crossbow bolts dent armour. Marksmen are the longbows, the best shots in the army.
- **Hybrid Archers:** archers who also fight well hand to hand, and whose arrows bite through armour.

**Mounted**
- **Shock Cavalry:** the lance and the heavy charge.
- **Melee Cavalry:** riders who stay in the fight after the charge.
- **Horse Archers, Outriders and Mounted Skirmishers:** fast, light and hard to catch.
- **Beast Riders:** wargs, spiders and the other great mounts of Middle-earth.

**The heavy and the strange**
- **Charioteers:** the chariots. Massive damage, and their wheels throw men off their feet.
- **Machinery:** a function that is ready for the war machines of the Dwarves; no troop has it yet. Big damage, hard to control, and prone to breaking.
- **Beasts:** trolls, great spiders and their kin. They fear nothing and they never run.

**The leaders**
- **Commanders and Captains:** heroes who lead. More on what they do in the next letter.

![Troop roles, part 1: on foot, bows and crossbows](./02_roles_on_foot.webp)

![Troop roles, part 2: riders, beasts, leaders and weights](./03_roles_riders_beasts.webp)

### How a troop gets its function

- Most functions come from the gear the troop carries. A spear in the main hand makes a spearman. A two-handed weapon makes shock infantry. A bow on a horse makes a horse archer.
- The elite functions we chose by hand, because gear alone cannot show them: pikemen, shieldbearers, berserkers, marksmen, outriders and more.
- A function belongs to the troop. When you upgrade a soldier, he takes the function of his new troop.

## The weights: how a soldier moves and endures

Every troop also has a **weight**, measured against the usual armour of his tier. Weight is about stamina and staying on your feet.

- **Light:** fast and mobile. The biggest stamina pool and the fastest recovery. A light soldier never pays a stamina penalty.
- **Medium:** balanced and good all around. A little harder to knock down or stagger.
- **Heavy:** slower and quicker to tire, but very hard to knock over. With a shield in his hand, a heavy soldier also turns aside some of the arrows that would hurt him. Heavy troops are the defensive or offensive power houses, depending on their function.
- **Extra heavy and colossal:** trolls and the great beasts. They play by their own rules.

A light skirmisher can run circles around a heavy shieldbearer. A heavy shieldbearer can stand in the rain of arrows that sends the skirmisher running. Neither is better. They are different tools.

## The tiers: what a kingdom is known for

Not every kingdom trains every kind of soldier equally well. Each kingdom has **specialties**: functions it is famous for. A specialty makes that function stronger in that kingdom's hands, and it has a rank, shown by its colour.

- **Uncommon** (green)
- **Rare** (purple)
- **Legendary** (orange)
- **Unique** (red): new in this build.

**The Unique tier** is for the few troops that a kingdom is truly known for. Mordor's beasts and assassins, the great beasts of the Anduin Vale, and a few dozen named elite troops across the kingdoms. A Unique troop gets the strongest version of everything his function does.

A specialty is a strength, not a cheat. Every effect has a limit, and a Unique troop reaches that limit sooner. He never passes it.

## Your army forms up by role

When you lead a battle as the general, your troops now go into formations by their function. Spearmen stand with spearmen, archers with archers, and the heavy mounted (charioteers, war machines and beast riders) get a formation of their own. The Order of Battle screen keeps this split for you.

Do you prefer your own layout? Switch "Role Formations For Your Troops" off in Mod Options, and your saved layout comes back.

## Read the battle at a glance

A system is only good if you can see it. So roles are now on your screen everywhere.

![The full battle screen of the roles system, numbered](./00_full_hud_explained.webp)

**How to read your battle screen**

1. **The man at your crosshair.** His kingdom and his name. Under them, his weight and his function ("Medium Shieldbearer"). The role picture at the left takes the colour of his kingdom's rank for that role, and the marks at the right show what his blows leave.
2. **Your company cards.** One card for each company, at the left and the right. Each card shows the number of men, the role that half the company has, and up to three marks of what its blows leave.
3. **The company markers on the field.** The same role picture and marks float over every company, yours and the enemy's. Read the enemy line before it reaches you.
4. **Your effect bar.** What you suffer now: its name, how strong it is, and the seconds it still lasts.
5. **Your feed.** A line when a new effect starts on you, and when your own blow leaves a mark on an enemy.
6. **Your ring.** Your health, your horse and your shield in one circle.
7. **The balance bar.** The strength of both sides, from the game itself.

*Items 1, 4 and 5 are clips from the same battle, put on one picture so that you can see the whole screen at once.*

![The plate under the name of the man at your crosshair](./04_crosshair_plate.webp)

- **In battle:** the man at your crosshair shows a small plate under his name, with his weight, his function, his rank colour and the marks of what his blows do.
- **On your order cards:** every company shows its role and its marks, yours and the enemy's.
- **The troop page and the troop tree:** the role, the rank and the marks, with a hover that gives the numbers.
- **The party screen and the recruitment windows:** short role letters on each portrait (SP for spearman, SB for shieldbearer, HA for horse archer, XB for crossbowman and so on), in the colour of the rank.
- **After the battle:** a new Roles page on the battle report shows how each role and each weight did.

![Read the battle at a glance](./05_ui_card.webp)

![Your order cards show each company's role and marks](./07_formation_cards.webp)

## Three things to try tonight

- **Spears against horse.** Halt your spear line before the enemy charge lands, and watch the horses rear.
- **Shock troops at a run.** Order the charge from a distance, not from a standing start. Shock infantry hit hardest at speed, and they break shields.
- **Light against heavy.** Send light skirmishers around a heavy enemy line, and keep them moving. Then do the reverse: hold a heavy shield line under arrows and see who tires first.

## Why this matters

Roles are the base for everything that comes next. The status effects in our next letter come from roles. The kingdom specialties come from roles. The new AI and the new battle tools read them too.

I hope you see what we are trying to do. Build out core and vital systems that all work together to provide you the ultimate experience in a Lord of the Rings setting with Bannerlord... for now ;)
