"""Still image of the FWI trend map for the page before MapLibre loads; same colours as map.js.
Web Mercator, 60° S to 85° N, no basemap. Usage: python make_poster.py"""
import json, math, os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site", "projects", "fire-weather")
m = json.load(open(os.path.join(D, "data", "fwi.json")))
tr = np.array(Image.open(os.path.join(D, "data", m["trend"]["file"])))
W, H = 1600, 900
TREND = [(-4, "#2166ac"), (-2, "#67a9cf"), (-0.5, "#d1e5f0"), (0.5, "#f7f7f7"), (2, "#fddbc7"), (4, "#ef8a62"), (1e9, "#b2182b")]
hexrgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
my = lambda lat: math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
yN, yS = my(85), my(-60)
img = np.zeros((H, W, 3), np.uint8); img[:] = hexrgb("#EEE9DF")
for py in range(H):
    y = yN - (py + .5) / H * (yN - yS)
    lat = math.degrees(2 * math.atan(math.exp(y)) - math.pi / 2)
    row = round((lat - m["lat0"]) / m["dlat"])
    for px in range(W):
        lon = -180 + (px + .5) / W * 360
        col = round((lon - m["lon0"]) / m["dlon"]) % m["width"]
        p = tr[row, col]
        if p:
            v = (int(p) - 128) * 0.1
            img[py, px] = hexrgb(next(c for t, c in TREND if v < t))
Image.fromarray(img).save(os.path.join(D, "img", "fwi-trend-poster.webp"), quality=82)
print("ok")
