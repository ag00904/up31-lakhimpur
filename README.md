# UP 31: Lakhimpur Kheri

An open-world browser game on the real street map of Lakhimpur Kheri, Uttar Pradesh. Plain HTML, CSS and JavaScript modules with three.js, no build step.

- Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000
- `js/world.js` city and streets, `js/people.js` skinned people and their movement, `js/actors.js` vehicle data and drawing, `js/gaadi.js` the vehicle shapes (own geometry, real model names as plain letters, no logos), `js/grain.js` close-up surface textures worked out in code, `js/sim.js` driving, traffic, police, `js/missions.js` and `js/jobs.js` missions and fares, `js/ui.js` HUD and map, `js/audio.js` synthesised sound
- `js/places.js`, `js/campus.js` hand-built landmark models
- `data/names.json` real names of shops, banks, clinics and offices from the Overture Maps places theme, made by `tools/build_names.py` and hung on the nearest shop front by `hangNames` in `js/world.js`. The pins are often a house or two off, so a board is close to its real spot, not exact. Board colours and the painted fronts in `js/fronts.js` are invented
- `data/streets.json` streets whose shops are put in order by hand from pins and addresses in open data and public listings (Mela Road, Main Road, Hospital Road). Where the building footprints have a gap, the shop gets a small invented building
- `js/bench.js` the speed test in the pause menu
- `js/rooms.js` the 15 kinds of rooms behind shop fronts and landmark doors, `js/inside.js` and `js/doing.js` what can be done there. All rooms are invented; none copies a real interior
- `data/boards.json` more real shop names by street, made by `tools/build_boards.mjs` from `tools/boards.txt` and hung along the street by `js/dukaan.js`. Names and streets are facts read in open business lists (in.worldorgs.com, futkar.shop, healthfrog.in, indiainfo.net); no phone numbers or owners. The place along the street is a guess. All other boards are invented there too
- `tools/build_map.py` rebuilds `data/` from Overture Maps extracts and the Open Buildings height raster
- `tools/flyovers.py` then puts the three highway flyovers with their service roads, and the wide water at Seth Ghat, into `data/map.json`; run `tools/bake_core.mjs` after it
- `tools/canal.py` then finds the city canal between its two bank roads and adds it to `data/map.json`; bake again after it

Map data © OpenStreetMap contributors and Overture Maps Foundation, available under the Open Database License (ODbL).  Shop names: Overture Maps places theme (Meta, Microsoft, Foursquare and others), CDLA Permissive 2.0 and Apache 2.0.

Building heights are estimates sampled from Google Open Buildings 2.5D Temporal (2023), CC BY 4.0, https://sites.research.google/gr/open-buildings/temporal/, which uses modified Copernicus Sentinel data (Sirko et al., arXiv:2310.11622). Facades, shop names, characters and events are invented.

People are based on avatars and motion capture from the Microsoft Rocketbox Avatar Library, https://github.com/microsoft/Microsoft-Rocketbox, MIT licence (`people/LICENSE-Rocketbox.md`). They were shrunk for the web, recoloured, and given sarees, turbans and gamchas made for this game. They are not real people of Lakhimpur.

The state of every part of town is in [AREAS.md](AREAS.md).

## Town centre: what is real and what is a guess

Streets, most buildings and the named shops come from open data. The footprints leave gaps along the shopping streets, so `js/core.js` closes them with about 5,000 invented shops, wall to wall, fills the residential lanes with about 14,000 invented houses and 33,000 lengths of plot wall with gates, and adds parked motorcycles and goods (`tools/bake_core.mjs` writes the result to `data/core.json`). How dense, how high and how dusty the streets are follows Amar Ujala news photographs of Main Road, Hospital Road, Dharamshala Chauraha, Arya Kanya Chauraha and the road to Saujanya Chowk (2025 and 2026). They were only looked at; none is included. Which invented shop stands where, and its colours, is a guess.
Crossings: most names are pins from the open places data moved to the nearest junction. Sadar Chauraha and Arya Kanya Chauraha are worked out from streets that news reports name together, so they may be a junction off.

