"""Prepare the web map layers for projects/earth-observation from the GEE exports.

Run with the Python that ships with QGIS (it has GDAL and NumPy):
    "C:\\Program Files\\QGIS 3.44.15\\bin\\python-qgis-ltr.bat" analysis/earth-observation/prepare_web_layers.py <gee_exports_dir>

<gee_exports_dir> is the folder with GEE_Culebra/ and GEE_MarMenor/ (exported from the
scripts in this folder). Outputs go to site/projects/earth-observation/data/.

For each map it writes
  - clean images (no legend, frame or boundaries) reprojected to Web Mercator (EPSG:3857),
    so MapLibre can place them with their four corners;
  - value grids (8-bit grayscale PNG, value = (pixel - 128) * scale, 0 = no data) on the same grid,
    so the value under the cursor is read from the data, not from the colours;
  - <name>.json with the grid size, bounds and scale.
It also prints the control figures recomputed from the original rasters.
"""
import json, os, sys
import numpy as np
from osgeo import gdal, osr

gdal.UseExceptions()
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "site", "projects", "earth-observation", "data")
os.makedirs(OUT, exist_ok=True)
MERC = "EPSG:3857"


def warp(src, res, alg, nodata=None):
    """Reproject to Web Mercator at roughly `res` metres (on the ground at this latitude)."""
    ds = gdal.Open(src)
    # Mercator stretches distances by 1/cos(lat): keep the ground resolution
    gt = ds.GetGeoTransform()
    s = osr.SpatialReference(wkt=ds.GetProjection()); s.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    g = osr.SpatialReference(); g.ImportFromEPSG(4326); g.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    cx, cy = gt[0] + gt[1] * ds.RasterXSize / 2, gt[3] + gt[5] * ds.RasterYSize / 2
    lat = osr.CoordinateTransformation(s, g).TransformPoint(cx, cy)[1]
    r = res / np.cos(np.radians(lat))
    opts = dict(dstSRS=MERC, xRes=r, yRes=r, resampleAlg=alg, format="MEM", targetAlignedPixels=True)
    if nodata is not None:
        opts["dstNodata"] = nodata
    return gdal.Warp("", ds, **opts)


def bounds_lnglat(ds):
    gt = ds.GetGeoTransform()
    w, h = ds.RasterXSize, ds.RasterYSize
    m = osr.SpatialReference(); m.ImportFromEPSG(3857)
    g = osr.SpatialReference(); g.ImportFromEPSG(4326); g.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    t = osr.CoordinateTransformation(m, g)
    corners = [(gt[0], gt[3]), (gt[0] + w * gt[1], gt[3]), (gt[0] + w * gt[1], gt[3] + h * gt[5]), (gt[0], gt[3] + h * gt[5])]
    ll = [list(map(lambda v: round(v, 6), t.TransformPoint(x, y)[:2])) for x, y in corners]
    return ll, [gt[0], gt[3] + h * gt[5], gt[0] + w * gt[1], gt[3]]   # corners TL,TR,BR,BL ; merc bbox


def save_rgb(ds, name, mask=None):
    """RGB + the warp's alpha band (black source edges are no data, not image)."""
    arr = np.dstack([ds.GetRasterBand(i + 1).ReadAsArray() for i in range(3)]).astype(np.uint8)
    alpha = ds.GetRasterBand(4).ReadAsArray().astype(np.uint8) if ds.RasterCount >= 4 else np.where((arr.sum(axis=2) == 0), 0, 255).astype(np.uint8)
    from PIL import Image
    # QGIS's Pillow has no WebP encoder: write PNG; finish_webp.py converts it
    Image.fromarray(np.dstack([arr, alpha]), "RGBA").save(os.path.join(OUT, name.replace(".webp", ".tmp.png")), "PNG")


