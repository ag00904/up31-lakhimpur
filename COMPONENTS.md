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

## 4. Driving (FEEL and stepVehicle in js/sim.js, camera and tyre marks in js/main.js, engine and wind in js/audio.js)

Aryan: "the driving is not that enjoyable, check what makes it enjoyable". Our vehicles held the road like real ones. Handling data published by GTA 5 modders says a
typical car there grips at about 2.2 g, more than twice a real tyre, and write-ups by designers and players name the same few things again and again: it goes where you
point it, slides you can steer, vehicles that differ, speed you can see and hear, small crashes that do not stop you, close traffic. None of the code or numbers of another game is used.

| Feature | Before | Now |
|---|---|---|
| Quarter turn at 43 km/h | Bolero 2.7 s, Activa 1.9 s, auto 3.1 s | Alto 1.3 s, Bolero 1.7 s, Activa 1.25 s, auto 1.75 s, truck 2.5 s |
| Steering keys | slow wheel | a tap is a small correction, full lock in .14 s (Activa) to .5 s (truck), quicker back |
| Handbrake | Bolero turned 97 degrees in 3.1 s and stopped | half a turn in 1.1 to 1.3 s; throttle holds the slide, steering against it ends it in about half a second |
| Pull and brakes | 0 to 50 in 3.7 s (Bolero), 13.8 m to stop from 50 | 3.2 s, 9.9 m; real gears with a short gap at each change |
| Walls | a scrape could cost up to half the speed | the car turns along the wall and keeps going; a head-on crash still stops it |
| Camera | fixed look | lower and wider with speed, looks into the bend, swings out in fast bends and slides, leans, shakes on bad ground (all off with "reduce motion") |
| Sound | one engine note | gears, wind, road rumble, tyres that growl before they squeal |
| Traces | smoke | tyre marks, two lines for a car and one for a two-wheeler |
| Close pass | nothing | from 34 km/h, 5 rupees and more for each in a row, a horn from the other driver |
| Damage | bar only | below half, less pull and a drag to the dented side |
| Car stealing chase | test player got away in 1 of about 5 tries | 4 of 4; the police kept their old limits |

Second check with seven articles not used before (among them the makers of Burnout on Dangerous Driving, PC Gamer on GTA 3, a three.js forum thread on Trigger Rally): added the
camera swing in fast bends, the damaged vehicle and the tip about sliding. Same drive at 20, 30, 60 and 120 frames a second ends within a few degrees.

Still weak: only measured and seen in pictures, not felt by a person with keys on a MacBook; no jumps or steep ground; vehicles never tip over; traffic does not yet
react to being passed closely; sounds were not heard by anyone yet.

## 5. People in the street (js/log.js, movements in js/motion.js, things carried in js/acts.js)

