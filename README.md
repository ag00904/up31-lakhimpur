# UP 31: Lakhimpur Kheri

An open-world browser game on the real street map of Lakhimpur Kheri, Uttar Pradesh. Plain HTML, CSS and JavaScript modules with three.js, no build step.

- Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000
- `js/world.js` city and streets, `js/people.js` skinned people and their movement, `js/actors.js` vehicles, `js/sim.js` driving, traffic, police, `js/missions.js` and `js/jobs.js` missions and fares, `js/ui.js` HUD and map, `js/audio.js` synthesised sound
- `js/places.js`, `js/campus.js` hand-built landmark models
- `data/names.json` real names of shops, banks, clinics and offices from the Overture Maps places theme, made by `tools/build_names.py` and hung on the nearest shop front by `hangNames` in `js/world.js`. The pins are often a house or two off, so a board is close to its real spot, not exact. Board colours and the painted fronts in `js/fronts.js` are invented
- `data/streets.json` streets whose shops are put in order by hand from pins and addresses in open data and public listings (Mela Road, Main Road, Hospital Road). Where the building footprints have a gap, the shop gets a small invented building
- `js/bench.js` the speed test in the pause menu
- `js/rooms.js` the 15 kinds of rooms behind shop fronts and landmark doors, `js/inside.js` and `js/doing.js` what can be done there. All rooms are invented; none copies a real interior
- `tools/build_map.py` rebuilds `data/` from Overture Maps extracts and the Open Buildings height raster

Map data © OpenStreetMap contributors and Overture Maps Foundation, available under the Open Database License (ODbL).  Shop names: Overture Maps places theme (Meta, Microsoft, Foursquare and others), CDLA Permissive 2.0 and Apache 2.0.

Building heights are estimates sampled from Google Open Buildings 2.5D Temporal (2023), CC BY 4.0, https://sites.research.google/gr/open-buildings/temporal/, which uses modified Copernicus Sentinel data (Sirko et al., arXiv:2310.11622). Facades, shop names, characters and events are invented.

People are based on avatars and motion capture from the Microsoft Rocketbox Avatar Library, https://github.com/microsoft/Microsoft-Rocketbox, MIT licence (`people/LICENSE-Rocketbox.md`). They were shrunk for the web, recoloured, and given sarees, turbans and gamchas made for this game. They are not real people of Lakhimpur.

The state of every part of town is in [AREAS.md](AREAS.md).

## Town centre: what is real and what is a guess

Streets, most buildings and the named shops come from open data. The footprints leave gaps along the shopping streets, so `js/core.js` closes them with about 5,100 invented shops and houses, wall to wall, and adds parked motorcycles and goods (`tools/bake_core.mjs` writes the result to `data/core.json`). How dense, how high and how dusty the streets are follows Amar Ujala news photographs of Main Road, Hospital Road, Dharamshala Chauraha, Arya Kanya Chauraha and the road to Saujanya Chowk (2025 and 2026). They were only looked at; none is included. Which invented shop stands where, and its colours, is a guess.
Crossings: most names are pins from the open places data moved to the nearest junction. Sadar Chauraha and Arya Kanya Chauraha are worked out from streets that news reports name together, so they may be a junction off.

## Landmarks: what is real and what is a guess

The models in `js/places.js` are original geometry. Photographs were only looked at for shape, colour and layout; none is included in this repository.

| Place | Modelled from photographs | Still a guess |
|---|---|---|
| Railway station | Portal with painted panel, crimson fins and porch, yellow and red name boards, cement screens, steel frames, water tower, flag, patterned walkway (Amar Ujala photograph of September 2025), striped platform roof, footbridge | Exact lengths, north and south ends |
| Sankata Devi Mandir | Street gate with three niches, yellow hall on dark pillars, golden dome, peepal with shrines | How the parts sit relative to each other, back of the temple |
| Civil court | Arcades, porch, name board, palms, white newer block ([official gallery](https://kheri.dcourts.gov.in/gallery/district-court-lakhimpur-kheri/)) | Sides and back |
| Sadar Kotwali | Yellow walls, crimson arches and coping, blue board | Street front and overall plan |
| District hospital | Pink porch and name board, salmon dialysis unit | Ward block, emergency wing, yard |
| Reserve Police Lines | Chequered stone gate, slanted red board, steel gates, red and white steps and steel frame at the parade ground | Layout inside, barracks |
| Tulsi Memorial Hospital | Cream front, three bands of blue glass, stair tower with a rounded head, roof board, blue boards on the wall | Sides, back and yard. The open data lists the hospital at two spots; the one by LRP Road, Basant Vihar is used |
| Ragghu Mandir | Photographs of the front and the inside (MyAdhyatm, Trip.com): white pillared hall, yellow drum, ribbed dome, outside stair, stepped tank, Hanuman and Radha Krishna shrines. The spot is the open ground beside an address "near Ragghu mandir" in the Overture places data | The back, the street wall and gate, the exact spot and all sizes |
| Don Bosco School (St. Don Bosco's College, Kheri Road) | Photographs of the white and red wing with the crest and cross, the basketball court, the terracotta block and the Kheri Road gate. The plot is the Overture places entry; the position, size and height of each wing are read from Google Open Buildings 2.5D Temporal (CC BY 4.0) | The rooms inside, which block is the church and what it looks like, the lower wings |
| Memorial Hall (Willoughby Hall, now Nasiruddin Mauji Bhawan) | Amar Ujala photograph of 2022. The plot is the lone building of the right size on the open ground by Kachahri Road, where three business addresses use the hall as their landmark | Back and sides, exact turn of the front |
| Gandhi Park (Company Bagh) | Position from the open places data | The whole layout; swings and wall follow a photo of a city park the paper does not name |
| LRP park | Amar Ujala photograph of July 2026 and its text: 60 by 9 m, in front of the PWD guest house, stone beds, deer, cow and calf, benches | Which side of the crossing it is on |
| Roadways bus station | Amar Ujala photograph of March 2026. Position from the open places data and the loop lane around it. The paper says the old building was being taken down in September 2026 | Inside, yard, stalls |
| Rajapur Mandi (Naveen Mandi Sthal, Kheri Road) | Photographs of the gate with the green board, an auction shed and the produce. The eight sheds stand on their footprints in the open building data, the lanes are from OpenStreetMap | Trader names (invented), carts, which shed sells what, the exact spot of the gate |
| Railway overbridge | Nothing specific to this bridge | Course, length and the raised stretch are from the open map. Height, piers, kiosks and paint are typical of UP town flyovers |
| Raniganj gali | Nothing specific to this lane | The lane's course and its jewellers and hardware trade are from the open data. Shop fronts and names are invented |
| Christ Church | Two pointed arches, arcaded parapet, cross. The news photo does not say which Lakhimpur church it shows | Everything else |

GIC maidan, petrol pump, sugar mill, smaller temples and mosques are generic.

Sankata Devi Mandir was repainted in the game from yellow to pink, with the bells, railings and covered lane of puja shops, after news photographs of March 2026. The street gate is from older photographs.
