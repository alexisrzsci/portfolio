# Alexis Rodríguez · portfolio

Static website for GitHub Pages: plain HTML, CSS and JavaScript, no framework.
Live at <https://alexisrzsci.github.io/portfolio/>.

## Structure

```
portfolio/
├── site/                         Everything that is published
│   ├── index.html                Home
│   ├── maps/                     Overview map of study areas, map strip, all maps as a list
│   ├── projects/<project>/       One case study each: index.html, img/, data/, map.js
│   ├── content/portfolio.js      Text shared by several pages: projects, maps, experience
│   ├── shared/css, shared/js     Design tokens, styles, site.js (rendering), webmap.js (maps)
│   ├── shared/vendor/            MapLibre GL JS 6.22.0 (BSD-3-Clause), loaded only when a map is shown
│   └── assets/                   CV (PDF), portrait, social image
├── analysis/<project>/           Scripts that turn the original analysis outputs into the web layers
├── cv/                           CV source (HTML; the PDF is exported from it with Chrome)
├── scripts/                      build.mjs, redirects.mjs, check-site.mjs, make_thumbs.py
└── .github/workflows/            ci.yml (checks) · deploy.yml (GitHub Pages)
```

## Commands

```
npm run serve     # site/ on http://localhost:8765 (with the in-page editor)
npm run check     # build _site/ and check links, redirects, map data, image sizes, home weight, contrast
npm run preview   # build _site/ and serve it on http://localhost:8766, as it will be published
```

`npm run build` copies `site/` to `_site/` without the editor and the template, and writes a redirect
page for every old address (`space-apps.html`, `maps.html#climathon`, …) listed in `scripts/redirects.mjs`.

## Interactive maps

`shared/js/webmap.js` loads MapLibre only when a map comes near the screen; until then the page shows a
still image. Each project's `map.js` declares its layers with `WebMap.define()`. Values under the cursor
come from data grids (8-bit grayscale PNG + JSON with scale and offset), never from image colours.
Basemap: OpenFreeMap (OpenStreetMap data). No API keys, no Earth Engine tile URLs.

To regenerate the layers:

| Project | Script | Input (not in the repository) |
| --- | --- | --- |
| Earth observation | `analysis/earth-observation/prepare_web_layers.py` (QGIS Python), then `finish_webp.py` | Earth Engine GeoTIFF exports |
| Ctrl + Fire | `analysis/space-apps/fetch_snapshot.mjs`, `make_poster.py` | the team's public API |
| Fire weather | `analysis/fire-weather/prepare_fwi.py`, `make_poster.py` | ERA5 FWI NetCDF from the course |
| Overview outlines | `analysis/maps/make_areas.py` (QGIS Python) | GIS I course database |

After changing an image used on the home page, run `python scripts/make_thumbs.py`.

## Publishing

GitHub Pages must be set to **Source: GitHub Actions** (Settings → Pages). Every push to `main` runs the
checks and deploys `_site/`.

## Credits

Ctrl + Fire was a five-person team project; the web app and backend are Mikael Krüppel's. The fire-weather
notebooks are Prof. Marco Turco's. Data: Copernicus Sentinel (modified), Landsat (USGS/NASA), NASA FIRMS,
ERA5 (C3S), SNCZI (MITECO), IGN, Catastro, © OpenStreetMap contributors.
