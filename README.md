# UP 31: Lakhimpur Kheri

An open-world browser game on the real street map of Lakhimpur Kheri, Uttar Pradesh. Plain HTML, CSS and JavaScript modules with three.js, no build step.

- Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000
- `js/world.js` city and streets, `js/actors.js` people and vehicles, `js/sim.js` driving, traffic, police, `js/missions.js` missions and fares, `js/ui.js` HUD and map, `js/audio.js` synthesised sound
- `tools/build_map.py` rebuilds `data/` from Overture Maps extracts and the Open Buildings height raster

Map data © OpenStreetMap contributors and Overture Maps Foundation, available under the Open Database License (ODbL). 

Building heights are estimates sampled from Google Open Buildings 2.5D Temporal (2023), CC BY 4.0, https://sites.research.google/gr/open-buildings/temporal/, which uses modified Copernicus Sentinel data (Sirko et al., arXiv:2310.11622). Facades, shop names, characters and events are invented.
