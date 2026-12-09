---
title: 'The Board Is Set: Tactical Battles in Turns, on a Board of Hexes'
order: 5
track: 'Battle'
status: next-development
teaser: 'A tactical battle in turns, on a board of hexes laid over a real Bannerlord battlefield.'
header: ./header.webp
date: 2026-12-06
built: 2026-12-04
source: '2026-12-board-newsletter/newsletter.md'
---
*A system deep dive for our paid members. The Board Is Set comes in the next Development Build, and it is still in testing, so details can change before you play it. The public build stays on 2.0.42 for now.*

"The board is set, and the pieces are moving." Gandalf said it, and now you can play it.

**The Board Is Set is a new way to fight in TAOM: a tactical battle in turns, on a board of hexes laid over a real Bannerlord battlefield.** You pick a kingdom, muster six squads of its real troops, and fight the AI. Every soldier rolls his own die, and then he acts it out in front of you: the hit, the parry, the block on the shield, the miss and the fall.

This letter goes from the big picture to the details: why we built it, how to read the board, how a match plays, and the rules worth learning.

<div class="shot"><img src="/images/systems/the-board-is-set/02_board_overview.webp"><p><b>The whole board at a glance.</b> Gondor in blue, Mordor in coral, three standing stones in the middle, the ground in colour under the hexes, and a Nurn warg rider striking back at Gondor's horsemen.</p></div>

## Why a board game inside Bannerlord?

In a battle of 500 men, a lot of what makes TAOM special gets lost. The troop roles, the status effects, the kingdom specialties and the ground under your feet all matter, but in a big fight you only see them as small shifts.

On the board, they are the whole game. A spearman's set spear, a shieldbearer's guard, a skirmisher who slips away through a marsh: you see each one decide a fight, one die at a time.

## A new look, built this week

The first version worked, but it looked like a debug screen. So this week we rebuilt the whole battle screen in TAOM's own style: dark woodcut panels, warm ink, and one rule for colour. **Blue is always you, coral is always the enemy**, and gold marks only the one button you need to press.

## Read the board: 1 to 9

<div class="callouts"><img src="/images/systems/the-board-is-set/02_board_overview.webp"><span class="badge" style="left:30%;top:6.5%">1</span><span class="badge" style="left:92.5%;top:6.5%">2</span><span class="badge" style="left:29%;top:46%">3</span><span class="badge" style="left:61.5%;top:19%">4</span><span class="badge" style="left:39.5%;top:25%">5</span><span class="badge" style="left:12.5%;top:74%">6</span><span class="badge" style="left:87.5%;top:71%">7</span><span class="badge" style="left:50%;top:76%">8</span><span class="badge" style="left:33.8%;top:36%">9</span></div><ol class="key"><li><b>The top band.</b> The round, the race to 10 points, what this round's stones give each side, and each army's strength with its breaking point marked.</li><li><b>Details, Log and Speed.</b> The full cards of two squads, the story of the match so far, and how fast the soldiers act.</li><li><b>The squad plates.</b> One cell per soldier, so you read losses by shape. A squad that can still act stands out; a squad that is done goes grey.</li><li><b>The ground.</b> Woods, stony ground, grassland, marsh and barren ground, each in its own colour. Every other hex is open field.</li><li><b>The standing stones.</b> Hold one at the end of a round, from round 3, and it gives you a point.</li><li><b>Your squad card</b> (bottom left). Health, nerve, its marks, and a drawer with your orders: action points, the role call, Guard and Next squad.</li><li><b>The enemy card and End turn</b> (bottom right). The enemy squad you point at, and the crimson End turn. It lights up when every squad has acted.</li><li><b>The middle.</b> Point at an enemy and you see the odds: losses for each side, the roll each die needs, the chance of each result and every reason. When the dice fall, the dice tray shows each die.</li><li><b>The hex popup.</b> Rest the pointer on a hex: its ground, what it is good and bad for, and what it does to your squad and theirs.</li></ol>

One rule runs through all of it: **the screen never gives away a result before the soldiers act it out.** The numbers change when the blow lands, not when you click.

Still to come: a new look for the hex popup, the squad detail cards, the muster screen, the result screen and the ground colours. The designs are picked, and we build them next.

## How a match plays

**Start it from the main menu.** Pick your kingdom, then muster your army.

