"""Fetch the site fonts (OFL, Google Fonts repository) as static TTF instances for R and Python charts.

    python analysis/_shared/get_fonts.py

Writes analysis/_shared/fonts/*.ttf (ignored by git): the web uses woff2 subsets in
site/shared/fonts, but ragg and matplotlib need full static TTF files.
Needs: pip install fonttools
"""
import io
import os
import urllib.request

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = os.path.join(os.path.dirname(__file__), "fonts")
BASE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
# file name -> (variable font in the Google Fonts repo, axis values of the static instance)
FONTS = {
    "Anybody-Condensed-ExtraBold.ttf": ("anybody/Anybody%5Bwdth,wght%5D.ttf", {"wdth": 62, "wght": 800}, "Portfolio Display", "Regular"),
    "Literata-Regular.ttf": ("literata/Literata%5Bopsz,wght%5D.ttf", {"opsz": 12, "wght": 400}, "Portfolio Text", "Regular"),
    "Literata-SemiBold.ttf": ("literata/Literata%5Bopsz,wght%5D.ttf", {"opsz": 12, "wght": 600}, "Portfolio Text", "Bold"),
}


def rename(font, family, style):
    """Give each static instance a plain family/style name so R and matplotlib find it by family."""
    name = font["name"]
    for rec_id in (16, 17, 21, 22, 25):
        name.removeNames(nameID=rec_id)
    name.setName(family, 1, 3, 1, 0x409)
    name.setName(style, 2, 3, 1, 0x409)
    name.setName(f"{family} {style}", 4, 3, 1, 0x409)
    name.setName(f"{family.replace(' ', '')}-{style}", 6, 3, 1, 0x409)
    font["OS/2"].usWeightClass = 700 if style == "Bold" else 400
    font["OS/2"].fsSelection = (font["OS/2"].fsSelection & ~0b1100001) | (0b100000 if style == "Bold" else 0b1000000)
    font["head"].macStyle = 1 if style == "Bold" else 0


def main():
    os.makedirs(OUT, exist_ok=True)
    cache = {}
    for name, (path, axes, family, style) in FONTS.items():
        if path not in cache:
            with urllib.request.urlopen(BASE + path) as r:
                cache[path] = r.read()
        font = TTFont(io.BytesIO(cache[path]))
        static = instancer.instantiateVariableFont(font, axes)
        for tag in ("STAT", "fvar", "avar"):
            if tag in static:
                del static[tag]
        rename(static, family, style)
        static.save(os.path.join(OUT, name))
        print(name)


if __name__ == "__main__":
    main()
