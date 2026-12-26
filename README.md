# UP 31: Lakhimpur Kheri

An open-world browser game on the real street map of Lakhimpur Kheri, Uttar Pradesh. Plain HTML, CSS and JavaScript modules with three.js, no build step.

- Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000
- `js/world.js` city and streets, `js/actors.js` people and vehicles, `js/sim.js` driving, traffic, police, `js/missions.js` missions and fares, `js/ui.js` HUD and map, `js/audio.js` synthesised sound
- `js/places.js` hand-built landmark models
- `tools/build_map.py` rebuilds `data/` from Overture Maps extracts and the Open Buildings height raster

Map data © OpenStreetMap contributors and Overture Maps Foundation, available under the Open Database License (ODbL). 

Building heights are estimates sampled from Google Open Buildings 2.5D Temporal (2023), CC BY 4.0, https://sites.research.google/gr/open-buildings/temporal/, which uses modified Copernicus Sentinel data (Sirko et al., arXiv:2310.11622). Facades, shop names, characters and events are invented.


## Landmarks: what is real and what is a guess

The models in `js/places.js` are original geometry. Photographs were only looked at for shape, colour and layout; none is included in this repository.

| Place | Modelled from photographs | Still a guess |
|---|---|---|
| Railway station | Portal with painted panel, red fins, steel frames, water tower, flag, striped platform roof, footbridge | Exact lengths, north and south ends |
| Sankata Devi Mandir | Street gate with three niches, yellow hall on dark pillars, golden dome, peepal with shrines | How the parts sit relative to each other, back of the temple |
| Civil court | Arcades, porch, name board, palms, white newer block ([official gallery](https://kheri.dcourts.gov.in/gallery/district-court-lakhimpur-kheri/)) | Sides and back |
| Memorial Hall (1924) | Pediment, trefoil, arcades, curved gable, gate posts | Its position in the city, sides and back |
| Sadar Kotwali | Yellow walls, crimson arches and coping, blue board | Street front and overall plan |
| District hospital | Pink porch and name board | Everything beyond the porch |
| Christ Church | Two pointed arches, arcaded parapet, cross. The news photo does not say which Lakhimpur church it shows | Everything else |

Police line, GIC maidan, petrol pump, sugar mill, smaller temples and mosques are generic.