Aryan: "then NPCs have to be improved". Counted before: of the passers-by in a street about 9 in 10 only walked on and on along the edge, the rest stood. What designers say (Ubisoft
Montreal on cities, a talk with Rockstar on their next city, the crowd people of Assassin's Creed 2) comes down to: many short different actions, each person with an errand of their own,
answers that differ from person to person, and people who notice each other. Who is out there comes from news photographs of Lakhimpur's markets: families, women with bags of thin
black plastic, men bent over a counter, sellers sitting.

| Feature | Before | Now |
|---|---|---|
| Errands | none | to a shop front: look, ask, pay, leave with a bag; across the road: look both ways, palm up, go; phone, shoelace, wiped forehead |
| Together | everybody alone | friends, couples, a parent with a child, side by side; they wait for each other |
| Things carried | nothing | cloth bag, plastic bag, bundle on the head, walking stick, phone |
| Meeting | passed through each other | folded hands, a chat, a wave |
| Rickshaws | passengers never changed | people wave one down and get in, others get out |
| Where | anywhere, thin | where the shops are: about 42 people within 60 m on Mela Road (before 13), 70 in Khaprail Bazar with the sellers; in the bazaar they walk in the road and draw aside |
| Hours | always the same | most from late afternoon to half past eight, a quarter at night |
| Tempers | all alike | calm people greet you, timid ones step away, cross ones scold and shake a finger, curious ones film |
| Memory | none | whoever saw you hit somebody answers it for two and a half minutes: runs, scolds or films |
| Heads | looked at you only when very near | turn to somebody running, a fast vehicle, each other |

Second check with sources not used before (write-ups on the crowds of Assassin's Creed 2 and Hitman, a study of films of Indian traffic): added the turning heads and walking round
somebody who stands still (33 of 40 pass without touching). In three minutes with some 90 crossings traffic knocked down one person.

Still weak: 15 body models for everybody, so faces and clothes repeat; no scarves over the face, no helmets in hand; nobody goes in or out of a house door; what they say is a few lines of text,
not voices; how many people stand where at which hour is a guess.

## 6. Roads (js/gaddha.js, coatRoads in js/world.js, SURF in js/basti.js, wheels() in js/sim.js)

Compared with photographs and reports in Amar Ujala of 2026. Ours were one pale, clean surface with a ruler-straight edge, and nothing under the wheels.

| Feature | Before | Now |
|---|---|---|
| Colour of tar | pale, like concrete | grey where worn, black where new |
| State of each road | all alike | from the reports: broken on Kachehri, Kapoorthala, Naurangabad (first part), Behjam and Gola Road; Nighasan and Mela Road are whole since the widening of June; dug up to the sand between Arya Kanya Chauraha and Baksa Market |
| New tar | Nighasan Road only | also Imli Chauraha to Mela Maidan and the road past GGIC (October), Garhi Road (end of November), with a black lip above the earth at the edge |
| Potholes | faint spots in the picture | broken rim, stones, dust carried out; peeled top layer, cracks, patches |
| Brick lanes | whole | bricks missing in steps, earth below, loose ones lying about, grass along the edge |
| Edges | straight | sand driven on to the road, gravel |
| Speed breakers | none | painted bars across some lanes and lesser roads |
| Under the wheels | smooth | each wheel drops into a hole or climbs a bar: tilt, thud, dust, a little speed lost; two-wheelers twitch. No damage |

The second check, with reports not read before, corrected the first map: three roads listed as broken in the summer had been tarred since.

Guesses: where on a broken road a hole sits, where the speed breakers are, the state of every road no report names, and the line of the road past GGIC (chosen because its length on the
open map, 222 m, fits the 230 m of the report).

Still weak: holes are pictures, not hollows, so there is no depth from very near; no water in them; traffic drives through them instead of round them (next: traffic); no manholes, no covered
drains, no painted numbers on the poles; white lines only on the wide roads.

### 6b. Width and layout (js/chaurai.js, tools/build_widths.py, data/widths.json)

The open map has the lines of the roads but no widths. Until now every road had one standard width for its type (highway 13 m, main road 11, 10 or 8, lesser road 6.4, lane 5.2), which was our guess.

| Road | Before | Now | Where the figure comes from |
|---|---|---|---|
| Sitapur Road in town, Mela Road, Nighasan Road | 11 m | 10 m, white edge lines, dashed middle line | report: LRP to Manjhra widened from 7 to 10 m, finished June 2026; the lines from its photo |
| Rajapur crossing to the canal bridge | 14 m with divider | the same | report: 7 to 14 m, 930 m long |
| Garhi Road | 8 m | 5 m of tar, brick strips at both sides | report: 5 m planned (3 m before), first 800 m rebuilt; the rest is assumed to follow; strips from the photo |
| Naurangabad Road | 6.4 m | 7 m, brick strips on the first 700 m | report: 7 m today, four lanes planned; strips from a photo |
| Canal road | 5.5 m | the same | report |
| Hospital Road | 6.4 m | 8 m, footpaths | judged from a photo; footpaths from a report without a width |
| Road past GGIC | 5.2 m | 7 m | judged from a photo |
| Main Road, Kachehri Road, Seth Ghat Road, Khaprail Bazar, Mishrana Road | 5.2 to 8 m | 7, 7, 7, 6 and 6.4 m | chosen to fit the measured space between the houses; footpaths on Main and Kachehri Road from reports |
| Bus Station, Kapoorthala, Behjam, Kheri Road, other state and district roads | 8 to 11 m | 7 m | usual two-lane width in India, not measured here |
| Highway 730 (Gola Road, LRP bypass) | 13 m | 10 m | listed as two lanes with paved shoulders; 10 m is the usual size of that type |
| 488 narrow lanes (24 km) | 5.2 m | 3.4 to 5.1 m | the space between the houses, from the building outlines, times .62; the share is a guess |
| All other lanes and lesser roads | 5.2 and 6.4 m | the same | guess |

Also: houses that stood on the tar are cut back at the front (117; most by less than a metre), and cars seldom enter lanes under 4.7 m.

Still weak: footpaths are flat strips without a kerb, and their width (about 2 m) is a guess; a road keeps one width over its whole length; no turning lanes or islands at the crossings; the building outlines
were drawn from the air, so the space between two houses can be off by a metre or more.

## 7. Traffic (js/yatayat.js, drive() in js/sim.js)

Facts: reports in Amar Ujala of 2026 (about 7,000 e-rickshaws in the city and no stand; where they wait; jams when schools close and in the evening; vehicles parked on both sides of the busy
roads; heavy vehicles barred by day in the week of Diwali), a study with sensors in six Indian cities (the gap at the side grows with speed, two-wheelers keep the smallest), and an
interview with Rockstar (drivers go round what stands in the way, stop for no clear reason, brake for walkers).

| Feature | Before | Now |
|---|---|---|
| Line | one fixed track on each side | every driver weighs the whole width several times a second: who is slower ahead, who comes the other way, holes, their own habit |
| Overtaking, 75 s near the player | 0 or 1 | 5 to 22, often with a short horn |
| Number near the player (110 m) | about 11 | 15 to 30, a third of that at night |
| Mix | the same everywhere | mostly two-wheelers and rickshaws; hardly any car in the lanes; lorries in the town only at night, with tractors outside it; more school vehicles at school hours |
| Rickshaws | drove on and on | stand at an angle at eight crossings named in the reports, leave when somebody gets in; empty ones crawl along the edge and stop |
| Crossings | full speed | off the pedal, wait for whoever is already in it |
| Wrong side | nobody | one two-wheeler in twenty |
| Brushing through each other | 4 to 5 times in 75 s | once in four such tests |

Missions in the new traffic: fare, tea, sugarcane, fight and stealing pass. The race is lost by the test driver as before the change.

Guesses: the exact places of the waiting rickshaws within a crossing, the shares of the vehicles, and that heavy vehicles are kept out on ordinary days too.

Still weak: no carts pulled by hand or by horse in the moving traffic, no traffic policeman who really holds vehicles back, no drivers who get out and quarrel after a crash, no ambulance in the
jam; buses do not stop for passengers.

## 8. Shops (js/khuli.js, openOf and iShop in js/world.js, keepers in js/log.js)

Compared with 15 photographs of the market in Amar Ujala, 2025 and 2026. Ours were flat pictures painted on the wall, the same dozen for every shop.

| Feature | Before | Now |
|---|---|---|
| Front | painted | cut open, a room up to 2.5 m deep behind it, a step in front |
| Goods | in the picture | real pieces: shelves on both side walls, a counter, things hanging in the opening and standing on the step |
| What is sold | by kind of shop | by the words on the board: utensils, hardware, puja things, furniture, shoes, bangles, tea, electrical goods and cycles besides the old kinds, 17 in all; the small print on invented boards follows too |
| Shutters | a quarter of the shops closed | about one in eight closed; open ones have the shutter rolled up above |
| People | customers looking at a wall | a shopkeeper behind the counter in the nearest seven shops, who talks while somebody is buying |
| Night | the front glows | the room is lit from inside |

First check: sweets on a sloping counter with boxes at the side, steel pots on the step with pans above, clothes on rails, garlands and packets hanging in the opening. Second check, with a medical store, a grocery
and a stall not looked at before: rolled-up shutter, rails and pasted posters were missing and have been added.

Guesses: which shop has what, and how each is laid out. The photographs show kinds of shops, and only a few of them are of a named street. The grocery is in Mohammadi, the medical store in the district.

Still weak: clinics, banks, hotels and gyms are still painted fronts; nobody can walk in; goods are plain shapes without print; real shops are fuller and less colourful; the shutter never moves; no smoke or sound from
the sweet shops.

## 9. Light, sky and sound (js/mausam.js, sky and light() in js/main.js, lamps in js/world.js, js/awaaz.js)

Compared with reports and photographs in Amar Ujala, October to December 2026. Ours had one clear sky for every day, every lamp orange and working, and no sound from anything but the player.

| Feature | Before | Now | From |
|---|---|---|---|
| Morning | clear | fog from the night until about nine or ten, on some days thick, on some hardly any; beige or grey | reports; sun out about eight to nine, on some days only after noon; 50 to 100 m visibility on 8 December 2025 |
| Day | plain blue | haze, thin clouds, other clouds every day | reports of haze; the clouds are a guess |
| Night | stars | moon with a ring, white LED lamps, some lamps dead, DC Road at Naurangabad mostly dark | reports of October 2026 with numbers of dead lamps by road; which single lamp is dead is a guess |
| Vehicles in fog | dark | lights on | report and photographs |
| Fires | none | men warm their hands at small fires; fixed ones at Sadar Chauraha, Sankata Devi Chauraha and in front of the bus station | the three places from a report of January 2025; all others are guesses |
| Passing vehicles | silent | engines of the nearest four, from the left or right, by kind of vehicle | general knowledge |
| Horns | one beep for the player | two-wheeler, e-rickshaw, car, and pressure horn of lorries and buses; drivers use them when held up and for no reason | report of 20 vehicles fined for pressure horns, December 2026 |
| Street | a quiet hiss | voices without words where people stand together, sparrows and crows, crickets at night, temple bells at the hours of the aarti, frying, hammering, shop radios, crackling fires, steps on tar and earth | general knowledge |

Second check, with two older reports and a photograph not used before: the fog was too thin (now about 95 m), the council's own fires were missing, and the overbridge has a black and white barrier with a pipe rail, which it now has too.

Still weak: every sound is made by the computer, nobody has compared it with a recording of the town, and nobody has listened to it on a loudspeaker yet; people have no words; no rain, no summer dust; the moon is always full;
the lettering on buses and e-rickshaws is coarse. The call to prayer and hymns are left out on purpose.

## 10. Beginning, controls and help (js/shuru.js, play() and intro() in js/main.js, index.html)

Played the first minutes as a newcomer would. The game opened facing the back wall of the tea stall; all keys stood in one paragraph that was gone after Play; no help, no settings.

| Feature | Before | Now |
|---|---|---|
| First picture | back of the tea stall | you walk out of the railway station; any key ends the opening |
| Learning | one line for three seconds | eleven short lessons, each when it is needed, each waits until it is done; can be skipped or shown again |
| Way to the first job | a yellow light somewhere | an arrow and the distance |
| Keys | fixed | every key can be changed; two actions swap when they clash |
| Settings | sound on or off | look speed, two volumes, game speed, width of view, one press to run, up and down reversed, larger text, calm camera |
| Escape | first press freed the pointer, second opened the menu | one press does both |
| Coming back | always at the tea stall | where you stopped, at the same time of day; saved every 15 seconds |
| Pause menu | missions only | also says what you were doing |

After the basic list of the Game Accessibility Guidelines; second check against their intermediate list, from which one-press running, width of view and the reminder of the task were added.

Still weak: nobody new to it has tried it, which is the only real test; no Hindi text; no high contrast choice; no captions for sounds; no control pad; the lessons on a phone were not tried on a real phone.

# Second round

## 11. The road from Sankata Devi Chauraha to Sadar Chauraha (js/sarafa.js, turnFronts in js/chaurai.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Surface | pale, no lines, 6.4 m | dark tar, double centre line, edge lines, zebra crossings, 7 m | photograph of June 2026; the width judged from it; only one zebra is in the photograph, the places of all four are guesses |
| Fronts | many blank side walls towards the street | turned so that the shop shows, in all market streets | every photograph of these streets |
| Edge of the road | a few motorcycles | rows side by side, sheets on bamboo, carts under umbrellas | photographs of June and October 2026, report of November 2026 |
| Signal | none | black lamps on a yellow arm at Sankata Devi, switched off, the only one in town | photograph and report of August 2025; one post is in the picture, the second is a guess |
| Traffic | large buses | hardly any | the width; a guess |

Still weak: the shops stand on the ground and not on a plinth over the open drain, as they do near Sankata Devi (photograph of July 2026); the houses are lower and further apart than in the photographs;
iron lattice poles are missing; a few blank side walls remain, and the corner beside the signal is bare ground; which house looks how is a guess except where AREAS.md says otherwise.

## 12. Main Road from Sadar Chauraha to Arya Kanya Chauraha

| Feature | Before | Now | From |
|---|---|---|---|
| Surface | pale | dark tar with worn grey patches, no lines | photograph of November 2026 |
| Edge of the road | motorcycles here and there on the footpath | rows side by side along the tar | report of November 2026 and photograph of the crowd |
| Side walls | bare | flex boards | photographs of November and December 2026 at Arya Kanya; texts and places are invented |

Checked and already right: the clock-tower island, the half-covered drain with bamboo and barrier, the road to Baksa Market without its tiles and with sand (state of 23 December 2026), lamps every 20 m.
Still weak: the real street is far more crowded, and its shops have more tall upright boards and shutters. The heaps of earth at the lamp pits are not drawn, because the lamps stand by now in the game.

Found while testing this street, and corrected on 27 December 2026: resting cows get up and leave the lane when somebody honks; no parked motorcycle stands on the inner corner of a crossing or on the tar; the rivals in the race
wait more when ahead and catch up less when behind (the test player lost 14 races in a row before, afterwards it won one of two tries, twice).

## 13. Hospital Road

| Feature | Before | Now | From |
|---|---|---|---|
| Trees | none along the road | old shade trees on both sides within 130 m of the hospital gate | photograph of November 2026; it shows one stretch, the exact places are a guess |
| Surface | pale grey | dusty brown tar | the same photograph |
| Edge of the road | motorcycles here and there | handle to handle | the same photograph and report |
| Goods outside the shops | a few | 42 heaps of cartons, red chairs, blue drums and buckets on this road, Main Road and the road to Sankata Devi | photographs of November 2026; the caption does not name the street of these two pictures, so the places are a guess |

Still weak: the stalls under sheets that stand close together beneath the trees are only at the gate; the real road has far more people waiting outside the pharmacies.

## 14. Kachehri Road

No photograph that names this road was found, so its look is judged from reports: holes in the surface (October 2026), water on it in heavy rain (August 2026), and goods, parked vehicles and advertising boards on
the paving (June and August 2026). Added: rows of motorcycles, goods outside the shops, boards on iron legs, flex boards on side walls. Their places and texts are guesses. The shop names come from the open map and from lists of
addresses. Rain with water standing on the road is not in the game.

## 15. Crowds in the market streets

The photographs of November 2026 show Main Road full of people. Counted within 30 m of the player at five in the evening, one run each: Main Road 39 before and 50 now, the road to Sankata Devi 16 and 60, Kachehri Road 27 and 65,
Hospital Road 20 and 23 (69 since the correction in section 16). Weaker computers (the game notices by itself) keep the old number.

## 16. Mela Road

| Feature | Before | Now | From |
|---|---|---|---|
| Trees | none | about 30 big shade trees on both sides, wherever a house leaves room | photograph of April 2026 |
| Poles | concrete only | 24 old iron poles at the edge of the tar, brown and flaking, without lines, with square school boards hung on one corner | photograph of April 2026; report of June 2026: about 30 old poles still to be moved, some new ones without lines |
| Parked | motorcycles | also cars and e-rickshaws in the sand | photographs of April and June 2026 |
| Goods | crates | plywood, pipes, water tanks and tyres outside the shops that sell them, grey sheets over heaps, locked tin cabins | the same photographs; pipes and tanks are a guess |

The photographs show two spots of a road of 780 m; where each thing stands is a guess. The school boards carry no name. Still missing: cycle trolleys, unplastered brick towers.

Hospital Road: families wait outside the shops, standing, talking or sitting on the kerb. Within 30 m of the player at one crossing at five in the evening: 21 before, 69 now. The old number was low mainly because of a mistake: at
three crossings the game took the side lane for the street the player is on. Who waits and where is a guess.

Race, 27 December 2026: the rivals stayed level with the player until the end and won by a few metres (the test player lost four of four on this version, and one of one on the one before). Now they fall back by half a stage towards the end: won twice in two tries, by about one stage of 190 m.

## 17. The road past the railway station

| Feature | Before | Now | From |
|---|---|---|---|
| Houses | almost none for 130 m, bare sand | closed rows of shops | the open map holds few outlines here; that a town road to a station is built up is a guess. The gap came from a mistake: a road was filled or left empty by the number of houses at its middle. Now every 25 m counts, so other long roads gained houses too |
| Width | 7 m | 10 m with edge lines | reports of April and June 2026 on the widening from LRP to Manjhra, which name the railway station |
| Autos, e-rickshaws | a few driving | 16 stand along the road, slightly slanted | reports of August 2026: they stand on the road up to the station, there is no stand, at Dharamshala crossing they are slanted |
| People | few | as many as on Main Road | guess |

No photograph of this road was found. Shops and stalls are invented except the names from the open map.

Mela Road, second pass: sand from the tar to the houses, and along the houses a drain: under concrete slabs at shops and gates, open with weeds and litter elsewhere (photograph of June 2026 shows weeds, sand and a ditch at
one spot; the slabs and the course are a guess). The drain is shallow: one cannot fall in.

Found while testing, 27 December 2026: passers-by who stand about could be put on a spot where somebody already stood, up to five inside one another. Corrected; the crowd counts of sections 15 and 16 included such doubles. New counts within 30 m, one run each at five in the evening: Main Road 47, road to Sankata Devi 44, Kachehri Road 42, Hospital Road 44, Mela Road 19, the road at the station 50.

## 18. Bus Station Road and Guru Gobind Singh Chowk

| Feature | Before | Now | From |
|---|---|---|---|
| Gandhi Vidyalaya to the chowk | 6.4 m, open sand on both sides, no divider | 11.4 m, low yellow and black divider with a hedge and black twin lamps | photograph of July 2026; the width is taken from the next stretch, not measured |
| East side | sand | brick wall, big trees behind, flex banners on poles, white cars and taxis along the wall | photographs of July and August 2026 |
| West side | a few houses | a row of shops, e-rickshaws and autos in groups | the rickshaw jam is in the photograph, the shops are a guess |
| Roadways buses | only in the yard of the depot | three stand in front of the depot, one before the chowk, three behind it | reports of September 2026: they wait at the roadside while the depot is rebuilt, three or four at a time at the chowk; photograph of September 2026 |
| Chowk | island with flags | also a red and blue folding barrier and green direction signs at the nose of the divider | photograph of September 2026 |
| Along the road | few people, bare gap opposite the Nagar Palika | motorcycles in rows, goods and boards on the footpath, people as on Main Road; a wall with trees in the gap | reports on shops spreading over the footpath; the wall is a guess |

The banners are invented and name nobody. Within 30 m of the player at five in the evening, one run each: chowk 33 people before, 55 now; depot 28 and 58; Gandhi Vidyalaya 18 and 41. A frame of the simulation takes 2.4 to 2.8 ms there (1.5 to 1.9 before).

Found while testing: "Back to the road" set a stuck vehicle on the middle of a divided road, right at the divider, where it stuck again. It now sets it in the left carriageway.
Still missing: a traffic constable at the chowk, the tarpaulin roofs of the e-rickshaws in black and white, the grey hoardings above the bus stop, potholes and wet patches. The buses stand all day and never leave.

## 19. Garhi Road

| Feature | Before | Now | From |
|---|---|---|---|
| Kendriya Vidyalaya, SSB camp | on Nighasan Road, about a kilometre too far east | on Garhi Road, about 1,100 m from Mela Maidan Chauraha | address and position on the school's own website: inside the camp of the 3rd battalion of the SSB, Garhi Road; the reports name both on this road. Which of the two gates comes first is a guess |
| Taleshwarnath temple, two groups of stalls | on Nighasan Road | on Garhi Road | the temple listing and the photo caption name Garhi Road; the plots are guesses |
| Surface | tar throughout | 800 m of new tar, then concrete 5.5 m wide with brick strips of 1.5 m | reports of November 2026, December 2025 and February 2026 |
| Street lights | none of their own | one every 23 m on the concrete part, as far as the map goes | report of February 2026: 37 lamps on 850 m |
| Plots | bare sand between the houses | grey or bare brick walls with creepers, weeds, white steel gates with a brace | photograph of December 2025; which gap has a wall is a guess |

The school's buildings and both gates are not after photographs. The map ends about 200 m after the camp, so Midaniya crossing is not in the game. Private buses, which the reports mention on this road, are missing.

## 20. Nighasan Road

| Feature | Before | Now | From |
|---|---|---|---|
| Width | 10 m, but 7 m on the first 107 and the last 100 m | 10 m with edge lines all the way to the edge of the map | reports of June 2026: widened from 7 to 10 m from LRP to Indira Manoranjan Park. The gaps came from a mistake with straight pieces of road, which also left two pieces of Sitapur Road (295 m together) too narrow |
| Edge | bare | sand to the houses, a drain under slabs or open with weeds | as on Mela Road; the course is a guess |
| Poles | concrete | also 31 red-brown iron poles without lines | photographs of June 2025 and July 2026; the number and places are a guess |
| Trees | none | 25 at the edge where a house leaves room | the photograph of June 2025 shows one small tree; the others are a guess |
| Shops | all alike | gates and iron bars outside Kotakpura Engineering Works, slabs outside Shree Shyam Marbles, sacks outside Lakhimpur Feed Depot, plywood, pipes and tyres at the shops that sell them | the names are from the open map, what stands outside is a guess from the trade |
| Culverts | none | low walls of two new culverts, with rubble beside them | report of June 2025: two were built at the same time; where they lie is a guess |
| People, traffic | thin, as in the country | as in the town; most near Mela Maidan Chauraha | photograph of June 2025: a dense stream of motorcycles |
| Man on traffic duty | none | one in khaki at Mela Maidan Chauraha and one at Guru Gobind Singh Chowk, 8.30 in the morning to 8.30 in the evening | the photograph shows a home guard; the hours and places are a guess. In the photograph the cap is red, in the game it is a police cap. He waves, but the drivers do not obey him |

Speed, one run each: a frame of the simulation takes 1.3 to 2.0 ms here (0.8 to 1.7 before), with up to 70 vehicles within reach (58 before).
Known: behind the goods at the third tea delivery there is a narrow pocket; a scooter that turns there has to reverse out. After six seconds the game offers to set it back on the road.

## 21. Kheri Road to Rajapur Chauraha

| Feature | Before | Now | From |
|---|---|---|---|
| Canal to Rajapur | 14 m with a grey divider, old grey tar without lines | dark tar, edge lines and lane dashes on both carriageways | reports of March and May 2026: 930 m, 7 m widened to 14 m, finished; photograph of March 2026: new tar. The lane lines are a guess |
| Divider | bare concrete | yellow and black band on top | the report says the divider was being painted; the colours are those of the other dividers of the town, a guess |
| In front of the shops | bare sand | pale concrete slabs, a strip of earth with loose bricks along the tar | photograph of March 2026 |
| Poles | concrete | also brown iron poles with three arms | photographs of July 2025 and March 2026; places are a guess |
| Building work | none | some stacks of new bricks with a bamboo ladder | photograph of July 2025; that some still stand there is a guess |
| Saujanya Chowk to the canal | 300 m of open sand, few people | rows of shops, drain, trees, motorcycles in rows, cars | the open map has big shops at this stretch (Reliance Digital, Blackberrys, Lakme) and few outlines; that the gaps are closed is a guess |
| Traffic | thin, as in the country | as in the town | guess |

Speed, one run each: a frame of the simulation takes 1.1 to 1.9 ms (0.8 to 1.2 before). For the first 100 m after the canal the divider is missing, because side roads follow one another closely there.
Still missing: houses with their fronts broken off, the ATM cabins of the banks by name, the wider culvert.

Tea delivery: the test player failed 2 of 11 deliveries. Both times it had fallen off and stood behind the corner of a wall, pressing the key for a vehicle on the other side. The player can walk away there in most directions; the test player has been corrected, not the game.

## 22. Rajapur Chauraha

| Feature | Before | Now | From |
|---|---|---|---|
| Under the flyover, in front of the banks | sand with small trees behind a barrier | open dark tar for about 70 m, one can walk and drive across between the piers | photograph of June 2026: tar in the shade of the deck, people standing on it, a food cart at its edge. The length is a guess |
| Carts | none | food, juice and fruit carts, a tin cabin, with sellers from nine to ten in the evening | the photograph shows one cart; the others are a guess |
| Tin shed | none | blue corrugated sheet between two piers | the photograph shows blue corrugated sheet under the deck at the right; what it belongs to is a guess |
| Waiting | roadways buses in front of the banks | also e-rickshaws and autos under the deck | buses: report of June 2026 and photograph; rickshaws under the deck: a guess |

The bank buildings, coloured houses and buses were already built after this photograph (js/sarkar.js). Traffic was watched for two minutes: nothing got stuck. Still missing: the white private buses with curtains, repair work at the roadside, the lamps of the flyover being out of order (report of December 2026).

## 23. Seth Ghat Road (Mela Maidan Chauraha to Imli Chauraha)

| Feature | Before | Now | From |
|---|---|---|---|
| Surface | black new tar, 7 m | unchanged | report of October 2026: about 830 m tarred at night. The papers call the far crossing also Anand Cinema Chauraha |
| Culvert | none | near Mela Maidan: brick parapets with a stepped end, concrete deck with cracked joints, a deep open drain on both sides one can fall into and climb out of, the bank eaten away with litter, pavers, white tank | report of March 2026 (open deep drain beside a culvert from Mela Road towards Seth Ghat, again in August) and one of its photographs. All its photographs carry one caption, so that this one shows this culvert is likely, not certain. Where on the road it lies is a guess |
| Edges | nearly empty | trees, parked cars and rickshaws, round and square shop boards on thin poles | the same photograph for the kinds, the places are a guess |
| Houses | many side walls to the street | more shop fronts to the street | the photograph shows shops on both sides; which house has one is a guess |

Traffic was watched for a minute at the culvert: nothing fell in or got stuck. Still missing: the cinema that gives the crossing its other name (no picture found), covers over other drains, falling accidents of others.

## 24. Sitapur Road and LRP Chauraha

| Feature | Before | Now | From |
|---|---|---|---|
| Width, lines | 10 m, edge lines, dashes | unchanged | photograph of October 2026 agrees |
| Poles | grey concrete ones | also rust-red iron ones, banded red and white at the foot, with diamond boards | photographs of July and October 2026 |
| Edge | bare sand | sand, drain, trees, parked cars, barrows of vegetables with sellers, cartons and panes of glass before shops, two school boards on posts | photograph of October 2026 shows each once; the places are a guess |
| Cabin | none | six-sided, red foot, pointed blue and white roof | the same photograph; its use is not known, its place is a guess |
| LRP Chauraha | service roads empty | trucks and buses standing beside service roads and highway, some under repair with tyres and tools around | report of June 2026; the number and places are a guess |
| Lamps of the LRP flyover | lit | dark | report of September 2026: cable failed, new one ordered. Whether it has been repaired since is not known |

The test player won two of four races here (one of one on the version before); a loss came from missing a turn east of LRP. Still missing: the designer lamps planned from the Punjabi Colony gate to the edge of the town
(report of October 2026, no picture that they stand yet), goats, loaders on three wheels, pink houses with rounded balconies.

## 25. Naurangabad Road

| Feature | Before | Now | From |
|---|---|---|---|
| Surface | 7 m, worn tar, potholes, brick strips on the first 700 m | unchanged | report of 24 November 2026: about 700 m very broken, money for widening, footpaths and lamps approved, work not begun |
| Edges | motorcycles, tyre shop | also blue electric load carriers with a painted box, bicycles, parked cars, bare stall frames with a cloth and blue drum, yellow switch boxes, trees | photographs of October and November 2026 show each at least once; the numbers and places are a guess |
| Poles | upright | also dark iron ones that lean, with old bills | the same photographs |
| Walls | none | four yard walls with a gate of round iron ornaments, kept away from shop fronts | the photograph shows one wall with two such gates |
| Houses | some bare side walls to the street | more shop fronts to the street | the photographs show shops on both sides; which house has one is a guess |

Fare, tea and race jobs passed. The two photographs cover about a hundred metres; the rest of the road is a guess. Still missing: the yellow air hose and tyre stacks right at the edge, the cream house with rounded red and white
balcony over a cycle showroom, children's cycles for sale, the polytechnic and the offices beyond the first 700 m.

## 26. Lanes of the mohallas (js/gali.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Before the houses | a few motorcycles, flower pots | motorcycles, scooters and bicycles against the walls, leaning bamboo poles, bricks and sand of building work, cots, empty handcarts, washing on a line, stacks of dung cakes, all of which stop the player | photograph of Hidayat Nagar (21 December 2026) for poles, bricks and lane; the other things are common in the towns of UP and not from a photograph of Lakhimpur |
| Empty plots | bare sand | grass, young trees, a wide thin carpet of rubbish | photographs of 6 May, 9 July and 21 December 2026 |
| Dirty water | in one lane | runs over from the drains, more often in the mohallas named for it: Hidayat Nagar, Gotaiyabagh, Rajgarh, Idgah, Barkherwa, Naurangabad, Nai Basti | reports of 6 May, 9 July and 21 December 2026 |
| Rubbish | three plots | more often in the mohallas named for it: Hidayat Nagar, Gotaiyabagh, Bahadur Nagar, Mishrana, Maharaj Nagar, Hathipur, Nirmal Nagar, Shastri Nagar, Kapoorthala, Nai Basti | the same reports |
| Poles and wires | in a quarter of the lanes | in half of them, with wires across to the houses | photograph of July 2026 shows a tangle of wires over one lane; the share is a guess |

In which lane each thing stands is a guess. Choosing the places takes about a second at the start. Fare, tea and race jobs passed. Still missing: the lanes that are being dug up now (Shamsher Nagar, 217 m, and three lanes of Gotaiyabagh
with new concrete planned; reports of November 2026, no pictures), cows and buffaloes on every rubbish plot, painted walls with advertisements.

## 27. Gola Road and the railway gates (js/gola.js, js/phatak.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Name | the road from Sankata Devi Chauraha to Lalpur had none; only the bypass from LRP Chauraha to Chhauch was called Gola Road | "Gola Road, Lalpur" | reports of 27 February, 13 and 19 March 2026: Sankata Devi to Lalpur, with the railway crossing at Krishna Talkies on Gola Road |
| Railway crossings | open; trains drove into waiting cars | at all eight crossings two booms come down about 17 seconds before the train, drivers wait, people on foot slip under until the train is close, a bell rings. A fast vehicle breaks the boom, a slow one is stopped | photograph of May 2025 (black and yellow boom with a red disc), report of November 2026 (people go under the closed gate). Cabin, times and gates at the small lanes are a guess |
| Signs | none | green board: Gola 34, Mohammadi 56, Shahjahanpur 88, Pilibhit 134; a dead signal on a yellow post | photograph of March 2026 on Gola Road. Which crossing it shows is not said; that it is the one at Sankata Devi is a guess |
| Edges | bare | sheds of old tin with tyres, tea counters, barrows, trees, red poles, parked cars | the same photograph shows such sheds; the places are a guess |
| Width | 7 m | 8 m, edge lines | judged from the photograph |

Fare and race jobs passed, the tea job one of two (the first time the test driver was too slow). Not begun, so not shown: four lanes, 3.65 km and 24 m wide, and the overbridge at the crossing (reports of March and September 2026).
Still missing: the Krishna Talkies cinema (no photograph found), the petrol pump from the photograph, the barrier at Lalpur.

## 28. Gurudwara Road and Baksa Market (js/guru.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Course | names and shops followed a detour through side lanes | the line follows the road itself, 530 m to the end of the works | open map; report of 28 November 2026 gives 570 m |
| Before the yellow house at Arya Kanya | bare footpath | garden strips with a low yellow wall, shrubs, a tree, brick stack, and the red board "Dayanand Marg, Arya Samaj" on rusty posts | photograph of 23 December 2026. That the yellow house is the college is a guess |
| Before the shops | flat | 42 raised cement steps with gratings | the same photograph; how many is a guess |
| Edge of the road | one heap of paving blocks | 14 more heaps, 35 upright bamboos, motorcycles under covers, shut barrows | photographs of November, December and July; places are a guess |
| Trench | thick black pipes and concrete rings | a thin gas pipe and its coil | reports say gas pipe; colour and size are a guess |
| Baksa Market | ordinary houses | low council shops with a white parapet, yellow walls, shutter, blue sheet, shut barrow, covered motorcycle; tin trunks for sale | photograph of July 2026. The trunks are a guess from the name (baksa means trunk) and from the board of a steel works in the photograph; the exact place too |

Fare, tea and race jobs passed. When the town pours the concrete, the surface has to change (SURF in js/basti.js).

## 29. The road at GGIC (js/ggic.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Course | new black tar, 230 m from Kachehri Road to the Dukhharan Nath crossing | the same, confirmed by the reports | reports of July, October and November 2026 |
| South side | empty ground, walled houses | hedge as high as a wall with cars on gravel before it, black timber workshops with racks of laths, bricks | photographs of July, October and November 2026 |
| North side | empty ground, walled houses | low mossy wall full of plants, leaning iron post, green pole, bundle of yellow laths, fence of old boards, car repairer, pink wall, creeper on a concrete ring | the same photographs |
| College | missing | gate with the name, yard with tree and flagstaff, bicycles, two storeys with a verandah | a guess: no photograph of the college was found; only that the road passes before it |

The tea job gave too little time (one of two tries failed in three streets running): 14 seconds more for each door.
Missing: Dukhharan Nath Mandir at the end of the road (no photograph found), white lines (announced in November 2026).

## 30. Buses that stop, load and leave (js/bus.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Roadside buses | stood for ever, painted scenery | a bus comes down the road, pulls in, people get off, others walk to the door and get on, it sounds its horn and leaves; the next one follows | reports of 7 and 20 September 2026: since the depot yard is shut for building, buses load on the road, three or four at a time |
| Where | Guru Gobind Singh Chowk and Bus Station Road | the same, and Saujanya Chowk and Rajapur Chauraha | the same reports name these places; the exact spot at each is a guess |
| How long | - | one to two minutes | the reports say about 15 minutes; shortened for the game |
| Conductor | none | stands at the door in khaki, calls out two towns | a guess; which towns are called at which stop too, except Lucknow and Delhi near the depot |
| The player | sat down in a standing bus | "Get in the bus" at the door of any waiting bus | |
| Room | parked motorcycles blocked the places | nothing parks in a stop, people before the bus step aside, stops keep 21 m apart | |

Fare, tea and race jobs passed, no vehicles stuck, no crashes, frame time as before. Still weak: the queue is small (up to about seven people), nobody carries luggage onto the roof, passengers are not seen inside, and after 95 seconds a bus held up in traffic gives up its stop and drives on.

## 31. Behjam Road and the canal (js/behjam.js, js/nahar.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Width of Behjam Road | 7 m | the same | report of 25 December 2026: the road from Magalganj to Lakhimpur is about 7 m, to become 10 m. That this is Behjam Road is an inference; the report does not name it |
| Canal banks, all 5.7 km | straight lining from edge to edge | green up to the road, crumbled lip, grass hanging down in tongues, pale lining only in stretches, slips of earth | photograph of the canal road near Don Bosco, March 2026. Which stretch looks how is a guess |
| Water | almost black | grey-green, lighter towards the distance | the same photograph. It does not mirror houses and trees |
| Trees on the bank | few | about twice as many | the same photograph shows them closer together; each place is a guess |
| Barrows on the canal bank at Behjam Road | none | eight: vegetables, guavas and oranges, golgappe, tea and pakoras, warm clothes, clay pots, peanuts, one shut; a board of the town | report of August 2026 names the place as a vending zone. What is sold, how many and on which bank are guesses |
| People | stepped into the canal when they dodged a vehicle | stay on the bank | test of one minute: 8 before, 1 after |

Fare and tea jobs passed, the race one of two: once a rival was faster. No crash, no stuck traffic, frame time as before.
Not shown because not known to be done: 200 lights along the canal road (approved in March 2026). Missing: photographs of Behjam Road itself, its overbridge (a report of February 2026 names one) as a separate thing from the flyover at Chhauchh.

## 32. LRP Road between LRP Chauraha and Rajapur (js/lrproad.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Funn Mall | a name on an ordinary house | gate, car park, lobby with ticket counter and food counter, cinema hall with a running screen and seats; a film can be watched | name, place and footprint (34 x 21 m) from the open map; front, colours and inside are guesses |
| Hotel Landmark Royale | a name on a house | five floors beside the mall, a room until morning | name and place from the map, "beside the mall" from hotel listings; the look and the price are guesses |
| US Bajaj, Goyal Autocars / Renault | names on houses | two showrooms with vehicles inside and out, prices can be asked | names and places from the map; the look is a guess |
| Ajmani's | a name on a house | open restaurant with counter, tables, cots outside | name and place from the map; the look is a guess |
| Kisan Sewa Kendra | a name on a house | filling station with canopy, petrol, air and glass wiping | the name is real, the plot and the look are guesses |
| Lane beside the mall | passed through the car park as a row of houses | runs through the gate, with hotel on the left and mall on the right | the lane is on the map; the gate over it is a guess |

Fare, tea and race passed, no crash, no stuck traffic, every room reached on foot. Frame time 1.4/1.2/1.1 ms against 1.1/1.1/0.9 before, because about 30 more vehicles stand there.
Still weak: no photograph of this road could be opened. The other dealers on the road (Mahindra, Hyundai, TVS), Mahipal Dhaba and Hotel Elite Inn are still only names on houses.

## 33. Jail Road, from the crossing at Lohia Bhawan to the Medical College (js/jailroad.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Trees | a few before the jail | 53 old shade trees on both sides, forked trunks, crowns that meet over the road, spotted shade | two photographs of 28 April 2025 |
| Walls | open sand | 48 pieces of four metres: a white wall with green corrugated sheets, or a bare plastered wall with stems and creepers behind it; six gates | the same photographs; which wall stands where is a guess |
| Edge of the road | bare sand | footpath with a worn black and yellow kerb, pale line on the tar, dry leaves, new round sewer covers, the yellow police barrier pushed aside | the same photographs; the sewer works of April 2025 are over |
| Health office (CMO) | missing | white, two floors, broad red bands, barred windows; before it the health officers in white coats sitting under umbrellas; hall with counter inside | photograph of 7 September 2026. That it is on this road: report of April 2025. The plot and the hall are guesses |
| Malaria office | missing | one low building, blood check, fogging gun | the report names it on this road; the look is a guess |
| To do there | - | medical certificate, sit with the health workers, blood check, fog the drain | |

Fare, tea and race passed, no crash, no stuck traffic, every room reached on foot. Frame time 1.8/2.2/2.1 ms against 1.4/1.7/2.1 before.
Still missing: immunisation office, TB hospital and electricity department, which the report also names on this road, and Lohia Bhawan itself. The Government Inter College (yellow walls, red bands, brick arches; photographs of 9 June 2026) still has only its ground and gate.

## 34. Government Inter College (js/gicol.js)

| Feature | Before | Now | From |
|---|---|---|---|
| Building | missing, only the ground and its gate | long yellow front with an arcade, red bands on the piers and under the parapet, brick red stones round the middle arch, blue name board with a curved top | photographs of 9 June and 3 July 2026 |
| Yard | open sand | paved way, trees with stems painted white and brick red, green iron posts with loose wire, handkerchiefs left on it before an exam | the same photographs |
| Outer wall | closed | an opening with two posts and an iron gate; cream board on posts behind the wall | the board and the yellow wall with its red top: 3 July 2026; the gate is a guess |
| Class room | none | pale yellow walls with patches of damp, red window bars, brown tables on steel frames, black board, pupils and teachers | photograph of 19 March 2026 (marking of the board papers) |
| To do there | - | write the exam, ring the bell, read the notices, carry answer papers | |

Fare and tea passed, race one of two, no crash, only waiting buses stand still. Frame time 3.0/2.3 ms at the gate and in the yard against 2.4/2.2 before.
Guesses: where on the land north of the ground it stands (the open map does not draw it), its length, the number of arches, passage and rooms.

## 35. E-rickshaws (28 December 2026)
Looked at: news photographs taken in Lakhimpur in August 2026 (Gandhi Vidyalaya, Hospital Road) and reports of 2026: 14,780 registered, about 7,000 in the town, no stands of their own, they wait at the roadside near Sankata Devi, the station and the Dharamshala crossing.
What was wrong: a flat box with a fringe of flags, red benches, one passenger at most, the driver with his hands on his knees, and too many yellow and green autos, which none of the photographs show.
Now: exposed fork between two pressed leg shields, name band, raked screen with red and white tape, rack, black benches face to face, bars and the spare wheel at the back, green number plate. Two versions (painted roof with steel pipes, black roof with painted pipes), mostly red. Up to four passengers. A driver at a stand waits until the benches fill. Whoever takes one by force sees the passengers jump out. Hands on the handlebar in rickshaws and autos. Autos are now rare.
Guesses: how many ride at which hour, the share of colours, how rare autos are.
Weak: every vehicle of a version has the same name on it, the screen has no glass, the plates carry no numbers.
Checks: fare, chai and race pass, traffic moves as before (82, 89, 86, 69 % against 89, 79, 78, 65 %), frame time unchanged (2.6, 1.7, 1.7 ms against 2.6, 1.8, 1.8).

## 36. In front of the railway station (js/steshan.js, 28 December 2026)
Looked at: a news photograph of October 2026 taken in front of the station.
Before: beside the ramp of the overbridge a wide empty yard.
From the photograph: grey zigzag pavers up to the tar, its edge broken away in a long hole with stones and wrappers, rusty iron posts, tall thin lamps, blue waste containers on small wheels along a low cream wall, hoardings on iron frames, a lost sandal.
Guesses: on which side of the ramp the lane runs, its length, the opening in the wall, the stalls, the people, what the hoardings say.
To do there: help the sweepers, eat fruit, sit with the people waiting.
Also corrected: seven passengers who should be away in the train stood inside one another in the middle of the station hall. Now they get out when it halts.
Checks: all places reachable, fare and chai pass, no crash, no jam, frame 2.6 and 2.5 ms as before.

## 37. Open drains and waste plots (js/khulenale.js, js/galiyan.js, 28 December 2026)
Looked at: four news photographs of 21 and 27 December 2026 (DC Road, Kachehri Road, Hospital Road, Hidayat Nagar); reports count 30 to 40 open drains on these roads and in Nai Basti.
Before: the drain on DC Road was clean and trim, Kachehri Road had only sand, rubbish was a few scraps.
From the photographs: the drain along a wall full of posters with slabs of all heights and a hole that shows the bent bars; the steel footbridge with yellow rail and the board of a photo studio; the painted sunset on the wall of DC Road, pavers that slid into the water, rusty posts, a very old trunk; in Hidayat Nagar the plot covered with coloured waste, the sheet-metal cart, cows.
Guesses: the exact places along the roads (the paper names only road or mohalla); that the wall on Kachehri Road is that of the courts; the footbridge, which was probably photographed on Hospital Road, stands at the end of Kachehri Road because Hospital Road has no free stretch in the game; the house of the studio.
Left out: names and faces on the posters.
To do there: clear leaves, look into the hole, read the posters, have passport photos taken, sort plastic, ask the neighbours.
Weak: water does not mirror, moss is drawn in patches, all posters are the same sheet, open drains of Hospital Road itself are missing.
Checks: all places reachable, fare and chai pass, no crash, no jam, frame 2.7, 1.7 and 1.8 ms (before 3.0, 1.3 and 1.7).

## 38. What stands and hangs before the shops (js/saaman.js, 28 December 2026)
Looked at: three news photographs of Main Road and Hospital Road of 15 November 2026. Their special houses already stood (js/sadak.js), so this is about the ordinary shops on all market streets.
Before: awnings and motorcycles, but bare thresholds, no boards that stick out, nothing on the upper floors.
From the photographs: boards across the footpath, second boards above, suits and dupattas under the awning, stacked cartons, plastic stools, blue drums, tall printed standees, slack bundles of black cable with meter boxes; the edge of the road is greyer.
Guesses: which shop has what (by its trade), all texts. No real shop name is used on the new boards.
About 2,700 things on the ground, all solid; they keep clear of motorcycles, stalls and doors.
Weak: every standee is one of two drawings, boards of one trade carry the same word, the dust strip between tar and pavement is still wider than on the photographs.
Checks: no crash, no jam, fare and chai pass, race lost once and won once by the test driver; frame 2.7, 2.4 and 1.6 ms (before 2.6, 2.3 and 1.6).

## 39. Rain, wet roads and streets under water (js/barsaat.js, js/geela.js, 28 December 2026)
Looked at: two news photographs of Sankata Devi Chauraha under water (July 2026) and reports of June to August 2026 that name the places which flood every time.
Before: every day was dry and the tar was always dull.
From the photographs and reports: brown water from shutter to shutter that mirrors the houses, people wading, and thirteen places (station gate, women's hospital, Gandhi Park, Main Road, the corner at the college wall, Hospital Road, bus station, Rajapur, Hidayat Nagar, Nai Basti and others).
New in the game: a shower on the second afternoon and on fewer than half of the later days, wet tar that shines and mirrors shop lights, puddles, falling drops and rings, umbrellas, people without one walk faster, less grip, drag and splashes in deep water, sound of rain. "No rain" on the start page turns it off.
Guesses: hours and strength of the rain, outline and depth of every pool. These floods belong to the monsoon, while the rest of the game shows winter.
Weak: nobody shelters under the awnings, shops do not close, water has one depth, no thunder; the sound has not been heard by a person; slow computers get wet roads without the mirror.
Checks: no crash, no jam (86, 87, 77 and 77 % moving), fare, chai and race pass, fare in the rain passes, frame in dry weather 3.0, 2.4 and 1.6 ms (before 2.9, 2.2 and 1.6). In rain a second, smaller picture is drawn every other frame; its cost on a real graphics card is not measured.

## 40. New colonies at the edge of the city (js/kachcha.js, 28 December 2026)
Looked at: two news photographs of Baburam Sarraf Nagar in Saidhari (July and December 2026), three of Shastri Nagar (August 2026), and reports of August and December 2026: eight to ten thousand new houses, most lanes unpaved, no drains, electric lines on bamboo in ten to fifteen mohallas.
Before: every lane at the edge was neatly paved, with drains and concrete poles.
From the photographs: brown earth with ruts, puddles, stones and grass at the walls; crooked bamboo poles with bundles of black cable; rust-brown iron poles with raised arms; bushes on empty plots; brick and grey cement houses never plastered; small coloured tiles and a ribbed arch round some gates. Two corners of Shastri Nagar: the waste plot under some twenty cables, and the low white house with one brick side.
Guesses: which lanes are unpaved (whole neighbourhoods more than 950 m from the middle, about 100 km of lanes, chosen by a pattern), and where in Shastri Nagar the two corners lie. Saidhari itself could not be placed on the map.
Weak: ruts are only painted, not sunk; the few iron poles all look the same; cable ends sometimes stop short of a wall.
Checks: both corners can be reached, no house in them, no crash, no jam (89, 74, 81 and 73 % moving), fare, chai and race pass, frame 2.4 ms on Main Road, 0.8 and 1.2 ms in the colonies (before 2.7, 1.0 and 1.0).

## 41. Arya Kanya Chauraha with its road works (js/khudai.js, 28 December 2026)
Looked at: a news photograph of 23 December 2026 and the report with it: 35 metres of drain, twelve feet deep, half of the crossing closed, the concrete road to Mela Road still to come.
Before: a clean slab with a red and white barrier, two neat hoardings, a small tree, an empty corner, round sand spots.
From the photograph: broken earth with clods and litter over the drain, bamboo rails on one tall post, a knocked over yellow trestle, a folding barrier of rusty iron, two hoardings on bamboo over a brick wall with black boards, a yellow cage, an old tree with low arms, a pole wrapped in cables, a cosmetics shop with a pink awning, a liquor shop with blue boards, sand over the whole crossing.
Guesses: where exactly the two shops stand, the sides and the back of everything. Left out: faces, gods and telephone numbers on the hoardings.
Weak: the open half of the drain and the pipeline trench cannot be seen, nobody works there, the earth is nearly flat, traffic is not narrowed to one half.
Checks: no crash, no jam (91 % moving at the crossing), fare, chai and race pass, frame 2.1 ms at the crossing (before 2.1).

## 42. Broken tar: the road in front of the station and the roads named in reports (js/gaddha.js, 28 December 2026)
Looked at: three news photographs of 4 October 2026 (captioned as the road in front of the railway station) and the report with them, which names the worst stretches.
Before: the lane with grey pavers already followed one of the photographs; on the main road beside it and elsewhere a pothole was a flat picture.
From the photographs: a piece of tar as long as a car gone at the edge, the white line with it, a broken edge a hand high, grey earth with pale flat stones; tar worn through in layers with islands of older, paler, cracked road.
New: every larger hole has a solid edge and loose stones; Kachehri, Gola, Behjam, Kapoorthala and Naurangabad Road have the worn layers. Wheels feel the new holes.
Guesses: where along the road each hole lies, and on which side of the main road the big one is.
Weak: the bed lies level with the road instead of below it, no water stands in the holes after rain, the small holes are still flat pictures; the hoardings and hedge of the photograph are not built.
Checks: no crash, no jam (93, 86, 84 and 83 % moving), frame 2.9 ms at the station and 1.9 ms on Kachehri Road (before 2.8 and 2.1). Fare passes. The test driver lost chai and race once each and passed both on the next try; a direct comparison of the chai run took the same time as before (472 and 446 s).

## 43. Drain water on the lanes and waste on empty plots (js/geela.js, js/basti.js, 28 December 2026)
Looked at: three news photographs of Hidayat Nagar of 21 December 2026 and the report with them: waste on empty plots in Bahadur Nagar, Gotaiyabagh, Hidayat Nagar, Mishrana and Swaroop Nagar; broken drains in Kamalapur, Rajgarh, Shiv Colony, Idgah, Barkherwa, Naurangabad and Gangotri Nagar.
Before: overflowing drains were pale rings painted on the bricks; most waste plots had single pieces on bare soil.
From the photographs: nearly black still water that turns bright only far away, with a dark wet stain and an uneven edge; plots closed by a carpet of bags and wrappers.
New: one water surface for all overflowing drains and puddles in lanes; in rain it mirrors the houses. Carpets on three plots of Hidayat Nagar, the lane plot there and Shiv Colony.
Guesses: in which lane water stands, where the plots lie. Swaroop Nagar, Kamalapur and Gangotri Nagar are not placed on the map.
Weak: in dry weather the water mirrors only the sky, not the walls; feet and wheels leave no trace in it.
Checks: seen by day, at night and in rain; no crash, no jam (91, 89, 77 and 76 % moving), fare, chai and race pass, frame 1.1 ms in Hidayat Nagar (before 1.1).

## 44. The first five minutes for a new player (js/aangan.js, js/main.js, js/missions.js, 28 December 2026)

Method: the beginning was played with real keys. Two guides for web games (Poki, Roblox) were read: go straight into play, do not let a newcomer fail at the start, teach by what is seen.
Reports: February 2025 (paved yard and parking at the station finished), July 2026 (station handed over soon, circulating area), August 2026 (e-rickshaws wait up to the station gate). No photograph shows the whole yard.

- Before: after the film you stood in an empty yard facing a wall, and the tea stall turned its back to you. A tree stood on the straight way to it.
- Now: a paved yard with a queue of e-rickshaws, a stand for two-wheelers, five carts, seats round the trees, a family with trunk and sacks, porters and passengers. When you get control the view points at the tea stall, and holding W leads there.
- Tea stall new: tin roof, clay stove, pan of milk, kettle, clay cups, benches with guests. The light column gets low when you are near, so that it does not cover the person who talks.
- Chachi's delivery is kinder: the scooter stands more knocks, thirty seconds more at the start.
- Fault found on the way: the queue closed the only gate for cars. It now stands beside the gate.
- Checks: fare, delivery (three of three after the change; before it two of three failed because the scooter broke) and race pass; every place in the yard can be reached; frame in the yard 2.9 ms (before 2.5).
- Guesses: everything that stands in the yard and where. No newcomer has tried it. A test player stood still for some seconds twice during the delivery, in the old version too; cause not found.

## 45. The road from Ghosiyana to Mukti Dham, roadside transformers, river water (js/ghatroad.js, js/geela.js, 28 December 2026)

Sources: a report of 22 February 2026 with two usable photographs (660 m rebuilt in concrete, 3.5 m before, 8.5 m now with interlocking bricks at both sides, inaugurated in February; no railing beside the river culvert), and a report of 7 September 2026 with three photographs (transformers right at the road; named in the city: the crossing in Hidayat Nagar, Shahpura Kothi, Ghosiyana Road; the photographs show another crossing of the district).

| Feature | Before | Now | From |
|---|---|---|---|
| Surface and width | 7 m of worn tar | 5.5 m of concrete and 1.5 m of brick on each side for the last 660 m | report, photo; how the 8.5 m divide is taken from Garhi Road |
| River crossing | road over a flat sheet of water | brick walls with cement tops, an older concrete bridge on piers beside it, parked motorcycles and cars | photo |
| Start of the road | nothing | arch with a yellow board, zebra crossing, edge lines, truck, board of a medical store, sand and bricks | photo; its wording and place are guesses |
| At the gate | nothing | stone of the opening on orange cloth without names of persons, a wood seller with scales | photo; the wood seller is a guess |
| Transformers | only at Mela Road, Arya Kanya, a school | between two iron posts with green cables at the three named places, a spare one on a trailer at Shahpura Kothi | photo; exact spots are guesses |
| River Ul and ponds | one flat green colour | ripples, sky at a flat angle, dark patches, sun on the waves, wet mud at the bank | common knowledge |

Checks: fare, delivery and race pass; crash test 0; nobody stuck for good; every new spot can be reached; frame at the bridge 1.3 ms (before 1.0).
Weak: the river lies level with the ground, so there is no real drop beside the road; the older bridge cannot be walked on; that this is the road of the report rests on the gate of Mukti Dham, whose spot beside the river was itself a guess and now fits the photograph.

## 46. The missions after the first two (js/missions.js, js/jobs.js, js/main.js, 28 December 2026)

Method: a test player played all twelve missions, one after the other, without the jump on the map.

- Before: after a mission nothing told you where to go next, and the next person was often more than 2 km away. Now a card says who it is and how far, and offers to take you there at once (your vehicle comes along) or to draw the way. It comes also after a failed mission when the person is far away. It waits until you stand still and no police are after you.
- Checked for the ten later missions: the jump ends at most 14 m from the person, you look at them, and holding W leads to them.
- The photo job asked for five places across the whole town and took more than 15 minutes twice. Now any three of the five are enough (7 minutes in the test).
- The medicine job ran out of time by some 20 seconds with an e-rickshaw. The limit is now 288 seconds instead of 205.
- The tea delivery failed on time in two of five test runs (four stops, traffic). Each stop now adds 23 seconds more.
- E does nothing while the screen is dark at a door. When you come out of a shop and your vehicle stands at its door, E gets you on the vehicle and not back into the shop. The same after a fall from a motorcycle beside a door.
- The standing still seen in earlier tests came from the test (time runs faster there than the fade), not from the game.
- Weak: no newcomer has played them; the school run and the theft take 11 to 14 minutes in the test; what people say is invented.

## 47. What hangs over Main Road and who fills it (js/bheed.js, 28 December 2026)

Looked at: twelve photographs of six reports of the crossings (19 March: jam on Main Road; 31 May: police cameras gone from the crossings; 28 June: buses at the Rajapur flyover; 2, 3 and 15 July: jams at Gandhi Vidyalaya, GGIC and Guru Gobind Singh Chowk). The chowk, Bus Station Road and Rajapur already follow such photographs. Main Road did not: it was far too tidy.

| Feature | Before | Now | From |
|---|---|---|---|
| Cables | one line on poles | dozens along both fronts and across the street, spare coils tied in, for the 300 m from Sadar to Arya Kanya Chauraha | photo of March 2026; the course of each is a guess |
| Plastic sheets | awnings only | 33 blue, black and green sheets sag over the footpath, shirts and suits on the rope at the edge | photo; which house is a guess, none covers the board of a shop known by name |
| Balloon seller | none | a man with a big bunch of foil balloons, one can buy one for a child | photo; place is a guess |
| Clothes on the footpath | stalls with cloth | also a rack with ready-made shirts | photo; place is a guess |
| People | on the footpath | also on the tar along both edges, alone, in twos, with children | photo |

Checks: crash test 0; frame 3.0 to 3.4 ms (before 2.5 to 3.6); traffic moving 74 to 81 % (before 77 to 83).
Weak: at festivals the real street is packed from wall to wall and cars cannot pass; the game keeps the middle free. The rows of tilted boards above the shops are missing. Mishrana Road: no news photograph found.

## 48. Crossings without cameras, school vans, the hour when the schools let out (js/chhutti.js, js/gaadi.js, 28 December 2026)

Read: reports of 7 April (e-rickshaws full of school children), 31 May (police cameras), 5 June (fifty new cameras planned), 12 June (the only signal is dead), 2 July (six school vehicles seized), 10 July (four crossings to be made pretty), 15 July (jams when the schools close, with times). Looked at: two photographs of the empty camera hooks, one of a yellow school van on Main Road.

| Feature | Before | Now | From |
|---|---|---|---|
| Police camera poles | none | ten crossings: grey post with two long arms and black tin boxes, empty but for one at Sadar; concrete pole with cables and a coil, bamboo, lamp with solar panels | photos; the report names eleven crossings, the corner is a guess; that one camera is left at Sadar is invented |
| School van | none | yellow Maruti Omni, white bars at the rear window, bags on the roof rack; can be driven | photo (its Hindi line is written here as SCHOOL VAN); the model is a guess |
| E-rickshaws from 7 to 8.12 and 12.24 to 13.36 | adults | six in ten carry six children | report (made for six people, far more children were seen) |
| Gates of six schools at these hours | as at any time | pupils in white shirts walk off along the road, parents wait | report; numbers and ways are guesses |

Checks: crash test 0; frame 2.5 to 3.2 ms (before 2.2 to 2.6); traffic moving 82 to 85 % at that hour (before 75 to 86).
Weak: pupils carry no bags, all schools wear the same white shirt, the fountains planned for four crossings are not there (the report does not say that they are finished).

## 49. The town at night (js/main.js, js/world.js, js/util.js, js/doing.js, 28 December 2026)

Read: nine reports of March to November 2026 about the street lights. Looked at: two night photographs (DC Road, Ramapur highway), one of the road from Sadar to Sankata Devi.

| Feature | Before | Now | From |
|---|---|---|---|
| Dusk | one purple sky, stars and full darkness at sunset | the sky darkens over about an hour, glow where the sun went down, a pink band opposite, stars last | general knowledge |
| Designer lamps | shone, but lit nothing | light on the road under every lamp and a haze around it | reports: poles every 20 m; up on Sankata Devi road in November, only pits on Main Road then, so lamps on Main Road may be ahead of the real town |
| Stalls | black at night | a bulb under every umbrella, awning and sheet | general knowledge, no night photograph of the bazaar found |
| People, walls, vehicles | same dark everywhere | the four lamps nearest to the player really light them (not in the low setting) | |
| Shops | open all night | shutters come down between about 21.15 and 22.25 and go up from about 8 to 9.20; one medicine shop in two stays open | the hours are a guess |
| Street sellers and groups | all night | away from 22.35 to 5.20, except hospital, station, buses, police | guess |

Checks: crash test 0; a frame of the program 1.3 to 2.9 ms (before 1.4 to 3.4); drawing on the test computer within 5 % by day, up to 10 % slower at 20.00 and 25 % at 23.30 on Main Road; tea mission passes.
Weak: carts and their bulbs stay on the road all night; boards stay lit after closing; the hi-mast lamps, 87 fancy lamps on Tehsil Road and towards Rajapur, and which lamps are dead, are not placed one by one; the drawing speed on a MacBook is not measured.

## 50. Fancy lamps, the tall mast, dead lamps on the flyovers (js/world.js, js/bazar.js, js/streets.js, 28 December 2026)

Read: reports of 10 October (87 fancy lamps counted by road, mast at Sankata Devi out), 25 July, 27 November and 17 December 2026 (dead lamps on the three flyovers, about 110 lamps each).

| Feature | Before | Now | From |
|---|---|---|---|
| Road of the tehsil, Hiralal Dharamshala to Sadar | 4 posts | 30 posts in two rows | the report gives 30 on "Tehsil Road"; that it is this road is a guess |
| Saujanya Chowk to the canal | none | 23 posts on one side | the report gives 30 as far as the Rajapur canal; shops leave no room for the rest |
| Guru Govind Singh Chowk to Saujanya Chowk | 15 double lamps | as before | the report gives 27 |
| Tall mast at Sankata Devi Chauraha | none | six floodlights at 14 m | report; the corner and the look are guesses, and that it burns again |
| Flyovers | LRP all dark, the others all lit | 36 % dark at Rajapur, 27 % at LRP, 23 % at Chhauch | report of 17 December; which ones is a guess |
| Many lamps together | the road turned white | each gives less where many shine on one spot | |

Checks: crash test 0; the program takes 0.8 to 3.4 ms a frame; drawing at night on the test computer about as fast as before section 49.
Weak: no photograph of the fancy lamps found, they have the shape of the lamps of Main Road.

## 51. School bags and tilted boards (js/acts.js, js/chhutti.js, js/world.js, 28 December 2026)

Looked at: photographs of Main Road of March 2026 (tilted boards on the right side) and November 2026.

| Feature | Before | Now | From |
|---|---|---|---|
| Pupils | empty backs | rucksacks in four colours, on the back at the height of the shoulders | general knowledge; colours are guesses |
| Boards of the busy streets | flat on the wall | six in ten lean forward on struts; above some hangs an old frame without lettering | photo; which shops is a guess, boards over balconies stay upright |

Checks: crash test 0; the program takes 0.7 to 2.9 ms a frame, drawing as before.
Weak: children in e-rickshaws carry no bags; the straps are partly hidden in the shirt.

## 52. Carts and stalls late at night (js/util.js, js/world.js, 28 December 2026)

| Feature | Before | Now | From |
|---|---|---|---|
| 116 carts and stalls of the bazaars and roads | goods, umbrella and bulb out all night | from about half past ten to six they stand under a plastic sheet tied down with rope, bulbs out | general knowledge; hours and colours are guesses |
| Bulbs under sheets and awnings | burn all night | out at the same time | |
| Buying from them | at any hour | only while they are open | |
| Station, hospital | open | still open all night | guess |

The change is made while the player is more than 30 m away, or after about half a minute. In code: `b.sell(draw, width, depth)` around anything a street seller puts out.
Checks: crash test 0; the program takes 1.0 to 3.6 ms a frame; about 30 more drawing calls in the evening, time as before.
Weak: boards of closed shops stay lit; tin cabins (gumti) do not shut.

## 53. Traffic policemen that drivers obey (js/sipahi.js, js/yatayat.js, js/sim.js, 28 December 2026)

Looked at: reports on the dead signal at Sankata Devi crossing (19 August 2025) where traffic runs on hand signs, and on jams at the crossings (April to December 2026).

| Feature | Before | Now | From |
|---|---|---|---|
| Policemen | two, waving at nobody | four: Mela crossing, the crossing by Guru Gobind Singh Chowk, Sankata Devi, Sadar | Sankata Devi from the report; the other places are guesses |
| Drivers | drove past them | stop about six metres before the crossing when he holds up his palm, and go when he waves; one in eight does not care | hand signs from the report; the share is a guess |
| His changes | on a clock | when somebody waits on the other side and his own side has run dry, or after eleven seconds | guess |
| Waiting drivers | turned round after nine seconds | stay in the queue and hoot | general knowledge |
| The player | nothing | a whistle and a shout when driving through against him, no police stars | guess |

Checks: three minutes at each crossing at 17:30: as many vehicles moving as before (69 to 90 %), somewhat fewer getting through at Sankata Devi and Sadar.
Weak: he does not step into the middle of the crossing; walkers do not heed him; on 8.5 to 20.5 is a guess.

## 54. Closed shops at night (js/world.js, js/saaman.js, js/pul.js, js/detail.js, js/core.js, 28 December 2026)

| Feature | Before | Now | From |
|---|---|---|---|
| Boards | all equally bright, all night | each has its own brightness; dark when the shutter of its shop is down; shops closed all day have no lamp; open medicine shops stay lit | general knowledge; the shares are guesses |
| Tube lights over the boards, sacks, cartons, dummies, clothes on bars, boards on the pavement | out all night | taken in between about 22:30 and 6:00 | general knowledge |
| Parked motorcycles | same row day and night | eight in ten gone at night, except at the station and the hospital; nothing invisible stays in the way | guess |
| Tin cabins (gumti) | open all night | shutter down with bar and padlock, bulb out; open at the station and hospital | general knowledge |
| Paper bills on pillars | glowed at night | dark | |

`takenIn` says which things go; `takeIn(c)` changes a part of town at once, with its solids.
Checks: 2358 of 3658 solids go and come back; crash test 0; drawing about a sixth less at night; the fare mission passes.
Weak: the motorcycles of a part of town vanish at the same moment if the player stands there and waits; nobody is seen closing up or riding home.

## 55. Number plates (js/number.js, js/gaadi.js, js/actors.js, 28 December 2026)

| Feature | Before | Now | From |
|---|---|---|---|
| Cars, buses, lorries, two-wheelers | "UP31" and nothing else | a full number, the same in front and behind, another for each vehicle (184 numbers) | format from the Indian rules |
| Colours | white, yellow, green | the same: private white, for hire yellow, battery rickshaws green with yellow letters | general knowledge |
| Two-wheelers, e-rickshaws | one line | two lines | general knowledge |
| District | UP 31 | about seven in ten UP 31, some UP 32, 27, 34 and 30 from next door; e-rickshaws always UP 31 | share is a guess |

Every series has an I or an O. India never gives those letters out, so no number belongs to a real person.
Checks: crash test 0; one more drawing call; speed as before.
Weak: rows of parked motorcycles along the shops still have blank plates; government and police vehicles have ordinary numbers.

## 56. Main Road and Hospital Road, second look at the photographs (js/core.js, js/gaddha.js, js/number.js, js/world.js, 28 December 2026)

| Feature | Before | Now | From |
|---|---|---|---|
| Small mazar on Hospital Road | a big tree stood in front of it | open to the street | photo, November 2026 |
| Road before stalls and in the bazaar | dry everywhere | dark patches of thrown water with arms running off | photo; which stall is a guess |
| Two-wheelers in rows along the shops | blank plates, all facing the road | numbers on the rear plates; six in ten stand nose to the shop | photo; the share is a guess |

Checks: crash test 0; the fare mission passes; about 15 more drawing calls.
Weak: the motorcycles before the red showroom still all face the road.

## 57. People on foot at the crossings (js/sipahi.js, js/log.js, js/sim.js, 28 December 2026)

| Feature | Before | Now | From |
|---|---|---|---|
| Walkers at the four policed crossings | walked through at any time | three in four wait six to nine metres before the middle, look along the road, and go when the vehicles of their road go; the policeman makes room for them after four seconds; nobody waits longer than fifteen | guess |
| Chatting, tying a shoe, waving for a rickshaw | also in the middle of a crossing, which blocked it | never within nine metres of the middle | general knowledge |
| Two vehicles that wait for each other | since §53 could stand for good (Sadar, up to nine vehicles) | one gives up after nine seconds | fault of our own |

Checks: three minutes at Sadar and three at Sankata Devi: 18 to 25 and 11 vehicles got through, before the policemen it was 22 to 24 and 14; crash test 0.
Weak: walkers at crossings without a policeman still pay no heed.

## 58. The first ten minutes of a new player (js/main.js, js/ui.js, js/shuru.js, index.html, 28 December 2026)

Played from the title to the minutes after the first job, on a screen the size of a MacBook.

| Feature | Before | Now |
|---|---|---|
| "Skip lessons" | a button that a laptop cannot reach, because the mouse is held for looking around | key X, shown on the button |
| Passers-by between the camera and the player | covered the player | not drawn while they stand in the line of sight |
| After the first jobs | the task box went away, only a pink line on the small map was left | "Next job: Shanti Chachi. Follow the pink line, 210 m", until four jobs are done |
| Getting into the e-rickshaw in a job | "Press T to take fares", which does nothing during a job | only the name of the vehicle |

Checks: crash test 0; the fare mission passes from start to end.
Weak: the player here was a script and its pictures; no newcomer has tried it. How long a person needs for each lesson is not known.

## 59. Stands of tempos, vans and private buses (js/tempo.js, js/yatayat.js, js/bus.js, 28 December 2026)

Reports in Amar Ujala of 24 November 2024, 22 April, 15 July, 9 and 29 August 2026: no official stand exists in the town; vehicles wait on the road at named places. Three vehicles in the photographs were missing here.

| Feature | Before | Now | From |
|---|---|---|---|
| Big yellow diesel tempo | none | yellow with black foot, pressed ribs, barred window, frame of black tubes, two benches; can be driven and takes fares | two photographs |
| White van as a shared taxi | none | Maruti Eeco with an orange line, left door open | photograph |
| Private bus | only Roadways buses | plain white, dark glass, orange line, triangle on the back | two photographs |
| Gola Road beyond the railway | empty | six waiting: tempos, a rickshaw, a van | report; the exact spots are a guess |
| Sankata Devi | e-rickshaws and an auto | also tempos and a van, for Pharadhan and Gola | reports |
| Guru Gobind Singh Chowk, Rajapur, the crossing nearest the old church | no four-wheelers for hire | vans and cars | reports; at the church the stand is some 90 m from the gate, because there is no room nearer |
| Vikas Bhawan, foot of the LRP flyover | no buses | two private buses each, with conductor and passengers; from Vikas Bhawan to Laharpur | reports; LRP's destinations are a guess |

Checks: crash test 0; the fare mission passes; taking and driving a tempo works; three minutes at Sankata Devi let 22 to 24 vehicles through (11 before), Sadar 27 to 28.
Weak: nobody can be seen behind the tempo's windscreen; how many of each kind drive about is a guess; the yellow school and the petrol pump behind the tempos in the photograph are not placed.

## 60. Winter nights: the night shelter and the council's fires (js/basera.js, js/mausam.js, 28 December 2026)
From Amar Ujala: 12 December 2023, 5 January 2025, 5, 10, 14 and 19 December 2026. No photograph of the shelter was found.

| Feature | Before | Now | From |
|---|---|---|---|
| Night shelter under the overbridge, before the station | none | a room you walk into: 22 beds, four of them for women behind a curtain, quilts, two heaters, drums of hot and cold water, first-aid box, register, camera | reports; walls, colours, order of the beds and the exact spot are guesses; the yellow board copies the kind hung on the shelter of a neighbouring town |
| Things to do there | none | sleep until morning free, sign the register, drink hot water, warm your hands | they ask for Aadhaar and charge nothing: reports |
| Sleepers | nobody in the game slept | eleven under quilts at night, three by day | the number is a guess |
| The council's fires | Sadar, Sankata Devi, bus station | also Dharamshala Chauraha, railway station, women's hospital, medical college, LRP Chauraha and the shelter | reports; on which side of each crossing is a guess |
| Boards of schools, clinics and shops at the end of the list | the picture of all boards had 21 places too few | every board has its own place | own check |

Checks: crash test 0; the fare mission passes; walked in through the door on foot, slept from ten at night to half past six, walked out.
Weak: only one man fits at the fire by the medical college; you lie on top of the quilt rather than under it; nobody burns rubbish in front of the shops, as the photographs show.

## 61. Daily life in the lanes (js/din.js, js/motion.js, js/acts.js, 28 December 2026)
Sixteen ordinary spots in twelve mohallas looked at again: the houses hold up, the lanes were nearly empty. Reports (23 December 2026, January 2025) say that on sunny winter days people sit in the sun and children play; no photograph shows a lane at such an hour, so who sits where is a guess.

| Hour | Before | Now |
|---|---|---|
| 6 to 9 | passers-by only | women sweep before the gate, bent over, with a grass broom |
| 9 to half past 4, when it is dry | the same | women on a mat or a doorstep shelling peas and knitting; men on a cot or plastic chairs with the newspaper |
| 8 to half past 7 | empty handcarts | many of them carry vegetables, with a seller, scales and two or three buyers; guavas can be bought |
| 11 to half past 5 | nothing | children with marbles in a chalk ring |
| half past 2 to 6 | cricket only on the GIC ground | cricket in a straight quiet lane with bricks for a wicket; the children step aside for vehicles, run when somebody is hurt, and let you bat for four balls |
| 5 to 10 at night | fires in some lanes | men standing together, somebody at the gate |

Up to seven scenes at a time, three on weak computers. A place keeps its scene for the whole day.
Checks: 50 seconds of play without a stop; batting works from the first ball to the last; a motorcycle ridden down the middle passed every child by 2.7 m; crash test 0; the fare mission passes.
Weak: nobody opens a door yet; the roofs, where the report puts people in the sun, stay empty; you can walk through the chairs.

## 62. People on the roofs and in the doors (js/chhat.js, js/makaan.js, 28 December 2026)

| Feature | Before | Now | From |
|---|---|---|---|
| Roofs | empty | on dry days women air quilts over the roof wall, people stand in the sun; in the evening somebody on the phone | people on roofs: report of 23 December 2026; the quilts are my own knowledge of such towns |
| Kites | none | from half past one until dusk boys fly paper kites on a long line, which sway in the wind | reports of kite string over the town in February and November 2026 |
| House doors | nobody ever used them | a door or gate opens, somebody comes out, walks down the steps and off along the lane; passers-by go home the same way | own idea; which house is chance |

At most five roofs and one door at a time near the player (two roofs on weak computers).
Checks: people seen going in and coming out with the feet on the steps; crash test 0; the fare mission passes.
Weak: behind a door there is only darkness, and the player cannot go in; monkeys, named in a report as fighting on roofs, do not climb up there.

## 63. What lies in the shops (js/chhaap.js, js/khuli.js, js/jaket.js, 28 December 2026)
Fourteen kinds of open shops looked at from the pavement: the rooms were right, the goods were plain coloured blocks.

| Feature | Before | Now | From |
|---|---|---|---|
| Packets, medicine, books, shoe boxes, cartons, paint tins | blocks in one colour | 64 printed designs with the name of the thing on it, in runs of the same product, on the side walls, the back wall, the counter and the hanging strips | all designs invented; no maker's names |
| Clothes shops | shirts | in six of ten shops quilted jackets with zip, collar and price tag | photograph of 12 December 2026 |
| Electric shops | two air coolers on the step, in winter | bowl heaters, rod heaters and geysers on cartons | photograph of 2 December 2026 |
| Steel shops | boxes on the shelves | pots, open on top | photographs of the market, 2026 |
| Company Bagh | nothing sold in winter | a row of stalls with three rows of jackets, woollens, folded clothes on tables, blue and black sheets on slanting bamboo; a jacket can be tried on | photograph and report of 12 December 2026 |

Guesses: the side of the road on which the stalls stand, their length, who sells there; which shop sells what.
Checks: crash test 0; the fare mission passes; drawing speed and logic the same as before.
Weak: the shopkeeper stands in the dark at night though his shop is lit; fruit and vegetable stalls were not looked at.

## 64. Winter clothes (js/people.js, js/inside.js, js/jaket.js, 28 December 2026)
Fires, quilts and jacket stalls stood in the town while everybody walked about in summer shirts.

| Feature | Before | Now | From |
|---|---|---|---|
| Men in shirts | shirt | four in ten in a quilted jacket, two in ten in a half jacket; one in four with a woollen cap | photograph of 12 December 2026; the shares are a guess |
| Men in kurta | always the same old man with a beard and cap | six in ten a younger man without a cap; four in ten with a half jacket over the kurta | own knowledge |
| Women in saree or suit | thin | half of them in an open cardigan | the report names women's woollens |
| The player | four outfits in the shops | buys one of four jackets at Company Bagh, wears it over his clothes from then on, also on the motorcycle and after a restart; can take it off there | prices from the report |

The jacket is drawn on the body itself: seams across chest and sleeves, a zip, a little thicker than the shirt. The hooded and the track suit figures, policemen, children and people with a role keep their clothes.
Checks: bought, paid and kept; crash test 0; the fare mission passes; drawing speed the same.
Old men also wear woollen pullovers over the kurta. A draped shawl was tried and dropped: on these figures it looks like a pullover.
Weak: no shawls or blankets round the shoulders, which old men wear here; the weather does not change what people wear.

## 65. People in the light at night (js/roshni.js, js/people.js, 28 December 2026)
Shopkeepers stood as dark figures in bright shops, because only the few lamps nearest to the player were real lights. Now everybody is lit by what is near: street lamps, bulbs at the stalls, open shops, winter fires. It is looked up three times a second for each person.
Checks: seen on Main Road, at the jacket stalls and in front of open shops at eight in the evening; crash test 0; the fare mission passes; logic and drawing time the same.
Weak: the light has no direction, so a back turned to the lamp is as bright as the front; vehicles and animals are not lit this way.

## 66. Lag

Streets are built in slices of a few milliseconds a frame (generators in `js/world.js`, `W.job`), not in one go. A jump across town still builds everything before the picture returns. Drawings of the landmarks are let go once the walls are known, and the arrays of a street once the graphics card has them, so nothing may read `geometry.attributes.*.array` of a street mesh later. Small stalls are hidden beyond 150 to 350 m. The picture starts at 1.6 pixels a point at most and gets less sharp sooner when frames are slow.

Same ride on the test machine (4223 frames, software drawing): stops over 30 ms 41 before, 14 after; longest 1244 ms before, 496 ms after; pieces drawn 718 before, 471 after; memory 2.5 GB before, 0.9 GB after, before a clean-up. Not measured on a real laptop.
