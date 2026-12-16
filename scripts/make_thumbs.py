"""Home-page images: <name>.thumb.webp (1100 px wide at most) for the large ones and
<name>.mini.webp (176 px) for every map in the home list, next to the originals.
Case pages keep the full images. Run after changing an image used on the home page:
    python scripts/make_thumbs.py            (needs Pillow with WebP)"""
import os, re
from PIL import Image
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
SRC = [  # large images shown on the home page or near the top of a page
    "projects/alcantarilla/img/return-periods.webp",
    "projects/alcantarilla/img/preferential-flow.webp",
    "projects/earth-observation/img/culebra-severity.webp",
    "projects/beetles/img/specimen-trays.webp",
    "projects/hackabloom/img/route-1-map.webp",
    "projects/ecuador/img/andes-landscape.png",
    "projects/earth-observation/img/marmenor-ndvi-change.webp",
    "projects/earth-observation/img/murcia-ndvi-2026.webp",
    "projects/earth-observation/img/timelapse-poster.webp",
]
import json, subprocess
# minis (176 px wide, shown at 88 px) for every map in content/portfolio.js
js = io_text = open(os.path.join(SITE, "content", "portfolio.js"), encoding="utf-8").read()
MAPS = re.findall(r'"image": "([^"]+)"', js[js.index('"maps"'):js.index('"experience"')])
for rel in MAPS:
    im = Image.open(os.path.join(SITE, rel)); im.load()
    im = im.resize((176, round(im.height * 176 / im.width)), Image.LANCZOS)
    out = re.sub(r"(\.thumb)?\.(webp|png|jpe?g)$", ".mini.webp", rel)
    im.convert("RGB").save(os.path.join(SITE, out), quality=80, method=6)
    # strip on the maps page: 640 px tall at most (shown at 320 px), never enlarged
    im = Image.open(os.path.join(SITE, rel)); im.load()
    if im.height > 640: im = im.resize((round(im.width * 640 / im.height), 640), Image.LANCZOS)
    out = re.sub(r"(\.thumb)?\.(webp|png|jpe?g)$", ".strip.webp", rel)
    im.convert("RGB").save(os.path.join(SITE, out), quality=76, method=6)
for rel in SRC:
    im = Image.open(os.path.join(SITE, rel)); im.load()
    if im.width > 1100: im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
    out = re.sub(r"\.(webp|png|jpe?g)$", ".thumb.webp", rel)
    im.convert("RGB").save(os.path.join(SITE, out), quality=74, method=6)
    print(out, im.size, os.path.getsize(os.path.join(SITE, out)) // 1024, "KB")
