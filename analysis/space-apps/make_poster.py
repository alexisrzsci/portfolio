"""Still image of the Ctrl + Fire map (2025) for the page before MapLibre loads.
Drawn from the same snapshot in Web Mercator; no basemap. Usage: python make_poster.py"""
import json, math, os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, "..", "..", "site", "projects", "space-apps")
d = json.load(open(os.path.join(SITE, "data", "iberia-hotspots-yearly.json"), encoding="utf-8"))
W, H = 1600, 1000
x0, x1, y0, y1 = -9.6, 3.5, 35.8, 44.0
# Web Mercator in radians on both axes (x = longitude in radians, y = ln tan(π/4 + φ/2))
mx = lambda lon: math.radians(lon)
my = lambda lat: math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
# fit the box, centred
sx = W / (mx(x1) - mx(x0)); sy = H / (my(y1) - my(y0)); s = min(sx, sy)
ox = (W - (mx(x1) - mx(x0)) * s) / 2; oy = (H - (my(y1) - my(y0)) * s) / 2
px = lambda lon: ox + (mx(lon) - mx(x0)) * s
py = lambda lat: oy + (my(y1) - my(lat)) * s
steps = [(350, "#bd0026"), (120, "#f03b20"), (65, "#fd8d3c"), (24, "#feb24c"), (8, "#fed976"), (1, "#ffffcc")]
im = Image.new("RGB", (W, H), "#EEE9DF"); g = ImageDraw.Draw(im)
k = d["years"].index(2025); h = d["resolution"] / 2
for lat, lon, vals in d["cells"]:
    v = vals[k]
    col = next((c for t, c in steps if v >= t), None)
    if col:
        g.rectangle([px(lon - h), py(lat + h), px(lon + h), py(lat - h)], fill=col)
im.save(os.path.join(SITE, "img", "ctrlfire-map-poster.webp"), quality=82)
print("ok")
