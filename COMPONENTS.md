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