![In the game: the board tested on twelve battlefields, from the Pelennor to the Black Gate](./03_twelve_battlefields.webp)

**The muster.** You get six squads of your kingdom's real troops. Swap them, then place them on your side of the board. The ground is already laid when you deploy, so you can plan around it.

**Your turn.** Each squad has three action points. Move, attack, or guard, in any order, and switch between squads as you like. An attack or a guard ends that squad's turn. When you are done, end the turn and the enemy moves.

**The dice.** When a squad attacks, every living soldier in it rolls a d20. A squad with fewer men rolls fewer dice, so losses hurt twice. Each die comes to one of six results:

- **Critical:** a natural 20. It always hits, and the damage counts twice.
- **Hit:** the roll beats the defence.
- **Ward:** an arrow that would hit, caught on the shield.
- **Block:** a near miss stopped by the shield.
- **Parry:** a near miss turned aside in the melee.
- **Miss:** everything else.

**Winning.** Three standing stones stand in the middle of the board. From round 3, every stone you hold at the end of a round is a point, and the first side to 10 points wins. An army that falls to a fifth of its strength breaks and loses. After round 10, the side with more points wins. A match is built to last 10 to 15 minutes.

## The rules worth learning

**Flank them.** Hit a squad from a side it is not looking at and you get +3 and no answer. Facing matters: a squad looks at three of its six sides.

**Strike back.** A squad attacked from the front answers each strike. Shield squads answer twice. Most archers cannot answer at all, so keep them behind your line.

**Charge.** A squad with a charge that moves 3 hexes or more before it strikes hits harder and gets no answer. Spears and pikes that see a charge coming strike first, and the horses may rear.

**Read the ground.** Five kinds of ground change the fight. Woods shelter foot soldiers from arrows. Stony ground helps the line hold. Grassland is made for the charge. Marsh slows everyone except skirmishers. Barren ground leaves everyone open to arrows.

**Fight at home.** Every people has a home ground, read from its troops' own role data: the Elves in the woods, the Dwarves on stony ground, Rohan's riders on the grassland, Mordor in the marsh and the barren waste. At home a squad fights a little better and takes no penalty from the ground.

**Use your calls.** Each turn you get two calls. A call lets one squad add its role's special order to its guard or attack:

- **Watch** (spears, pikes, the battle line): the first enemy to walk up takes a strike at once.
- **Volley** (archers): a volley that wounds pins the target, breaks its guard and shakes its nerve.
- **Shove** (shock troops, berserkers, beasts): push the target back one hex, or stagger it.
- **Skirmish** (skirmishers and riders): strike, then move away in the same turn.

**Watch their nerve.** A squad loses nerve when its own men fall and when a friend nearby falls or runs. A squad with no nerve runs from the field.

## In the fight

<div class="shot"><img src="/images/systems/the-board-is-set/06_odds_and_cards.webp"><p><b>Read the odds before you strike.</b> Your squad on the left, the enemy on the right, and between them what the attack will cost each side, the roll each die needs and every reason behind the numbers.</p></div><div class="pair"><div class="shot"><img src="/images/systems/the-board-is-set/07_dice_tray.webp"><p><b>The dice tray:</b> one die for each soldier, with its roll and its result. A hit on your squad is coral.</p></div><div class="shot"><img src="/images/systems/the-board-is-set/08_hex_popup.webp"><p><b>The hex popup:</b> what this ground does to each kind of squad, and to the squad you chose.</p></div></div>

## What is not on the board yet

Heroes, chariots, war elephants and mûmakil are not in it yet, and neither is co-op. The AI is the only opponent for now.

## Three things to try first

- **Flank with your riders.** Pin an enemy squad from the front with your foot, then bring the horse in from its side for +3 and no answer.
- **Fight on your home ground.** Play an Elven kingdom and hold the woods, or play the Dwarves and dig in on stony ground. Then lure the enemy onto it.
- **Win on the stones.** Forget the kill count for one match. Hold two stones from round 3 and make the enemy come to you.

## Why this matters

The Board Is Set is where every system we built this year meets in one place. The troop roles decide what a squad can do. The status effects stack on the plates. The kingdom specialties and the home ground change the dice. If you want to see how all of TAOM's systems fit together, this is the clearest view of it.

I hope you see what we are trying to do. Build out core and vital systems that all work together to provide you the ultimate experience in a Lord of the Rings setting with Bannerlord... for now ;)
