"""Still image of the overview map on site/maps/, shown before MapLibre loads and when it cannot.
Same outlines as the map (site/maps/data/areas.geojson, made by make_areas.py), Web Mercator,
same initial view as atlas.js. Land from Natural Earth 1:50m (public domain), downloaded on the
first run into analysis/maps/.cache/ (not in the repository). Larger areas are drawn first.
Usage (from the repository root):  python analysis/maps/make_poster.py
Fonts: python analysis/_shared/get_fonts.py first."""
import json
import math
import os
import urllib.request

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, "..", "..", "site", "maps")
FONT = os.path.join(HERE, "..", "_shared", "fonts", "Literata-SemiBold.ttf")
fc = json.load(open(os.path.join(SITE, "data", "areas.geojson"), encoding="utf-8"))
LAND_URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson"
CACHE = os.path.join(HERE, ".cache", "ne_50m_land.geojson")
if not os.path.exists(CACHE):
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    urllib.request.urlretrieve(LAND_URL, CACHE)
land = json.load(open(CACHE, encoding="utf-8"))

W, H = 1200, 900
x0, x1, y0, y1 = -10.5, 4.5, 35.5, 44.5          # START in atlas.js
mx = lambda lon: math.radians(lon)
my = lambda lat: math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
s = min(W / (mx(x1) - mx(x0)), H / (my(y1) - my(y0))) * 0.96
ox = (W - (mx(x1) - mx(x0)) * s) / 2
oy = (H - (my(y1) - my(y0)) * s) / 2
P = lambda c: (ox + (mx(c[0]) - mx(x0)) * s, oy + (my(y1) - my(c[1])) * s)


def rings(geom):
    polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    return [poly[0] for poly in polys]


def bbox(f):
    pts = [P(c) for r in rings(f["geometry"]) for c in r]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


feats = sorted(fc["features"], key=lambda f: -(bbox(f)[2] - bbox(f)[0]) * (bbox(f)[3] - bbox(f)[1]))
im = Image.new("RGBA", (W, H), "#DCE1DE")                 # sea
g = ImageDraw.Draw(im)
for f in land["features"]:
    for r in rings(f["geometry"]):
        if any(-25 < c[0] < 20 and 25 < c[1] < 55 for c in r):
            g.polygon([P(c) for c in r], fill="#F4F1EA")   # land
for f in feats:   # translucent fills, one layer each, so overlaps stay readable
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(layer)
    for r in rings(f["geometry"]):
        g.polygon([P(c) for c in r], fill=(29, 57, 56, 22))
    im = Image.alpha_composite(im, layer)
g = ImageDraw.Draw(im)
for f in feats:
    for r in rings(f["geometry"]):
        g.line([P(c) for c in r] + [P(r[0])], fill="#1D3938", width=3, joint="curve")

# names, placed by hand so the three outlines around Murcia do not collide
font = ImageFont.truetype(FONT, 22)
PLACE = {   # where the name goes against the outline's box
    "iberia": "top-left-inside", "culebra": "below", "region-murcia": "left",
    "alcantarilla": "right", "marmenor": "below",
}
for f in feats:
    l, t, r_, b = bbox(f)
    name = f["properties"]["name"]
    tw = g.textlength(name, font=font)
    where = PLACE.get(f["properties"]["area"], "below")
    if where == "top-left-inside": x, y = l + 12, t + 10
    elif where == "left": x, y = l - tw - 12, (t + b) / 2 - 13
    elif where == "right": x, y = r_ + 10, (t + b) / 2 - 22
    else: x, y = (l + r_) / 2 - tw / 2, b + 8
    x = min(max(8, x), W - tw - 8)
    g.text((x, y), name, font=font, fill="#26312E", stroke_width=3, stroke_fill="#F4F1EA")

out = os.path.join(SITE, "img", "overview-poster.webp")
im.convert("RGB").save(out, quality=84, method=6)
print(out, os.path.getsize(out) // 1024, "KB")