def save_grid(ds, name, scale, lo, hi, keep=None):
    """8-bit grid: byte = round(value / scale), stored as byte + 128; 0 = no data.
    `keep` (boolean array) limits the grid to the cells that matter; the rest is no data."""
    b = ds.GetRasterBand(1)
    a = b.ReadAsArray().astype("float64")
    nd = b.GetNoDataValue()
    bad = ~np.isfinite(a) | ((a == nd) if nd is not None else False)
    if keep is not None:
        bad |= ~keep
    q = np.clip(np.round(a / scale), -127, 127)
    q[bad] = -128
    # stored as a lossless 8-bit grayscale PNG (GitHub Pages does not compress .bin files):
    # pixel = byte + 128, so 0 is no data and value = (pixel - 128) * scale
    from PIL import Image
    Image.fromarray((q + 128).astype(np.uint8), "L").save(os.path.join(OUT, name + ".grid.png"), "PNG", optimize=True)
    ll, bbox = bounds_lnglat(ds)
    meta = {"width": ds.RasterXSize, "height": ds.RasterYSize, "coordinates": ll, "bbox3857": [round(v, 2) for v in bbox],
            "scale": scale, "offset": 128, "nodata": 0, "file": name + ".grid.png", "range": [lo, hi]}
    json.dump(meta, open(os.path.join(OUT, name + ".json"), "w"), indent=1)
    return meta


def save_classes_png(ds, name, colours):
    from PIL import Image
    a = ds.GetRasterBand(1).ReadAsArray()
    rgba = np.zeros(a.shape + (4,), np.uint8)
    for k, hexcol in colours.items():
        c = [int(hexcol[i:i + 2], 16) for i in (1, 3, 5)]
        rgba[a == k] = c + [255]
    Image.fromarray(rgba, "RGBA").save(os.path.join(OUT, name), "PNG", optimize=True)
    return bounds_lnglat(ds)[0]


report = {}

# ---------- Sierra de la Culebra ----------
C = os.path.join(SRC, "GEE_Culebra")
cls = gdal.Open(os.path.join(C, "Culebra_severidad_clases.tif")).ReadAsArray()
px_ha = 20 * 20 / 10000
counts = {int(k): int((cls == k).sum()) for k in range(0, 5)}
report["culebra_ha_by_class_20m"] = {k: round(v * px_ha) for k, v in counts.items()}
report["culebra_ha_class_2_to_4"] = round((counts[2] + counts[3] + counts[4]) * px_ha)
report["culebra_ha_class_3_to_4"] = round((counts[3] + counts[4]) * px_ha)

RES_C = 40
# 255 as no data: with 0, GDAL would shift the real class 0 to 1 to avoid a clash
k = warp(os.path.join(C, "Culebra_severidad_clases.tif"), RES_C, "near", nodata=255)
d = warp(os.path.join(C, "Culebra_dNBR.tif"), RES_C, "near", nodata=-9999)
# dNBR is kept only where a severity class was assigned (class 1-4); elsewhere the
# cursor reports "unburned or unchanged (dNBR < 0.10)" instead of a number
report["culebra_grid"] = save_grid(d, "culebra-dnbr", 0.01, -1.27, 1.27, keep=(k.ReadAsArray() >= 1) & (k.ReadAsArray() <= 4))
SEV = {1: "#fee391", 2: "#fe9929", 3: "#cc4c02", 4: "#662506"}   # YlOrBr, colour-blind safe, ordered
report["culebra_severity_coords"] = save_classes_png(k, "culebra-severity.png", SEV)
for when in ("antes", "despues"):
    r = gdal.Warp("", os.path.join(C, f"Culebra_{when}_rgb.tif"), dstSRS=MERC, xRes=k.GetGeoTransform()[1], yRes=-k.GetGeoTransform()[5],
                  outputBounds=bounds_lnglat(k)[1], resampleAlg="bilinear", srcNodata=0, dstAlpha=True, format="MEM")
    save_rgb(r, f"culebra-{'before' if when == 'antes' else 'after'}.webp")
    report[f"culebra_{when}_coords"] = bounds_lnglat(r)[0]

# ---------- Mar Menor ----------
M = os.path.join(SRC, "GEE_MarMenor")
mc = gdal.Open(os.path.join(M, "MarMenor_cambio_ndvi_clases.tif")).ReadAsArray()
vals, cnt = np.unique(mc, return_counts=True)
report["marmenor_ha_by_class_30m"] = {int(v): round(int(c) * 0.09) for v, c in zip(vals, cnt)}
ch = gdal.Open(os.path.join(M, "MarMenor_cambio_ndvi.tif")).ReadAsArray().astype("float64")
report["marmenor_ha_gain_lose_from_values_0.05"] = [round(float((ch > 0.05).sum()) * 0.09), round(float((ch < -0.05).sum()) * 0.09)]

