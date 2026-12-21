"""Smaller copies of large page images for srcset: <name>.thumb.webp, 1100 px wide.

    python analysis/_shared/thumbs.py site/projects/alcantarilla/img/buildings-channel.webp [...]

The page then uses  srcset="img/x.thumb.webp 1100w, img/x.webp 2400w"  and  data-full="img/x.webp",
so phones download the small copy and the lightbox still opens the full image.
"""
import os
import sys

from PIL import Image

WIDTH = 1100

for path in sys.argv[1:]:
    im = Image.open(path)
    w, h = im.size
    out = path.replace(".webp", ".thumb.webp")
    im.resize((WIDTH, round(h * WIDTH / w)), Image.LANCZOS).save(out, quality=82, method=6)
    print(out, f"{os.path.getsize(out) // 1024} KB")
