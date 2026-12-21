"""Convert the chart PNGs written by figures.R to WebP in the page's img folder.
    python analysis/earth-observation/charts_webp.py <out-dir-of-figures.R>
"""
import glob, os, sys
from PIL import Image

IMG = os.path.join(os.path.dirname(__file__), "..", "..", "site", "projects", "earth-observation", "img")
for f in sorted(glob.glob(os.path.join(sys.argv[1], "chart-*.png"))):
    name = os.path.basename(f).replace(".png", ".webp")
    im = Image.open(f).convert("RGB")
    im.save(os.path.join(IMG, name), "WEBP", quality=82, method=6)
    print(name, im.size)
