# Alexis Rodríguez — portfolio

Static website for GitHub Pages: plain HTML, CSS and JavaScript, no build step and no framework.
Live at <https://alexisrzsci.github.io/portfolio/>.

## Structure

```
portfolio/
├── index.html                    Home: who/what/why · case studies · GIS · experience
├── maps.html                     Map atlas (all maps, one plate each)
├── space-apps.html               ┐
├── alcantarilla.html             │
├── earth-observation.html        │
├── collaborative-research.html   ├ Case studies (older URLs kept stable on purpose)
├── hackabloom.html               │
├── ecuador.html                  │
├── hermit-crab.html              ┘
├── project-template.html         Copy to start a new case study (noindex)
│
├── data/
│   ├── portfolio.js              SINGLE SOURCE OF TRUTH: contact, projects, maps, experience
│   └── geo/                      GeoJSON layers for interactive maps
├── css/
│   ├── tokens.css                Design variables: colour, type, spacing (edit here only)
│   └── site.css                  Layout, components and page styles
├── js/
│   ├── site.js                   Header, footer, rendering from data, tabs, gallery, lightbox
│   └── editor.js                 In-page editor (only on your computer or with ?edit)
├── assets/
│   ├── CV-Alexis-Rodriguez.pdf   Kept at this path so links already sent still work
│   └── img/
│       ├── profile/              Portrait
│       ├── social/               Link-preview image (og:image)
│       ├── maps/                 Map exports (climathon-*, gis1-*)
│       ├── research/<project>/   Photos and figures per project
│       └── projects/<project>/   New projects (Space Apps, HackABloom, Alcantarilla)
├── cv/CV-Alexis-Rodriguez.html   CV source (export to PDF, see below)
├── docs/
│   ├── AUDIT.md                  Critical review and decisions (November 2026)
│   └── CONTENT-NEEDED.md         Material still needed for the new projects
├── scripts/check-site.mjs        Automated checks
├── robots.txt · sitemap.xml
└── package.json                  npm run check · npm run serve
```

### How the pages are built

Each page contains its own long-form text. Anything shared between pages comes from
`data/portfolio.js` and is drawn by `js/site.js` into placeholders such as
`<div data-render="work"></div>`. To add a project, a map or a line of experience, edit only
`data/portfolio.js`; the home page, the map atlas and the previous/next links update automatically.

| Field | Meaning |
|---|---|
| `projects[].status` | `published` or `draft` (drafts never appear) |
| `projects[].weight` | `lead`, `standard` or `compact`: visual weight on the home page |
| `maps[].coursework` | `true` groups the map under "GIS I coursework" |
| `width`, `height` | real pixel size of the image; prevents layout jumps |

## Design system

*Contemporary scientific editorial*: petrol and ivory with terracotta as an accent only.

- **Alegreya**: headings and project titles (selective italics)
- **Public Sans**: body text, navigation, buttons
- **IBM Plex Mono**: dates, tools, figure numbers, metadata

All values live in `css/tokens.css`. Text colours meet WCAG AA contrast; the check script measures them.
Sage (`--secondary`) is for rules and graphics only, never for text.

## Working locally

```bash
npm run serve
```
then open <http://localhost:8765>. Opening the files by double-click also works, except GeoJSON layers.

```bash
npm run check
```
validates every page (doctype, language, title, description, one `<h1>`, alt text, image sizes),
every local link and image, the content file (unique ids, existing files, pager ids) and colour contrast.

## Editing from the page

Open the site locally (or add `?edit` to the URL) and press **Edit** (bottom left).
Text in dashed areas can be typed over; select a project or map to edit its fields.
To keep changes: **Download portfolio.js** → replace `data/portfolio.js`;
**Download this page** → replace that `.html` file.

## Adding a case study

1. Copy `project-template.html` to e.g. `space-apps.html`.
2. Put images in `assets/img/projects/<id>/` (1600–2400 px wide, WebP or JPG).
3. In `data/portfolio.js`, set the project's `status` to `published` and fill `url`, `image`, `width`, `height`, `dek`, `facts`.
4. Set `data-current="<id>"` on the page's pager, add the page to `sitemap.xml`, run `npm run check`.

## Updating the CV

Edit `cv/CV-Alexis-Rodriguez.html`, open it in Chrome or Edge → Ctrl+P → Save as PDF
(A4, default margins, no headers/footers) → save as `assets/CV-Alexis-Rodriguez.pdf`.

## Cache

Browsers keep CSS/JS for a while. After changing files in `css/`, `js/` or `data/`,
raise the `?v=` number in the `<link>`/`<script>` tags of every page (currently `v=9`).

## Publishing

`main` is published by GitHub Pages. Work on a branch, check locally, then merge into `main`.
