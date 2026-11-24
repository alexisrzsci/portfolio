# Portfolio audit — November 2026

Read as a member of an admissions committee with three minutes per candidate
(Copernicus Master in Digital Earth, research contracts, GIS/EO internships).

## Findings on the previous version

### Critical

1. **Coursework dominated the evidence.** Six of the nine work items were GIS I class exercises,
   shown first and at the largest size, with a "Coursework" badge on each card. The strongest
   evidence (research assistant, co-authored poster, internal student) came lower down.
   → Case studies now lead. Coursework is grouped once, labelled once and shown as a compact list.
2. **The maps cannot carry the weight they were given.** The exports are 395–804 px wide, with
   no legend, scale, north arrow, CRS or data credits. Two are screenshots of software interfaces.
   → Maps are shown at their real size on a neutral mat, not enlarged. New exports are requested.
3. **The "interactive map" was decorative.** It plotted approximate, invented study-area points.
   A committee would read that as padding. → Removed. The Leaflet/GeoJSON component stays in the
   code, ready for a real layer (e.g. Alcantarilla).
4. **The three projects that show initiative were missing:** NASA Space Apps (award), HackABloom
   (4th place) and the Alcantarilla flood analysis. → Prepared as hidden drafts; materials requested.

### Important

5. **Template look.** Uppercase eyebrows, beige cards, pill badges ("Current", "Awarded"),
   numbered labels and a floating dot index on the home page are recognisable AI-template patterns.
   → New editorial identity (see below); badges and decorative numbering removed.
6. **Repetition.** The same facts appeared in the bio, the status card, the quick facts, the
   timeline and the volunteering section. → Each section now adds something new: hero (who and why),
   fact strip (four verifiable facts), case studies (how), timeline (when), side lists (the rest).
7. **Unclear personal contribution.** Ecuador listed "GIS, geographic analysis" without saying what
   Alexis did. → Now the two chapters he wrote are named; GIS claims removed where unsupported.
8. **Inconsistencies:** "SIG I" (Spanish) on the site vs "GIS I" in the CV; Python listed without
   level in places; dates and labels differing between CV and site. → Aligned with the CV.
9. **Editor bug:** saving a project from the form deleted every field not shown in the form
   (image sizes, facts…). → Fixed; the form now edits a copy of the full item.
10. **Header not sticky** because it was rendered inside a placeholder div. → Fixed.

### Minor

11. Images without width/height (layout shifts while loading). → Added everywhere.
12. No skip link, menu without `aria-expanded`, lightbox not reachable by keyboard, tabs without
    ARIA roles. → All fixed.
13. Labels at 9.5–10.5 px. → Minimum 13 px for metadata, 17 px for body text.
14. Flat `assets/` folder with Spanish/English mixed names. → Organised by function and project.
15. No `robots.txt`, `sitemap.xml`, canonical URLs or structured data. → Added.

## Kept

The honest treatment of the hermit-crab result (p = 0.057, nominal concentrations); the beetle
study's clear split between Alexis's work and the team's; the page editor; stable page URLs;
the CV PDF path (already sent in applications).

## Architecture

Static HTML + CSS + vanilla JS, no framework: the site is five pages with no shared state, and
GitHub Pages serves it directly. A framework would add a build step without solving a real problem.

- `data/portfolio.js` — the only place for shared content.
- `css/tokens.css` — the only place for colours, type and spacing.
- `js/site.js` — renders shared parts; `js/editor.js` — optional editing.
- `scripts/check-site.mjs` — reproducible checks (`npm run check`).

## Design

*Contemporary scientific editorial*: an atlas page layout crossed with an independent magazine.
Asymmetric 12-column grid, section labels set against a rule, maps presented as numbered plates on
a mat, figures with numbered captions, technical metadata in IBM Plex Mono. Petrol and ivory dominate;
terracotta marks kickers and links only. No gradients, glass, rounded cards, icons or animations.

## Five questions a committee could ask

1. Most of your GIS work is coursework. What spatial analysis have you designed yourself, with what
   data and what question?
2. Have you worked with satellite imagery yet (Sentinel-2, Landsat), and what did you do with it?
3. At NASA Space Apps, what exactly did your team build, what did you personally do, and what was
   the award?
4. In the beetle study, how did your specimen work shape the analysis, and what would you do
   differently in the next survey?
5. Your hermit-crab result was not significant with n = 7. How would you design the experiment
   to answer the question properly?
