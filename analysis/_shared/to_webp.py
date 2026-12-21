"""Convert chart PNGs to WebP in a page's img folder, keeping the pixel size.

    python analysis/_shared/to_webp.py <png-dir> <img-dir> [name ...]

Without names, converts every chart-*.png in <png-dir>.
"""
import glob
import os
import sys

from PIL import Image


def main():
    src, dst = sys.argv[1], sys.argv[2]
    names = sys.argv[3:]
    files = [os.path.join(src, n) for n in names] if names else sorted(glob.glob(os.path.join(src, "chart-*.png")))
    for f in files:
        out = os.path.join(dst, os.path.basename(f).replace(".png", ".webp"))
        im = Image.open(f).convert("RGB")
        im.save(out, "WEBP", quality=84, method=6)
        print(os.path.basename(out), im.size, f"{os.path.getsize(out) // 1024} KB")


if __name__ == "__main__":
    main()
