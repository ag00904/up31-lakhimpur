# The game, one component at a time

Since 27 December 2026 the work goes component by component instead of place by place. For each one: list its features, compare them with the real
thing (photographs of Lakhimpur, or how it works in reality), play it, improve it, list what is still weak, then take the next.
Aim: other people can try the game without being told what to overlook.

| # | Component | State |
|---|---|---|
| 1 | Hitting and crashes | first pass done, see below |
| 2 | Houses | next |
| 3 | Roads: surface, edges, drains, markings, junctions, dirt | |
| 4 | Vehicles and traffic: shape, handling, sound, how others drive | |
| 5 | People: faces, clothes, walk, what they do | |
| 6 | Shops: fronts, goods, signs, shopkeepers | |
| 7 | Light, sky, weather, sound of the town | |
| 8 | Beginning, controls, missions, help: what a new player meets first | |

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
