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
    "role": "Environmental Sciences, GIS & Ecology",
    "location": "Murcia, Spain",
    "coords": "37.98° N, 1.13° W",
    "email": "alexisrz.sci@gmail.com",
    "linkedin": "https://www.linkedin.com/in/alexisdanielrodriguez",
    "github": "",
    "cv": "assets/CV-Alexis-Rodriguez.pdf",
    "url": "https://alexisrzsci.github.io/portfolio/",
    "updated": "December 2026"
  },

  "facts": [
    { "label": "Now", "title": "Internal student", "text": "Department of Ecology and Hydrology, Universidad de Murcia; Collaboration Grant 2026–27" },
    { "label": "Award", "title": "First prize, NASA Space Apps Murcia", "text": "Ctrl + Fire: one harmonised MODIS–VIIRS fire record, November 2026" },
    { "label": "Research", "title": "Poster co-author", "text": "Beetle study, Pomona College; SCAS Annual Meeting 2026" },
    { "label": "Next", "title": "Master’s in remote sensing and GIS", "text": "Looking for a programme in remote sensing and GIS applied to the environment" }
  ],

  "projects": [
    {
      "id": "space-apps",
      "status": "published",
      "weight": "lead",
      "title": "Ctrl + Fire: one fire record from two satellite sensors",
      "kicker": "First prize, NASA Space Apps Challenge Murcia 2026",
      "url": "projects/space-apps/",
      "image": "projects/space-apps/img/atlas.webp",
      "imageAlt": "Ctrl + Fire atlas: world map of satellite fire hotspots per grid cell",
      "width": 1917, "height": 865,
      "dek": "An open tool that harmonises twenty years of NASA fire hotspots from MODIS and VIIRS, removing a false jump of four to six times at the 2012 sensor change.",
      "facts": [["My part", "Co-designed the harmonisation method; Python proof of concept"], ["Data", "NASA FIRMS, MODIS Aqua, VIIRS 375 m"]]
    },
    {
      "id": "alcantarilla",
      "status": "published",
      "weight": "standard",
      "title": "Flood exposure in Alcantarilla",
      "kicker": "Technical report, Universidad de Murcia, 2026",
      "url": "projects/alcantarilla/",
      "image": "projects/alcantarilla/img/return-periods.webp",
      "imageAlt": "Map of Alcantarilla with flood zones by return period over the urban core",
      "width": 2400, "height": 1349,
      "dek": "Population, buildings and land use in the official flood zones of a town in the Segura valley, mapped in QGIS, with planning recommendations.",
      "facts": [["Scope", "Exposure, from SNCZI flood maps; no hydraulic model"], ["Tools", "QGIS, R, Catastro, Corine"]]
    },
    {
      "id": "earth-observation",
      "status": "published",
      "weight": "standard",
      "title": "What a satellite sees of a protected area",
      "kicker": "Coursework in Google Earth Engine, 2026–27",
      "url": "projects/earth-observation/",
      "image": "projects/earth-observation/img/culebra-severity.webp",
      "imageAlt": "Burn severity of the 2022 Sierra de la Culebra fire in orange and brown over a grey satellite image",
      "width": 1999, "height": 1116,
      "dek": "Twenty years of Landsat and Sentinel-2 over the Mar Menor and the 2022 Sierra de la Culebra fire, each result checked against official data, including where the satellite misleads.",
      "facts": [["Data", "Landsat 5–9, Sentinel-2, NDVI, dNBR"], ["Tools", "Google Earth Engine, R"]]
    },
    {
      "id": "beetles",
      "status": "published",
      "weight": "standard",
      "title": "Ten years of change in beetle assemblages",
      "kicker": "Laboratory work at Pomona College, 2026",
      "url": "projects/beetles/",
      "image": "projects/beetles/img/specimen-trays.webp",
      "imageAlt": "Trays of pinned and labelled darkling beetles from the 2013 field season",
      "width": 1800, "height": 1044,
      "dek": "Sorting, pinning and family-level identification of beetles for a ten-year comparison in fragmented California sage scrub. I am a co-author of the resulting poster.",
      "facts": [["Role", "Laboratory work, Feb – May 2026"], ["Output", "Poster, SCAS Annual Meeting 2026"]]
    },
    {
      "id": "hackabloom",
      "status": "published",
      "weight": "compact",
      "title": "BloomPass: a flower passport for Cehegín",
      "kicker": "4th place at HackABloom, Cehegín, 2026",
      "url": "projects/hackabloom/",
      "image": "projects/hackabloom/img/route-1-map.webp",
      "imageAlt": "Map of the old town of Cehegín with the eleven stops of Route I",
      "width": 1600, "height": 1968,
      "dek": "A walking route, stamp by stamp, linking the flower growers, heritage and shops of Cehegín. I designed the routes and drew the map on OpenStreetMap data.",
      "facts": [["My part", "Routes, cartography, app prototype, part of the pitch"]]
    },
    {
      "id": "ecuador",
      "status": "published",
      "weight": "compact",
      "title": "Food sovereignty in Ecuador",
      "kicker": "Team project at Pitzer College, 2026",
      "url": "projects/ecuador/",
      "image": "projects/ecuador/img/andes-landscape.png",
      "imageAlt": "Terraced fields and scattered houses on Andean slopes under low cloud",
      "width": 1300, "height": 867,
      "dek": "An ArcGIS StoryMap on land, resource extraction and Indigenous food systems in Ecuador, written by a team of four. I wrote two of its chapters.",
      "facts": [["Output", "StoryMap and programme proposal"]]
    },
    {
      "id": "hermit-crab",
      "status": "published",
      "weight": "compact",
      "title": "Microplastics and hermit crab behaviour",
      "kicker": "Experiment at Scripps College, 2026",
      "url": "projects/hermit-crab/",
      "image": "projects/hermit-crab/img/study-organism.jpeg",
      "imageAlt": "A blue-banded hermit crab held between two fingers above a rocky shore",
      "width": 736, "height": 1600,
      "dek": "I analysed and presented the results of a three-treatment experiment with 21 crabs. The patterns were visible but not statistically significant, and the case study explains why.",
      "facts": [["Tools", "R, Kruskal–Wallis, Fisher, Spearman"]]
    },
    {
      "id": "fire-weather",
      "status": "published",
      "weight": "compact",
      "title": "Extreme fire weather, 1979–2024",
      "kicker": "Coursework, Universidad de Murcia, 2026",
      "url": "projects/fire-weather/",
      "image": "projects/fire-weather/img/fwi-trend-poster.webp",
      "imageAlt": "World map of the trend in extreme fire-weather days, red where they increase and blue where they decrease",
      "width": 1600, "height": 900,
      "dek": "I ran Prof. Marco Turco’s notebooks on ERA5 fire weather and read the trends: in 837 of 867 cells with a significant trend, extreme fire-weather days are increasing.",
      "facts": [["Tools", "Python, ERA5, Mann–Kendall"]]
    }
  ],

  "maps": [
    {
      "id": "alcantarilla-flood",
      "interactive": false,
      "outline": "alcantarilla",
      "featured": true,
      "title": "Flood exposure in Alcantarilla",
      "context": "Climate Change, Adaptation and Mitigation coursework, Universidad de Murcia, 2026",
      "label": "Climate Change, Adaptation and Mitigation coursework",
      "coursework": true,
      "url": "projects/alcantarilla/",
      "image": "projects/alcantarilla/img/preferential-flow.webp",
      "alt": "Map of the preferential-flow zone in Alcantarilla with urban land inside it in red, legend, scale bar, north arrow and sources",
      "width": 2400, "height": 1349,
      "summary": "People, buildings and land use in the official flood zones of Alcantarilla, from a technical report with four map plates.",
      "text": [
        "SNCZI flood zones (preferential flow, 10, 100 and 500 years) intersected with the urban core, Catastro buildings and Corine Land Cover 2018, and checked against the orthophoto.",
        "An exposure analysis: the hazard comes from the official maps and no hydraulic model was run."
      ],
      "tool": "QGIS 3.44, R",
      "analysis": "Flood exposure: overlay and selection by location",
      "area": "Alcantarilla, Región de Murcia",
      "gallery": [
        { "src": "projects/alcantarilla/img/preferential-flow.webp", "caption": "Preferential-flow zone and the urban land inside it", "width": 2400, "height": 1349 },
        { "src": "projects/alcantarilla/img/return-periods.webp", "caption": "Flood zones by return period", "width": 2400, "height": 1349 },
        { "src": "projects/alcantarilla/img/buildings-channel.webp", "caption": "Buildings along the public channel", "width": 2400, "height": 1349 },
        { "src": "projects/alcantarilla/img/land-use-t100.webp", "caption": "Land use in the 100-year flood zone", "width": 2400, "height": 1349 }
      ]
    },
    {
      "id": "culebra-fire",
      "interactive": true,
      "outline": "culebra",
      "title": "Burn severity, Sierra de la Culebra 2022",
      "context": "Protected Areas Management coursework, Universidad de Murcia, 2026–27",
      "label": "Protected Areas Management coursework",
      "coursework": true,
      "url": "projects/earth-observation/",
      "image": "projects/earth-observation/img/culebra-severity.webp",
      "alt": "Burn severity of the 2022 Sierra de la Culebra fire in yellow, orange and brown over a grey Sentinel-2 image, with protected-area boundaries",
      "width": 1999, "height": 1116,
      "summary": "dNBR burn severity from Sentinel-2: 25,741 ha of moderate or high severity, 4% from the official figure.",
      "text": [
        "Pre- and post-fire Sentinel-2 composites, Normalised Burn Ratio difference classified after Key and Benson (2006), intersected with protected areas."
      ],
      "tool": "Google Earth Engine, R",
      "analysis": "Burn severity (dNBR) and recovery against a control",
      "area": "Sierra de la Culebra, Zamora",
      "gallery": [
        { "src": "projects/earth-observation/img/culebra-severity.webp", "caption": "Burn severity over the post-fire image", "width": 1999, "height": 1116 },
        { "src": "projects/earth-observation/img/culebra-after-falsecolour.webp", "caption": "After the fire, false colour (SWIR2, NIR, red)", "width": 1999, "height": 1116 }
      ]
    },
    {
      "id": "marmenor-ndvi",
      "interactive": true,
      "outline": "marmenor",
      "title": "Twenty years of vegetation change around the Mar Menor",
      "context": "Protected Areas Management coursework, Universidad de Murcia, 2026–27",
      "label": "Protected Areas Management coursework",
      "coursework": true,
      "url": "projects/earth-observation/",
      "image": "projects/earth-observation/img/marmenor-ndvi-change.webp",
      "alt": "NDVI change map around the Mar Menor, gains in blue-green and losses in brown, protected areas outlined in yellow",
      "width": 1732, "height": 1260,
      "summary": "Harmonised Landsat NDVI, 2024–2026 against 2006–2008: about 47,300 ha gained and 27,400 ha lost vegetation.",
      "text": [
        "Landsat 5/7 harmonised to Landsat 8/9 and checked on 13,958 paired pixels; the residual error sets the ±0.05 change threshold."
      ],
      "tool": "Google Earth Engine, R",
      "analysis": "Multi-temporal NDVI change detection",
      "area": "Mar Menor and Campo de Cartagena, Región de Murcia",
      "gallery": [
        { "src": "projects/earth-observation/img/marmenor-ndvi-change.webp", "caption": "NDVI change, 2024–2026 against 2006–2008", "width": 1732, "height": 1260 },
        { "src": "projects/earth-observation/img/marmenor-2006.webp", "caption": "Summer composite, 2006", "width": 1732, "height": 1260 },
        { "src": "projects/earth-observation/img/marmenor-2026.webp", "caption": "Summer composite, 2026", "width": 1732, "height": 1260 }
      ]
    },
    {
      "id": "ctrl-fire-hotspots",
      "outline": "iberia",
      "interactive": true,
      "title": "Harmonised fire hotspots, 2002–2025",
      "context": "NASA Space Apps Challenge Murcia 2026, team project",
      "label": "NASA Space Apps Challenge Murcia 2026",
      "coursework": false,
      "url": "projects/space-apps/",
      "image": "projects/space-apps/img/ctrlfire-map-poster.webp",
      "alt": "Harmonised fire hotspots per 0.25° cell over the Iberian Peninsula in 2025, darker red where there were more",
      "width": 1600, "height": 1000,
      "summary": "Can MODIS and VIIRS fire detections be joined into one record without a jump in 2012?",
      "text": [
        "Hotspots from both sensors calibrated per country on the overlap years and tested on years left out; the team's web app serves the harmonised series."
      ],
      "tool": "Python, Go, PostgreSQL (team)",
      "analysis": "Sensor harmonisation and blind validation",
      "area": "Iberian Peninsula and the world"
    },
    {
      "id": "fire-weather-trend",
      "interactive": true,
      "title": "Trend in extreme fire-weather days, 1979–2024",
      "context": "Climate Change, Adaptation and Mitigation coursework, Universidad de Murcia, 2026",
      "label": "Climate Change, Adaptation and Mitigation coursework",
      "coursework": true,
      "url": "projects/fire-weather/",
      "image": "projects/fire-weather/img/fwi-trend-poster.webp",
      "alt": "World map of the trend in extreme fire-weather days, red where they increase and blue where they decrease",
      "width": 1600, "height": 900,
      "summary": "Where are days of extreme fire weather becoming more frequent?",
      "text": [
        "ERA5 Fire Weather Index, days above the local 95th percentile per season; Sen's slope and Mann–Kendall with false-discovery-rate control. Notebooks by Prof. Marco Turco; redrawn for this site from the same data."
      ],
      "tool": "Python",
      "analysis": "Trend analysis",
      "area": "Global"
    },
    {
      "id": "climathon",
      "outline": "region-murcia",
      "title": "Renaturalising the Río Segura",
      "context": "Climathon Murcia 2025, CETENMA",
      "label": "Climathon Murcia 2025",
      "coursework": false,
      "image": "maps/img/climathon-rio-segura.webp",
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
      "outline": "region-murcia",
      "title": "Land suitability with AHP and TOPSIS",
      "context": "GIS I coursework, Universidad de Murcia",
      "label": "GIS I coursework",
      "coursework": true,
      "image": "maps/img/gis1-land-suitability.png",
      "alt": "Region of Murcia shaded in a red-to-green suitability ramp",
      "width": 425, "height": 515,
      "summary": "A continuous suitability index from slope, distance to urban areas and land use.",
      "text": [
        "Criteria were weighted with the Analytic Hierarchy Process (AHP) and combined with TOPSIS in R to rank the relative suitability of every cell."
      ],
      "tool": "R, QGIS",
      "analysis": "Multi-criteria decision analysis",
      "area": "Región de Murcia"
    },
    {
      "id": "least-cost-route",
      "outline": "region-murcia",
      "title": "Least-cost route between Caravaca and Cartagena",
      "context": "GIS I coursework, Universidad de Murcia",
      "label": "GIS I coursework",
      "coursework": true,
      "image": "maps/img/gis1-least-cost-route.png",
      "alt": "Friction surface of the region with the computed lowest-cost corridor",
      "width": 395, "height": 440,
      "summary": "Terrain and land cover treated as a friction surface to trace the cheapest corridor across the region.",
      "text": [
        "Land-use classes were reclassified by traversal cost and combined with slope; accumulated cost and movement direction were then used to derive the route."
      ],
      "tool": "GRASS GIS, QGIS",
      "analysis": "Least-cost path",
      "area": "Región de Murcia"
    },
    {
      "id": "forest-connectivity",
      "outline": "region-murcia",
      "title": "Forest fragmentation and connectivity",
      "context": "GIS I coursework, Universidad de Murcia",
      "label": "GIS I coursework",
      "coursework": true,
      "image": "maps/img/gis1-forest-connectivity.png",
      "alt": "Forest patches of the region in dark purple scattered across a white background",
      "width": 721, "height": 562,
      "summary": "Woodland patches identified and filtered by area, linked to a terrain-cost route between Santomera and Mazarrón.",
      "text": [
        "Individual forest patches were identified and those larger than 500 ha retained; urban proximity and a terrain-cost route between Santomera and Mazarrón were then modelled."
      ],
      "tool": "GRASS GIS, QGIS",
      "analysis": "Landscape connectivity",
      "area": "Región de Murcia"
    },
    {
      "id": "recreation-centre",
      "outline": "region-murcia",
      "title": "Site selection for a recreational centre",
      "context": "GIS I coursework, Universidad de Murcia",
      "label": "GIS I coursework",
      "coursework": true,
      "image": "maps/img/gis1-recreation-centre.png",
      "alt": "Lorca, Bajo Guadalentín and Mazarrón shaded yellow, with small parcels marked in red, beside neighbouring municipalities in dark red",
      "width": 718, "height": 538,
      "summary": "Constraint-based site selection combining land use, slope, runoff, proximity to towns and minimum area.",
      "text": [
        "Parcels in Lorca, Bajo Guadalentín and Mazarrón had to meet five constraints: compatible land use, proximity to towns over 10,000 inhabitants, slope below 15%, runoff below 20% and a minimum area of 50 ha."
      ],
      "tool": "GRASS GIS, QGIS",
      "analysis": "Boolean map algebra",
      "area": "Lorca, Bajo Guadalentín and Mazarrón, Región de Murcia"
    },
    {
      "id": "gis-toolkit",
      "outline": "region-murcia",
      "title": "Spatial SQL and terrain statistics in R",
      "context": "GIS I coursework, Universidad de Murcia",
      "label": "GIS I coursework",
      "coursework": true,
      "image": "maps/img/gis1-sql-result.png",
      "alt": "Aquifers selected by a spatial query, shown in ochre with the drainage network in pink",
      "width": 745, "height": 535,
      "summary": "Spatial queries in QGIS DB Manager and a terrain-statistics workflow in RStudio.",
      "text": [
        "A SpatiaLite query (ST_Crosses) selected the aquifers crossed by drainage segments of the Segura; a separate RStudio workflow mapped the terrain raster with municipal boundaries and compared slope across land-use classes."
      ],
      "tool": "SQL (SpatiaLite), R",
      "analysis": "Spatial query and descriptive statistics",
      "area": "Segura Basin, Región de Murcia",
      "gallery": [
        { "src": "maps/img/gis1-sql-query.png", "caption": "The query in QGIS DB Manager", "width": 1218, "height": 685 },
        { "src": "maps/img/gis1-sql-result.png", "caption": "Result: aquifers crossed by the Segura drainage network", "width": 745, "height": 535 },
        { "src": "maps/img/gis1-rstudio-workflow.webp", "caption": "Terrain analysis workflow in RStudio", "width": 1253, "height": 704 },
        { "src": "maps/img/gis1-terrain-map.png", "caption": "Terrain raster with municipal boundaries", "width": 421, "height": 377 }
      ]
    }
  ],

  "experience": [
    { "when": "2026 –", "group": "Research", "title": "Internal student, Department of Ecology and Hydrology",
      "org": "Universidad de Murcia", "detail": "Collaboration Grant (Beca de Colaboración) holder, 2026–27." },
    { "when": "Nov 2026", "group": "Award", "title": "First prize, NASA Space Apps Challenge Murcia",
      "org": "Team Paparajote Lunar, Fundación Innspire",
      "detail": "Ctrl + Fire, a harmonised MODIS–VIIRS fire record; I co-designed the harmonisation method.",
      "link": { "href": "projects/space-apps/", "label": "Case study" } },
    { "when": "Nov 2026", "group": "Competition", "title": "HackABloom, 4th place",
      "org": "Cehegín, Región de Murcia",
      "detail": "BloomPass, a flower passport and walking routes; I designed the routes and the map.",
      "link": { "href": "projects/hackabloom/", "label": "Case study" } },
    { "when": "2026 – 27", "group": "Education", "title": "Undergraduate thesis (TFG)",
      "org": "Universidad de Murcia", "detail": "" },
    { "when": "Apr 2026", "group": "Output", "title": "Conference poster, SCAS Annual Meeting",
      "org": "Southern California Academy of Sciences; Chapman University, Orange, CA",
      "detail": "Co-author: “10 Year Assessment of Changes in Beetle Assemblages at the Robert J. Bernard Field Station”." },
    { "when": "Feb – May 2026", "group": "Research", "title": "Laboratory work, beetle study",
      "org": "Seaver Laboratory, Pomona College, Claremont, California",
      "detail": "Sorted, pinned and identified beetles to family for a ten-year study of samples from the Robert J. Bernard Field Station.",
      "link": { "href": "projects/beetles/", "label": "Case study" } },
    { "when": "Spring 2026", "group": "Education", "title": "Exchange semester, Pitzer College (ISEP)",
      "org": "The Claremont Colleges, California",
      "detail": "Marine Ecology, Insect Community Ecology and Tropical Ecology." },
    { "when": "2024 – 26", "group": "Research", "title": "Internal student, Department of Zoology and Physical Anthropology",
      "org": "Universidad de Murcia, Sept 2024 – June 2026",
      "detail": "Counted and measured fish from photographs in ImageJ; photographic inventory." },
    { "when": "2025", "group": "Competition", "title": "Climathon Murcia",
      "org": "CETENMA",
      "detail": "Multi-criteria analysis in QGIS to locate stretches of the Río Segura suitable for renaturalisation.",
      "link": { "href": "maps/#climathon", "label": "Map" } },
    { "when": "2023 – 27", "group": "Education", "title": "BSc Environmental Sciences",
      "org": "Universidad de Murcia, Faculty of Biology",
      "detail": "Final year, GPA 8.23/10. GIS I and II, Population and Community Ecology, Environmental Impact Assessment; currently Environmental Remote Sensing and Climate Change: Adaptation and Mitigation." }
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
      { "name": "II BAS Workshop", "text": "Biology, Water and Sustainability, 26.25 h" },
      { "name": "CONAMA 2024", "text": "National Environment Congress, Madrid" },
      { "name": "ECODAY: Circula y Emprende", "text": "CETENMA, 2025" },
      { "name": "Environmental education on the Río Mula", "text": "16 h" }
    ]}
  ]
};
