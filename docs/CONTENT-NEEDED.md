# Material needed — November 2026

Nothing below will be published until it is confirmed. Send what you have; missing items can follow.
Images go in `assets/img/projects/<project>/` (the folder is created when the first file arrives).
Real photos and real exports only: no illustrations standing in for results.

## 1 · NASA Space Apps Challenge — Paparajote Lunar

**Information**
- Event: Space Apps edition and year, local event name, city, date.
- **Exact scope of the award**: local winner, category winner, global nominee or other; with the official link or certificate.
- Challenge: official name and the problem it asked teams to solve.
- Your proposal: what it does and for whom.
- How it works: data sources (which NASA/ESA datasets), tools, languages.
- What was actually built and working at the end, and what was only designed or mocked up.
- Team: names (with permission) and size; **your own role and tasks**.
- What was presented (pitch, demo video, slides) and any judges' feedback.
- Links: project page on spaceappschallenge.org, repository, slides, video.

**Images**

| File | Description | Framing | Ratio | Priority |
|---|---|---|---|---|
| `space-apps/team.webp` | Team at the event | Group, faces visible, event branding if possible | 3:2, ≥1800 px | High |
| `space-apps/prototype-01.webp` | Main screen of the solution | Screenshot without browser bars | 16:10, ≥1600 px | High |
| `space-apps/prototype-02.webp` | Second key screen or the data view | Same | 16:10 | Medium |
| `space-apps/award.webp` | Award moment or certificate | Landscape | 3:2 | High (if available) |
| `space-apps/diagram.webp` | How data flows through the solution | Diagram, if one exists | 16:9 | Low |

## 2 · HackABloom — Cehegín (4th place)

**Information**
- Date, organiser, theme or challenge, number of teams (to say "4th of N").
- The problem you addressed and why it mattered locally.
- Your proposal; **was there a prototype or model, or a proposal only?**
- Method: data, tools, any spatial component.
- Team and **your own role**.
- Final presentation: slides or a PDF.
- What you learned or would change.

**Images**

| File | Description | Framing | Ratio | Priority |
|---|---|---|---|---|
| `hackabloom/team.webp` | Team at the event | Group | 3:2, ≥1800 px | High |
| `hackabloom/solution-01.webp` | Key slide or prototype screen | Full slide | 16:9 | High |
| `hackabloom/pitch.webp` | Presenting to the jury | Landscape | 3:2 | Medium |

## 3 · Flooding and climate change — Alcantarilla

**Information**
- The exact question (e.g. "which buildings lie in mapped flood zones?").
- Context: course or own project, and date.
- Study area: municipal boundary or a smaller extent.
- Datasets and sources (e.g. flood zones, DEM, cadastre, land use) with the year of each.
- Coordinate system used.
- QGIS operations, in order.
- If climate change enters: which scenario, from which source, and how it was applied.
- **Type of result**: exposure (overlay of mapped flood zones), susceptibility (index from terrain,
  soils, land use) or hydraulic modelling (e.g. HEC-RAS / Iber). Only the type you actually did will be stated.
- Results with figures (areas, buildings, population) if you computed them.
- Limitations you know of.

**Images**

| File | Description | Framing | Ratio | Priority |
|---|---|---|---|---|
| `alcantarilla/final-map.png` | Main result from the QGIS Print Layout, with title, legend, scale bar, north arrow, CRS and sources | Full layout | 4:3 or A4 landscape, ≥2000 px | High |
| `alcantarilla/study-area.png` | Locator map of Alcantarilla in the Region of Murcia | Small inset | 4:3 | Medium |
| `alcantarilla/workflow.png` | Model Builder graph or a flowchart of the steps | Full graph | 16:9 | Medium |
| `alcantarilla/data.geojson` | Result layer exported in EPSG:4326 for an interactive map | — | — | Optional |

## 4 · Other checks

- **Least-cost route map**: the image `gis1-least-cost-route.png` shows scattered purple patches
  and no visible route. Confirm it is the right map.
- **Ecuador photo** (`andes-landscape.png`): who took it? If it comes from the internet,
  it needs a credit or a replacement.
- **Portrait**: a fieldwork or lab photo (4:5, ≥1200 px) would support "from fieldwork to spatial
  evidence" better than the current outdoor photo. Optional.
- **GitHub**: a public repository with the R scripts (AHP/TOPSIS, hermit-crab statistics) would
  back up "R" with evidence. Add the link in `data/portfolio.js` → `site.github`.