RES_M = 30          # display
RES_M_GRID = 60     # values under the cursor (keeps each grid near 300 kB)
g30 = warp(os.path.join(M, "MarMenor_cambio_ndvi.tif"), RES_M, "near", nodata=-9999)
# change classes from the values, threshold +-0.05 (the classes raster mixes "loss" with "no data")
v = g30.GetRasterBand(1).ReadAsArray()
cl = np.full(v.shape, 255, np.uint8)
ok = np.isfinite(v) & (v != -9999)
cl[ok & (v > 0.05)] = 2; cl[ok & (v < -0.05)] = 1; cl[ok & (np.abs(v) <= 0.05)] = 0
mem = gdal.GetDriverByName("MEM").Create("", g30.RasterXSize, g30.RasterYSize, 1, gdal.GDT_Byte)
mem.SetGeoTransform(g30.GetGeoTransform()); mem.SetProjection(g30.GetProjection()); mem.GetRasterBand(1).WriteArray(cl)
report["marmenor_change_coords"] = save_classes_png(mem, "marmenor-ndvi-change.png", {1: "#a6611a", 2: "#018571"})   # BrBG ends
g = warp(os.path.join(M, "MarMenor_cambio_ndvi.tif"), RES_M_GRID, "near", nodata=-9999)
report["marmenor_change_grid"] = save_grid(g, "marmenor-ndvi-change", 0.01, -1.27, 1.27)
src_ndvi = gdal.Open(os.path.join(M, "MarMenor_ndvi_2006_2026.tif"))
for i, yr in ((1, 2006), (2, 2026)):
    one = gdal.Translate("", src_ndvi, bandList=[i], format="MEM")
    w = gdal.Warp("", one, dstSRS=MERC, xRes=g.GetGeoTransform()[1], yRes=-g.GetGeoTransform()[5], resampleAlg="near",
                  outputBounds=report["marmenor_change_grid"]["bbox3857"], format="MEM", dstNodata=-9999)
    report[f"marmenor_ndvi_{yr}_grid"] = save_grid(w, f"marmenor-ndvi-{yr}", 0.01, -1.27, 1.27)
# The RGB GeoTIFFs have the protected-area outline burned in. The package's "_limpia" JPEGs are the
# same 1732 x 1260 grid without it, so they take the GeoTIFF's transform and CRS.
CLEAN = os.path.join(SRC, "..", "assets", "img")
for yr in (2006, 2026):
    ref = gdal.Open(os.path.join(M, f"MarMenor_{yr}_rgb.tif"))
    jpg = gdal.Open(os.path.join(CLEAN, f"marmenor_{yr}_rgb_limpia.jpg"))
    assert (jpg.RasterXSize, jpg.RasterYSize) == (ref.RasterXSize, ref.RasterYSize)
    geo = gdal.Translate("", jpg, format="MEM")
    geo.SetGeoTransform(ref.GetGeoTransform()); geo.SetProjection(ref.GetProjection())
    # JPEG noise makes the empty corners almost-black: take no-data from the GeoTIFF instead
    empty = sum(ref.GetRasterBand(i + 1).ReadAsArray().astype(int) for i in range(3)) == 0
    for i in range(3):
        b_ = geo.GetRasterBand(i + 1); a_ = b_.ReadAsArray(); a_[a_ == 0] = 1; a_[empty] = 0; b_.WriteArray(a_)
    r = gdal.Warp("", geo, dstSRS=MERC, xRes=g30.GetGeoTransform()[1], yRes=-g30.GetGeoTransform()[5],
                  outputBounds=bounds_lnglat(g30)[1], resampleAlg="bilinear", srcNodata=0, dstAlpha=True, format="MEM")
    save_rgb(r, f"marmenor-{yr}.webp")
    report[f"marmenor_{yr}_coords"] = bounds_lnglat(r)[0]

for k_, v_ in report.items():
    if isinstance(v_, dict) and "width" in v_:
        v_ = {kk: v_[kk] for kk in ("width", "height", "coordinates")}
    print(k_, ":", v_)
