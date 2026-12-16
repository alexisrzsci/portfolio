#!/usr/bin/env node
/* Snapshot of harmonised FIRMS hotspots for the Iberian Peninsula, from the Ctrl + Fire API.
   The API does not allow calls from other websites (no CORS), so the portfolio keeps this
   static copy, dated, and links to the live app.

   node analysis/space-apps/fetch_snapshot.mjs
   -> site/projects/space-apps/data/iberia-hotspots-yearly.json

   API: https://paparajotelunar.com/api/map (team Paparajote Lunar, NASA Space Apps 2026).
   Each request is one calendar year, 0.25 degree cells, one second apart. */

import { writeFileSync } from "node:fs";

const API = "https://paparajotelunar.com/api/map";
const BBOX = "-9.6,35.8,3.5,44.0";          // west,south,east,north: Spain and Portugal, mainland
const RES = 0.25;
const FIRST = 2002, LAST = 2025;            // complete years in the harmonised record
const OUT = new URL("../../site/projects/space-apps/data/iberia-hotspots-yearly.json", import.meta.url);

const years = [];
const cells = new Map();                    // "lat,lon" -> hotspots per year
const totals = [];
let attribution = "";
for (let y = FIRST; y <= LAST; y++) {
    const url = `${API}?from=${y}-01&to=${y}-12&resolution=${RES}&bbox=${BBOX}`;
    const r = await fetch(url, { headers: { "user-agent": "portfolio-snapshot" } });
    if (!r.ok) throw new Error(`${y}: HTTP ${r.status}`);
    const j = await r.json();
    attribution = j.attribution || attribution;
    const i = years.length;
    years.push(y);
    totals.push(Math.round(j.total_hotspots));
    for (const [lat, lon, n] of j.cells) {
        const k = `${lat},${lon}`;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k)[i] = Math.round(n * 10) / 10;
    }
    console.log(y, j.cells.length, "cells,", Math.round(j.total_hotspots), "hotspots");
    await new Promise((res) => setTimeout(res, 1000));
}

const out = {
    source: API,
    retrieved: new Date().toISOString().slice(0, 10),
    bbox: BBOX.split(",").map(Number),
    resolution: RES,
    measure: "Harmonised hotspots per cell and year (MODIS before 2012 scaled to VIIRS)",
    attribution,
    years,
    totals,
    cells: [...cells].map(([k, v]) => [...k.split(",").map(Number), years.map((_, i) => v[i] || 0)]),
};
writeFileSync(OUT, JSON.stringify(out));
console.log("cells:", out.cells.length);