## Landmarks: what is real and what is a guess

The models in `js/places.js` are original geometry. Photographs were only looked at for shape, colour and layout; none is included in this repository.

| Place | Modelled from photographs | Still a guess |
|---|---|---|
| Railway station | Portal with painted panel, crimson fins and porch, yellow and red name boards, cement screens, steel frames, water tower, flag, patterned walkway (Amar Ujala photograph of September 2025), striped platform roof, footbridge | Exact lengths, north and south ends |
| Sankata Devi Mandir | Visitor photograph of 2018: open red-paved forecourt, yellow front with baluster parapet and three panels, golden dome, white spire, red room at the left, stalls, shop lane at the right. News photographs of 2026: pink inside, brass bells, railings, covered lane, street gate with three niches, name board on steel bars, red and orange cover of the lane | How the parts sit relative to each other, back of the temple |
| Civil court | Arcades, porch, name board, palms, white newer block ([official gallery](https://kheri.dcourts.gov.in/gallery/district-court-lakhimpur-kheri/)) | Sides and back |
| Sadar Kotwali | Yellow walls, crimson arches and coping, blue board | Street front and overall plan |
| District hospital | Pink porch and name board, salmon dialysis unit | Ward block, emergency wing, yard |
| Reserve Police Lines | Chequered stone gate, slanted red board, steel gates, red and white steps and steel frame at the parade ground | Layout inside, barracks |
| Tulsi Memorial Hospital | Cream front, three bands of blue glass, stair tower with a rounded head, roof board, blue boards on the wall | Sides, back and yard. The open data lists the hospital at two spots; the one by LRP Road, Basant Vihar is used |
| Ragghu Mandir | Nine visitor photographs and stills on its Google listing plus three on MyAdhyatm: the yellow and white hall with drum, ribbed dome and outside stair; the orange hall with its tower of five storeys and big dome; the pond with brick steps and a landing on all sides; the Hanuman figure; the Radha Krishna ledge under blue tiles. The spot follows the listing and two old building outlines | Sizes, the backs, the house walls around, the way in from the lane |
| Don Bosco School (St. Don Bosco's College, Kheri Road) | Photographs of the white and red wing with the crest and cross, the basketball court, the terracotta block and the Kheri Road gate. The plot is the Overture places entry; the position, size and height of each wing are read from Google Open Buildings 2.5D Temporal (CC BY 4.0) | The rooms inside, which block is the church and what it looks like, the lower wings |
| Memorial Hall (Willoughby Hall, now Nasiruddin Mauji Bhawan) | Amar Ujala photograph of 2022. The plot is the lone building of the right size on the open ground by Kachahri Road, where three business addresses use the hall as their landmark | Back and sides, exact turn of the front |
| Gandhi Park (Company Bagh) | Position from the open places data | The whole layout; swings and wall follow a photo of a city park the paper does not name |
| Guru Govind Singh Chowk | Amar Ujala photographs of 2024 to 2026: round island with a brown wall and pipe railing, saffron flags with the round emblem, white chains, orange name board on a yellow post. The road triangle is from OpenStreetMap | Size of the island, middle of the island, exact spot of the board |
| City Center building | The same photographs: grey, white and blue front, bare white side wall, steel rails. Placed on the building outline beside the road | Sides, back, shop names. The shop chain's name is left out |
| GIC ground and open gym | Amar Ujala photographs of August and December 2026: gym machines, green ball court, painted walls, slide, roundabout; the text gives the mast and the 100-foot flag | Where in the ground each thing stands, the gates, the wall's colour at this spot |
| Saujanya Chowk | Amar Ujala photographs: crimson pillars with cream caps, black railing with cream ropes, green arrow signs | Number of pillars, size, planting |
| Road between the two chowks | Amar Ujala photograph of October 2025: black and yellow divider with railing, twin lamps, large trees | Where the openings are |
| Mela Maidan | Amar Ujala photograph of the 65-foot Ravana, its ground, trees and bamboo. The open ground is where the building data has a gap | The effigy stands all year in the game; in the city it is there only for Dussehra. Stalls |
| Bhuiforwanath Mandir | Amar Ujala photograph of July 2026: banded pillars, folding grilles, blue panel, verse boards, bells | The tower, the way it faces, the words on the verse boards |
| LRP park | Amar Ujala photograph of July 2026 and its text: 60 by 9 m, in front of the PWD guest house, stone beds, deer, cow and calf, benches | Which side of the crossing it is on |
| Roadways bus station | Amar Ujala photograph of March 2026. Position from the open places data and the loop lane around it. The paper says the old building was being taken down in September 2026 | Inside, yard, stalls |
| Rajapur Mandi (Naveen Mandi Sthal, Kheri Road) | Photographs of the gate with the green board and eight news photographs of 2020 to 2026: green steel sheds, sack walls, blue sheets, hand pumps, yellow buildings with a red band. The eight sheds stand on their footprints in the open building data, the lanes are from OpenStreetMap | Trader names (invented), which building is the office, canteen or rest house, weighbridge, water tank, line of the wall, carts, which shed sells what, the exact spot of the gate |
| Railway station inside, bus stand yard, court yard, gurudwara, Memorial Hall and court room inside, petrol pump, GIC ground, sugar mill, garage | News photographs (2025, 2026) for the grey granite floor with yellow tactile tiles, the red railway police board, the bus stand's brick yard, slate wall base, enquiry window, water stand and bus colours, and the cricket on the town grounds. The layout of the halls and rooms and everything at the pump, mill and garage is invented |
| Rajapur flyover | Amar Ujala photographs of June 2026: pale blue concrete, wide pier caps with upright ends, girders, wind screen, black and white barriers, service road on each side. The paper gives about 700 m | Exact ends of the ramps, number of piers |
| LRP and Chhauchh flyovers | The paper says they were built together with the one at Rajapur, 2022 to 2023 | Their look is copied from Rajapur |
| City canal, Nahar Patri | Amar Ujala photographs and reports of January, May and August 2026; course from the two bank roads of the open map | Width of the water, posts, trees |
| Rajapur crossing to the canal bridge | Amar Ujala photograph of March 2026: plain concrete divider. The text gives 930 m and 14 m | Lamps, openings |
| Kalam Dawat Chauraha | Nothing yet: news reports name the pen and inkpot statue at Shahpura Kothi | Its shape, size and corner |
| Ashok pillar | The municipal drawing printed by Amar Ujala in July 2026 | Its exact spot near Gandhi Vidyalaya; the planned relief wall is left out |
| Chakbandi office, tyre shops, Hidayat Nagar rubbish plots | Amar Ujala photographs of 2026 | The exact spots |
| Seth Ghat | Amar Ujala photographs of November 2026: grassy bank, yellow and white building on a red foot, steps with steel rails, whitewashed trees, lights along the water | Where it is: a lane in the open map ends at the river there. The temple's shape |
| Mukti Dham gate | Amar Ujala photograph of February 2026 | Where it is: the photo of the road shows the river bridge next to it. The sheds behind |
| V-Mart building, Mela Road | Amar Ujala photograph of June 2026, on its outline from the building data | Sides, back, ground floor |
| BPS Public School gate | Amar Ujala photograph of June 2026 | Which side of the road |
| Arya Kanya Chauraha corner | Amar Ujala photograph of December 2026: hoardings, transformer, yellow fence, old tree | Which corner |
| Railway overbridge | Amar Ujala photograph of December 2025, a foggy morning on the deck: black and white barrier, pipe rail on short posts | Course, length and the raised stretch are from the open map. Height, piers, kiosks and paint are typical of UP town flyovers |
| Raniganj gali | Two photographs of the Raniganj Phatak: peach double gate with scalloped arches and pierced parapet, round corner house with curved balconies, papad and cloth shops | Which end of the lane the gate stands at. Shop fronts and most names are invented; the trades are from open data |
| Christ Church | Two pointed arches, arcaded parapet, cross. The news photo does not say which Lakhimpur church it shows | Everything else |

| Shri Sankat Mochan Veer Baba Mandir, Rajapur | About twelve photographs by day and night: white hall on an orange-red storey, waving cornice, cluster of white spires, two curved stairs, round bed of flower pots, black railing on the road | Sides and back |
| Shri Marwari Mandir (Khatu Shyam) | Photographs and film stills: salmon tower with the bust behind glass, raised letters, passage hung with cloth and flowers, chequered floor, old houses with round balconies beside it | Depth of the hall, upper floors |
| Hiralal Dharamshala | Two photographs from under the bridge: rounded end, galleries with paired red pillars, pierced brick parapets | Length of the front, back, the shops below; the service lane was moved a few metres to run between it and the bridge |
| Hotel Ashirwad | Two photographs: waved balconies edged in maroon, blue glass tower, sweet shop and restaurant | Sides and back |
| Bank building and long row at the Tehsil | One street photograph: blue-grey frame, red fins, orange board; open upper floor with weeds on the eave | The exact plot, sides and back, the cloth shop's upper floors |
| Imli Chauraha tree | One aerial picture (it may be edited): spreading tree on a round platform | Size, painted kerb, stalls |
| Sabzi Mandi corner | One photograph: yellow house with gable and balcony, cream house with arched window, snack counter | Its exact place in the market, vegetable stalls |
| Stalls of Khaprail Bazar | Street photographs: umbrellas, baskets, blue sheets, red hangings | Which stall stands where |
| Shri Vedmata Gayatri Shaktipeeth | Visitor photographs: white tower edged in orange, pink eaves, offices, paved court, fire pavilion | The street gate; which of two entries of the open data it is |
| Sai Mandir (Sai Pawan Dham) | Film still of 2022 and visitor photographs: grey and orange porch, ॐ in the gable, wide stairs | Sides and back |
| Mankameshwar Hanuman, Narmadeshwar, Bhuiya Mata, Taleshwarnath, Laxmi Narayan, Siddheshwar Nath, ISKCON centre, Shiv Swroop | One to three visitor photographs each on the listing MyAdhyatm: fronts, boards, colours, main figures | Exact plot, sides, most of the rooms |
| Sheetla Devi Mandir | Photographs of the goddess; a newspaper describes bricks, veranda, passage and height | The outside, the plot |
| Jangali Nath Mandir | Four visitor photographs: open white hall with a red foot and flags, orange side shrine, chequered gate posts | How the parts sit relative to each other |
| Mudia Mahant Mandir | One photograph of the street front: long cream arcade, painted gate, veranda, pierced parapet | Sides and back |
| Durga Mandir, Sikatiha Road | One news photograph: pink shrine, salmon spire, brick-red gate posts, blue door | Inside of the court |
| Hanumat Sarkar | Three news photographs: orange stepped gate, small yellow temple with gilded ribbed dome, banyan | Where it is: placed near Vikas Bhawan |
| Dussehra fair, Mela Maidan | News photographs of October and November 2026: swing boat and its towers, toy cars, stalls under sheets, drain, old slat shops, stage | Giant wheel, positions, goods |
| Hanuman temple, Sadar Chauraha | Only its name and place, from a newspaper of May 2026 | Everything you see |
| Kachehri Masjid | One news photograph of the prayer hall: cement walls, brick pillars, curtains, mats | The outside, the plot |
| Rifaqati Masjid | Photograph of another mosque, in Kheri town: pink arcade, carpet rows | Everything else |
| Bhuiforwanath street gate | One visitor photograph | Distance to the temple |

All other temples and mosques: name and place from open data, own shape for each, looks are guesses. Two temples have no name in the open data. Petrol pump and sugar mill are generic.

Sankata Devi Mandir is pink inside, with the bells, railings and covered lane of puja shops, after news photographs of March 2026. The yellow front is from 2018 and may have been repainted since.
