/* =========================================================
   PORTFOLIO CONTENT — single source of truth
   ---------------------------------------------------------
   Everything that appears in more than one place lives here:
   contact details, project summaries, maps, experience.
   Long-form case-study text lives in each project's .html page.

   Edit by hand, or open the site locally, press "Edit" and use
   "Download portfolio.js" to replace this file.

   projects[].status   "published" | "draft"   (drafts are never shown)
   projects[].weight   "lead" | "standard" | "compact"  (visual weight on the home page)
   maps[].coursework   true → grouped and labelled as GIS I coursework
   width / height      real pixel size of the image (prevents layout jumps)
   ========================================================= */

window.PORTFOLIO = {
  "site": {
    "name": "Alexis Daniel Rodríguez Zambrano",
    "shortName": "Alexis Rodríguez",
    "role": "Environmental Sciences · GIS & Ecology",
    "location": "Murcia, Spain",
    "coords": "37.98° N · 1.13° W",
    "email": "alexisrz.sci@gmail.com",
    "linkedin": "https://www.linkedin.com/in/alexisdanielrodriguez",
    "github": "",
    "cv": "assets/CV-Alexis-Rodriguez.pdf",
    "url": "https://alexisrzsci.github.io/portfolio/",
    "updated": "November 2026"
  },

  "facts": [
    { "label": "Now", "title": "Internal student", "text": "Department of Ecology and Hydrology, Universidad de Murcia · Collaboration Grant 2026–27" },
    { "label": "Field research", "title": "Research assistant", "text": "Robert J. Bernard Field Station, Pomona College, California · 2026" },
    { "label": "Output", "title": "Conference poster", "text": "Co-author · Southern California Academy of Sciences Annual Meeting, April 2026" },
    { "label": "Next", "title": "Copernicus Master in Digital Earth", "text": "Applying, with an interest in Earth observation for ecology" }
  ],

  "projects": [
    {
      "id": "beetles",
      "status": "published",
      "weight": "lead",
      "title": "Ten years of change in beetle assemblages",
      "kicker": "Research assistant · Bernard Field Station · 2026",
      "url": "collaborative-research.html",
      "image": "assets/img/research/beetles/specimen-trays.webp",
      "imageAlt": "Trays of pinned and labelled darkling beetles from the 2013 field season",
      "width": 1800, "height": 1044,
      "dek": "Specimen processing and family-level identification for a decadal comparison of beetles in fragmented California sage scrub. I am a co-author of the resulting poster.",
      "facts": [["Role", "Research assistant, about four months"], ["Output", "Poster, SCAS Annual Meeting 2026"]]
    },
    {
      "id": "ecuador",
      "status": "published",
      "weight": "standard",
      "title": "Food sovereignty in Ecuador",
      "kicker": "Team project · Pitzer College · 2026",
      "url": "ecuador.html",
      "image": "assets/img/research/ecuador/andes-landscape.png",
      "imageAlt": "Terraced fields and scattered houses on Andean slopes under low cloud",
      "width": 1300, "height": 867,
      "dek": "An ArcGIS StoryMap on land, resource extraction and Indigenous food systems in Ecuador, written by a team of four.",
      "facts": [["My part", "Two chapters: colonization and resource extraction; Indigenous food systems today"], ["Output", "StoryMap and programme proposal"]]
    },
    {
      "id": "hermit-crab",
      "status": "published",
      "weight": "compact",
      "title": "Microplastics and hermit crab behaviour",
      "kicker": "Experiment · Scripps College · 2026",
      "url": "hermit-crab.html",
      "image": "assets/img/research/hermit-crab/study-organism.jpeg",
      "imageAlt": "A blue-banded hermit crab held between two fingers above a rocky shore",
      "width": 736, "height": 1600,
      "dek": "I analysed and presented the results of a three-treatment experiment with 21 crabs. The patterns were visible but not statistically significant, and the case study explains why.",
      "facts": [["Role", "Results, figures and statistics"], ["Tools", "R · Kruskal–Wallis · Fisher · Spearman"]]
    },

    { "id": "space-apps", "status": "draft", "weight": "standard",
      "title": "NASA Space Apps Challenge — Paparajote Lunar",
      "note": "Waiting for: exact scope of the award, challenge statement, what was built, Alexis's role, photos. See docs/CONTENT-NEEDED.md" },
    { "id": "hackabloom", "status": "draft", "weight": "compact",
      "title": "HackABloom — Cehegín (4th place)",
      "note": "Waiting for: date, problem, proposal vs prototype, Alexis's role, photos. See docs/CONTENT-NEEDED.md" },
    { "id": "alcantarilla", "status": "draft", "weight": "standard",
      "title": "Flooding and climate change in Alcantarilla",
      "note": "Waiting for: question, data sources, QGIS operations, exported maps. See docs/CONTENT-NEEDED.md" }
  ],

  "maps": [
    {
      "id": "climathon",
      "title": "Renaturalising the Río Segura",
      "context": "Climathon Murcia 2025 · CETENMA",
      "coursework": false,
      "image": "assets/img/maps/climathon-rio-segura.webp",
      "alt": "Distance surface over the Region of Murcia in a purple-to-yellow colour ramp, with the road network overlaid",
      "width": 804, "height": 674,
      "summary": "A multi-criteria distance surface to screen stretches of the Segura river network for renaturalisation.",
      "text": [
        "The aim was to find river stretches far enough from urban centres and roads, and on workable terrain, to be candidates for renaturalisation.",
        "Distance rasters from urban centres and from the road network were combined with slope, land use and the river's drainage layers to screen candidate zones."
      ],
      "tool": "QGIS",
      "analysis": "Multi-criteria suitability",
      "area": "Segura river, Región de Murcia"
    },
    {
      "id": "land-suitability",
      "title": "Land suitability with AHP and TOPSIS",
      "context": "GIS I coursework · Universidad de Murcia",
      "coursework": true,
      "image": "assets/img/maps/gis1-land-suitability.png",
      "alt": "Region of Murcia shaded in a red-to-green suitability ramp",
      "width": 425, "height": 515,
      "summary": "A continuous suitability index from slope, distance to urban areas and land use.",
      "text": [
        "Criteria were weighted with the Analytic Hierarchy Process (AHP) and combined with TOPSIS in R to rank the relative suitability of every cell."
      ],
      "tool": "R · QGIS",
      "analysis": "Multi-criteria decision analysis",
      "area": "Región de Murcia"
    },
    {
      "id": "least-cost-route",
      "title": "Least-cost route between Caravaca and Cartagena",
      "context": "GIS I coursework · Universidad de Murcia",
      "coursework": true,
      "image": "assets/img/maps/gis1-least-cost-route.png",
      "alt": "Friction surface of the region with the computed lowest-cost corridor",
      "width": 395, "height": 440,
      "summary": "Terrain and land cover treated as a friction surface to trace the cheapest corridor across the region.",
      "text": [
        "Land-use classes were reclassified by traversal cost and combined with slope; accumulated cost and movement direction were then used to derive the route."
      ],
      "tool": "GRASS GIS · QGIS",
      "analysis": "Least-cost path",
      "area": "Región de Murcia"
    },
    {
      "id": "forest-connectivity",
      "title": "Forest fragmentation and connectivity",
      "context": "GIS I coursework · Universidad de Murcia",
      "coursework": true,
      "image": "assets/img/maps/gis1-forest-connectivity.png",
      "alt": "Forest patches of the region in dark purple scattered across a white background",
      "width": 721, "height": 562,
      "summary": "Woodland patches identified and filtered by area, linked to a terrain-cost route between Santomera and Mazarrón.",
      "text": [
        "Individual forest patches were identified and those larger than 500 ha retained; urban proximity and a terrain-cost route between Santomera and Mazarrón were then modelled."
      ],
      "tool": "GRASS GIS · QGIS",
      "analysis": "Landscape connectivity",
      "area": "Región de Murcia"
    },
    {
      "id": "recreation-centre",
      "title": "Site selection for a recreational centre",
      "context": "GIS I coursework · Universidad de Murcia",
      "coursework": true,
      "image": "assets/img/maps/gis1-recreation-centre.png",
      "alt": "Lorca, Bajo Guadalentín and Mazarrón shaded yellow, with small parcels marked in red, beside neighbouring municipalities in dark red",
      "width": 718, "height": 538,
      "summary": "Constraint-based site selection combining land use, slope, runoff, proximity to towns and minimum area.",
      "text": [
        "Parcels in Lorca, Bajo Guadalentín and Mazarrón had to meet five constraints: compatible land use, proximity to towns over 10,000 inhabitants, slope below 15%, runoff below 20% and a minimum area of 50 ha."
      ],
      "tool": "GRASS GIS · QGIS",
      "analysis": "Boolean map algebra",
      "area": "Lorca, Bajo Guadalentín, Mazarrón"
    },
    {
      "id": "gis-toolkit",
      "title": "Spatial SQL and terrain statistics in R",
      "context": "GIS I coursework · Universidad de Murcia",
      "coursework": true,
      "image": "assets/img/maps/gis1-sql-result.png",
      "alt": "Aquifers selected by a spatial query, shown in ochre with the drainage network in pink",
      "width": 745, "height": 535,
      "summary": "Spatial queries in QGIS DB Manager and a terrain-statistics workflow in RStudio.",
      "text": [
        "A SpatiaLite query (ST_Crosses) selected the aquifers crossed by drainage segments of the Segura; a separate RStudio workflow mapped the terrain raster with municipal boundaries and compared slope across land-use classes."
      ],
      "tool": "SQL (SpatiaLite) · R",
      "analysis": "Spatial query · descriptive statistics",
      "area": "Segura Basin · Región de Murcia",
      "gallery": [
        { "src": "assets/img/maps/gis1-sql-query.png", "caption": "The query in QGIS DB Manager", "width": 1218, "height": 685 },
        { "src": "assets/img/maps/gis1-sql-result.png", "caption": "Result: aquifers crossed by the Segura drainage network", "width": 745, "height": 535 },
        { "src": "assets/img/maps/gis1-rstudio-workflow.webp", "caption": "Terrain analysis workflow in RStudio", "width": 1253, "height": 704 },
        { "src": "assets/img/maps/gis1-terrain-map.png", "caption": "Terrain raster with municipal boundaries", "width": 421, "height": 377 }
      ]
    }
  ],

  "experience": [
    { "when": "2026 –", "group": "Research", "title": "Internal student, Department of Ecology and Hydrology",
      "org": "Universidad de Murcia", "detail": "Collaboration Grant (Beca de Colaboración) holder, 2026–27." },
    { "when": "2026 – 27", "group": "Education", "title": "Undergraduate thesis (TFG)",
      "org": "Universidad de Murcia", "detail": "" },
    { "when": "Apr 2026", "group": "Output", "title": "Conference poster, SCAS Annual Meeting",
      "org": "Southern California Academy of Sciences · Chapman University, Orange, CA",
      "detail": "Co-author: “10 Year Assessment of Changes in Beetle Assemblages at the Robert J. Bernard Field Station”." },
    { "when": "2026", "group": "Research", "title": "Research assistant, Robert J. Bernard Field Station",
      "org": "Pomona College, Claremont, California",
      "detail": "Specimen processing, pinning, inventory and family-level identification for a ten-year beetle study.",
      "link": { "href": "collaborative-research.html", "label": "Case study" } },
    { "when": "Spring 2026", "group": "Education", "title": "Exchange semester, Pitzer College (ISEP)",
      "org": "The Claremont Colleges, California",
      "detail": "Marine Ecology · Insect Community Ecology · Tropical Ecology." },
    { "when": "2024 – 26", "group": "Research", "title": "Internal student, Department of Zoology and Physical Anthropology",
      "org": "Universidad de Murcia · Sept 2024 – June 2026",
      "detail": "Field sampling, processing of ecological data and quantitative image analysis in ImageJ." },
    { "when": "2025", "group": "Competition", "title": "Climathon Murcia",
      "org": "CETENMA",
      "detail": "Multi-criteria analysis in QGIS to locate stretches of the Río Segura suitable for renaturalisation.",
      "link": { "href": "maps.html#climathon", "label": "Map" } },
    { "when": "2023 – 27", "group": "Education", "title": "BSc Environmental Sciences",
      "org": "Universidad de Murcia, Faculty of Biology",
      "detail": "Final year · GPA 8.23/10. GIS I and II, Population and Community Ecology, Environmental Impact Assessment; currently Environmental Remote Sensing and Climate Change: Adaptation and Mitigation." }
  ],

  "side": [
    { "title": "Skills", "items": [
      { "name": "GIS", "text": "QGIS, GRASS GIS, ArcGIS (basic), ArcGIS StoryMaps" },
      { "name": "Spatial methods", "text": "Multi-criteria analysis (AHP, TOPSIS), raster and cost-distance modelling, spatial SQL" },
      { "name": "Data", "text": "R for statistics, ImageJ, Python (beginner)" },
      { "name": "Field", "text": "Standardised transects, specimen processing and pinning, species identification" },
      { "name": "Languages", "text": "Spanish (native), English (B2, Cambridge FCE), Italian (basic)" }
    ]},
    { "title": "Volunteering & award", "items": [
      { "name": "Butterfly Monitoring Scheme", "meta": "2025 –", "text": "Standardised georeferenced transects and species identification at the Universidad de Murcia, part of the European BMS." },
      { "name": "Community Service Award", "meta": "Mar 2026", "text": "Premio al Trabajo Social (CEUM) as one of the ten most active BMS volunteers." },
      { "name": "Science outreach", "meta": "2024, 2025", "text": "Environmental education on herpetofauna and geological heritage, Semana de la Ciencia y la Tecnología (Asociación Iberozoa & UMU)." }
    ]},
    { "title": "Training", "items": [
      { "name": "EUniWell Intensive Programme", "text": "University of Florence, 3 ECTS" },
      { "name": "II BAS Workshop", "text": "Biology, Water and Sustainability, 26.25 h" },
      { "name": "CONAMA 2024", "text": "National Environment Congress, Madrid" },
      { "name": "ECODAY: Circula y Emprende", "text": "CETENMA, 2025" },
      { "name": "Environmental education on the Río Mula", "text": "16 h" }
    ]}
  ]
};
