// Works out the packed shop rows of the town centre once and writes data/core.json.
// usage: node bake_core.mjs <helper that opens the game in a browser: open(options), done(browser)>   (any Playwright script that loads index.html works)
import fs from 'fs'; import path from 'path'; const { open, done } = await import(path.resolve(process.argv[2]));
const { b, p } = await open({ bake: true }); const out = await p.evaluate(async () => { const m = await import('/js/core.js'); return JSON.stringify(m.packCore(UP31.W)); });
fs.writeFileSync(new URL('../data/core.json', import.meta.url), out.replace(/"(fill|old|wide|roads|plots|yard)":/g, '\n"$1":')); const D = JSON.parse(out); console.log(Object.entries(D).map(([k, v]) => k + ' ' + v.length).join(', '), (out.length / 1024 | 0) + ' KB'); await done(b);
