"""Convert the *.tmp.png written by prepare_web_layers.py to WebP (needs Pillow with WebP).
    python analysis/earth-observation/finish_webp.py
"""
import glob, os
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "site", "projects", "earth-observation", "data")
MAPS = os.path.join(os.path.dirname(__file__), "..", "..", "site", "maps", "img")
for f in glob.glob(os.path.join(OUT, "*.tmp.png")) + glob.glob(os.path.join(MAPS, "*.tmp.png")):
    Image.open(f).save(f.replace(".tmp.png", ".webp"), "WEBP", quality=80, method=6)
    os.remove(f)
    print("webp", os.path.basename(f).replace(".tmp.png", ".webp"))
