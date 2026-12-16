"""Web layers for projects/fire-weather from the course data of practical 2.2
(Climate Change, Adaptation and Mitigation, Universidad de Murcia; notebook by the course
instructor, Prof. Marco Turco). This script repeats the notebook's own calculations; it does
not change the method.

Input:  fwi-era5-days-above-pctl95_Mar-Feb-1979-2024-25.nc (ERA5, provided for the practical)
Run:    python analysis/fire-weather/prepare_fwi.py <path to the .nc>   (needs numpy, scipy, h5py, Pillow)
Output: site/projects/fire-weather/data/
  fwi-days.grid.png   one row block per season: days with FWI above the local 95th percentile
                      pixel = days + 1 (0 = no data), 144 x 73 per season, seasons stacked top to bottom
  fwi-trend.grid.png  Sen's slope, days per decade: pixel = round(slope * 10) + 128 (0 = no data)
  fwi-signif.grid.png 1 where the Mann-Kendall p-value is < 0.05 after FDR (Benjamini-Hochberg), else 0
  fwi.json            grid, seasons, scales and the control figures
"""
import json, os, sys
import h5py
import numpy as np
import pandas as pd
from PIL import Image
from scipy import stats

NC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "site", "projects", "fire-weather", "data")
os.makedirs(OUT, exist_ok=True)

with h5py.File(NC, "r") as f:                      # as in the notebook
    fwi = f["fwinx"][:]
    lat = f["lat"][:]
    lon = f["lon"][:]
    t = f["time"][:]
years = (pd.to_datetime("1979-01-01") + pd.to_timedelta(t, unit="D")).year.to_numpy()

# --- notebook section 3: area-weighted global mean ---
w = np.cos(np.deg2rad(lat))[None, :, None]
ok = np.isfinite(fwi)
fwi_global = np.nansum(fwi * w, axis=(1, 2)) / np.sum(ok * w, axis=(1, 2))
global_slope = stats.theilslopes(fwi_global, years).slope * 10
global_p = stats.kendalltau(years, fwi_global).pvalue

# --- notebook section 5: Sen's slope per cell, classic Mann-Kendall, FDR ---
mask = (np.isfinite(fwi).sum(axis=0) >= 35) & (lat[:, None] > -60)
trend = np.full(mask.shape, np.nan)
p = np.full(mask.shape, np.nan)
for i, j in np.argwhere(mask):
    s = fwi[:, i, j]; v = np.isfinite(s)
    trend[i, j] = stats.theilslopes(s[v], years[v]).slope * 10
    p[i, j] = stats.kendalltau(years[v], s[v]).pvalue

def fdr(pv):
    out = np.full_like(pv, np.nan, dtype=float); v = np.isfinite(pv); x = pv[v]
    o = np.argsort(x); s = x[o]; m = len(s)
    q = np.minimum.accumulate((s * m / np.arange(1, m + 1))[::-1])[::-1]
    r = np.empty(m); r[o] = np.clip(q, 0, 1); out[v] = r
    return out

q = fdr(p)
signif = (q < 0.05) & np.isfinite(trend)

# --- encode (rows north to south, as in the file if lat decreases) ---
flip = lat[0] < lat[-1]
def ns(a): return a[::-1] if flip else a
days = np.where(np.isfinite(fwi), np.round(fwi) + 1, 0)
assert days.max() <= 255, days.max()
Image.fromarray(np.concatenate([ns(days[k]) for k in range(len(years))]).astype(np.uint8), "L").save(os.path.join(OUT, "fwi-days.grid.png"), optimize=True)
tq = np.where(np.isfinite(trend), np.clip(np.round(trend * 10), -127, 127) + 128, 0)
Image.fromarray(ns(tq).astype(np.uint8), "L").save(os.path.join(OUT, "fwi-trend.grid.png"), optimize=True)
Image.fromarray(ns(signif).astype(np.uint8), "L").save(os.path.join(OUT, "fwi-signif.grid.png"), optimize=True)

lats = ns(lat)
meta = {
    "source": "ERA5 (ECMWF / Copernicus Climate Change Service), days per season (March-February) with FWI above the local 95th percentile; file provided for practical 2.2",
    "width": len(lon), "height": len(lat),
    "lon0": float(lon[0]), "dlon": float(lon[1] - lon[0]), "lat0": float(lats[0]), "dlat": float(lats[1] - lats[0]),
    "seasons": [int(y) for y in years],
    "days": {"file": "fwi-days.grid.png", "offset": 1, "nodata": 0},
    "trend": {"file": "fwi-trend.grid.png", "scale": 0.1, "offset": 128, "nodata": 0, "units": "days per decade"},
    "signif": {"file": "fwi-signif.grid.png", "test": "classic Mann-Kendall, FDR (Benjamini-Hochberg) q < 0.05"},
    "control": {
        "global_mean_days_per_season": round(float(fwi_global.mean()), 2),
        "global_sen_slope_days_per_decade": round(float(global_slope), 2),
        "global_mann_kendall_p": float(f"{global_p:.3g}"),
        "cells_analysed": int(mask.sum()), "cells_significant": int(signif.sum()),
        "cells_significant_increase": int((signif & (trend > 0)).sum()),
    },
}
json.dump(meta, open(os.path.join(OUT, "fwi.json"), "w"), indent=1)
print(json.dumps(meta["control"], indent=1), "max days", float(np.nanmax(fwi)), "trend range", float(np.nanmin(trend)), float(np.nanmax(trend)))
