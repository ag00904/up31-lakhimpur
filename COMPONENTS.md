# The game, one component at a time

Since 27 December 2026 the work goes component by component instead of place by place. For each one: list its features, compare them with the real
thing (photographs of Lakhimpur, or how it works in reality), play it, improve it, list what is still weak, then take the next.
Aim: other people can try the game without being told what to overlook.

| # | Component | State |
|---|---|---|
| 1 | Hitting and crashes | first pass done, see below |
| 2 | Houses | first pass done, see below |
| 3 | Shop names: real ones where the shop really is, believable local ones elsewhere | next |
| 4 | Driving: what makes it fun | |
| 5 | People: faces, clothes, walk, what they do | |
| 6 | Roads: surface, edges, drains, markings, junctions, dirt | |
| 7 | Traffic: shapes, sound, how others drive | |
| 8 | Shops: fronts, goods, shopkeepers | |
| 9 | Light, sky, weather, sound of the town | |
| 10 | Beginning, controls, missions, help: what a new player meets first | |

Before a component is called done: gather facts first, improve from them, then compare a second time against sources not looked at before.

## 1. Hitting and crashes (js/body.js, js/sim.js)

| Feature | Before | Now |
|---|---|---|
| Person hit by a vehicle | tipped over like a board | thirteen joints fall by themselves: over the bonnet, off the roof, along the road, against walls |
| After the fall | up at once and away | lies longer the harder the blow, gets up over the knees, limps |
| Bystanders | ran away | some come running, one kneels, one phones; traffic stops for the person on the road |
| Punch | one arm, one hit floors anybody | left, right, hook; head snaps round, steps back, falls on the third |
| Player hit | flash of red | flinches, stumbles, can be knocked down |
| Two-wheeler hit | rider stayed on | rider and passenger fly off, the machine slides on its side with sparks |
| Vehicle damage | none to see | dents and scraped paint where it was struck, glass on the road, the vehicle turns when struck off its centre |
| Cattle | like a wall | pushed aside, off its legs in a hard hit, then runs |
| Camera and sound | shaking | a kick in the direction of the blow; thud, sheet metal, glass |

Still weak: doors, bumpers and windscreens do not come off; stalls, benches and cones do not move; no kicks, holds or weapons; nobody but Tota's boys and the police hits back.

## 2. Houses (js/makaan.js, js/core.js, js/detail.js)

Compared with news photographs of Shiv Colony (August 2026), Gangotri Nagar (August 2025, September 2026) and Gandhi Nagar (September 2026).

| Feature | Before | Now |
|---|---|---|
| Row | separate boxes with sand between | wall to wall: 10,452 slits closed, about 16,000 homes added in empty stretches (invented) |
| Front | a picture on a flat wall | real openings with depth, about 41,000 homes; wide footprints are split into several homes |
| Gate | thin painted door | wide iron gates in six patterns: louvres, circle and rays, slats, corrugated, bars with a curtain, panels; some stand open |
| Upper floor | flat | leans out on a coloured slab, balcony, sunken balcony or flat; bars, pipes or pierced brick |
| Walls | large patches of brick | plaster that ages: rain runs, damp at the foot, a little brick; bare brick between cement pillars |
| Foot and threshold | none | dark painted foot, ramps over the drain, steps, high plinths, weeds, stacks of bricks |
| Roof edge | same everywhere | wall, pierced wall, pipe rail, pillars with rods; stair room with a door |

Still weak: houses away from any lane keep the old flat walls; upper floors above shops keep the painted front; gates of ordinary houses do not open;
nobody comes out of a door; which house looks how is invented, not mapped house by house.

## 3. Shop names (js/dukaan.js, tools/boards.txt, tools/build_boards.mjs)

Aryan: "random shop names make the feel go away". Before, about 610 real names hung, and every other shop wore one of 48 invented texts.

| Feature | Before | Now |
|---|---|---|
| Real names | about 610, from the open places map | 1,137: another 525 from three open business lists, each on the street its address gives |
| All other shops (about 15,000) | 48 texts, some of them jokes | 992 different local boards (family or lucky name and trade, Hindi and English mixed); the same one never within 150 m |
| Language | mostly English letters | a good third of the real names lettered in Hindi, as on the boards in photographs |
| Look of a board | one colour, one frame | five kinds after news photographs: white sheet with a coloured name, address line and strip of goods; coloured sheet; block with a drawn sign; two-colour print; dark board with English letters |
| Market streets | Galla Mandi, Sarafa Bazar, Mishrana, Tharbaranganj, Baksa Market had mostly walled houses | rows of shops |
| Painted wall advertisement | mirror writing on some walls | reads the right way, on one wall only |

Second check: a fourth list (indiainfo.net) and newspaper reports, not used for the first round, put the same shops on the same streets (Mithai Wala on Main Road,
Rewari Sweets at Saujanya Chowk, Govind on Mela Road, Lala Kashinath on Kachehri Road, the jewellers of Galla Mandi Road). It added about 80 more shops.

Still weak: the street is right, the place along the street is not known for the new names, so the order is a guess; 41 real names have no street and hang anywhere in the
middle of town; some listed shops may have closed since; Hindi spellings are made from the English names; colours and small print are invented.
