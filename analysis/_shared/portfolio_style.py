"""The site's chart style for matplotlib, matching analysis/_shared/theme_portfolio.R.

    import sys; sys.path.insert(0, "analysis/_shared")
    from portfolio_style import use_portfolio_style, PF, finish
    use_portfolio_style()
    fig, ax = plt.subplots(figsize=(9, 5), dpi=200)
    ...
    finish(fig, ax, "Title that states the conclusion", "What is measured, where, when", "Source: ...")

Colours are those of site/shared/css/tokens.css. Fonts: Anybody (condensed, extra bold) for the title only,
Literata for everything else; run  python analysis/_shared/get_fonts.py  once first.
Rules: English text; the title states the conclusion; source at the bottom; no grid the reader does not
need; label series on the chart instead of using a legend.
"""
import os

import matplotlib as mpl
from matplotlib import font_manager

PF = {
    "bg": "#F7F4ED", "surface": "#EEE9DF", "primary": "#1D3938", "text": "#26312E",
    "muted": "#55645C", "accent": "#A14F35", "secondary": "#718479", "border": "#D9D7CB",
}
FONTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts")
DISPLAY, TEXT = "Portfolio Display", "Portfolio Text"


def use_portfolio_style(base_size=11):
    for f in os.listdir(FONTS):
        if f.endswith(".ttf"):
            font_manager.fontManager.addfont(os.path.join(FONTS, f))
    mpl.rcParams.update({
        "font.family": TEXT, "font.size": base_size,
        "figure.facecolor": PF["bg"], "axes.facecolor": PF["bg"], "savefig.facecolor": PF["bg"],
        "text.color": PF["text"], "axes.labelcolor": PF["muted"],
        "xtick.color": PF["muted"], "ytick.color": PF["muted"],
        "xtick.major.size": 0, "ytick.major.size": 0,
        "axes.spines.top": False, "axes.spines.right": False,
        "axes.spines.left": False, "axes.spines.bottom": False,
        "axes.grid": True, "axes.grid.axis": "y", "grid.color": PF["border"], "grid.linewidth": 0.6,
        "axes.axisbelow": True, "legend.frameon": False,
        "axes.prop_cycle": mpl.cycler(color=[PF["primary"], PF["accent"], PF["secondary"]]),
    })


def finish(fig, ax, title, subtitle=None, source=None, base_size=11):
    """Title (conclusion), subtitle and source, aligned to the left edge of the figure."""
    fig.subplots_adjust(top=0.80 if subtitle else 0.86, bottom=0.14, left=0.08, right=0.97)
    fig.text(0.03, 0.95, title, family=DISPLAY, size=base_size * 1.9, color=PF["primary"], va="top")
    if subtitle:
        fig.text(0.03, 0.875, subtitle, size=base_size * 0.95, color=PF["muted"], va="top")
    if source:
        fig.text(0.03, 0.03, source, size=base_size * 0.72, color=PF["muted"], va="bottom")
