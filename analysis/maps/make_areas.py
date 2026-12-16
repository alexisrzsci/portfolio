"""Outlines for the overview map on site/maps/: real study areas only.
- Region of Murcia and Alcantarilla:
  municipal boundaries from the GIS I course database (CursoSIG.sqlite, layer municipios, EPSG:25830).
- Mar Menor and Sierra de la Culebra: the extents of the Earth Engine analyses (same corners as the web layers).
- Ctrl + Fire: the bounding box of the API snapshot.
The GIS I site-selection exercise is not outlined on its own: its exact area could not be rebuilt from
the course data, so it is listed under the Region of Murcia.
Run with QGIS Python:  python-qgis-ltr.bat make_areas.py <CursoSIG.sqlite>"""
import json, os, sys
from osgeo import ogr, osr
ogr.UseExceptions()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site", "maps", "data", "areas.geojson")
ds = ogr.Open(sys.argv[1]); lay = ds.GetLayer("municipios")
wgs = osr.SpatialReference(); wgs.ImportFromEPSG(4326); wgs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
tr = osr.CoordinateTransformation(lay.GetSpatialRef(), wgs)
comarcas = set()
def union(test):
    g = None
    lay.ResetReading()
    for f in lay:
        comarcas.add(f.GetField("Comarca"))
        if test(f):
            g = f.GetGeometryRef().Clone() if g is None else g.Union(f.GetGeometryRef())
    g = g.SimplifyPreserveTopology(120); g.Transform(tr)
    return json.loads(g.ExportToJson(options=["COORDINATE_PRECISION=4"]))
def box(w, s, e, n): return {"type": "Polygon", "coordinates": [[[w, s], [e, s], [e, n], [w, n], [w, s]]]}
feats = [
    ("region-murcia", "Region of Murcia", "Region", union(lambda f: True)),
    ("alcantarilla", "Alcantarilla", "Municipality", union(lambda f: f.GetField("Nombre") == "Alcantarilla")),
    ("marmenor", "Mar Menor and Campo de Cartagena", "Extent of the analysis", box(-1.2084, 37.5395, -0.6091, 37.8906)),
    ("culebra", "Sierra de la Culebra", "Extent of the analysis", box(-6.5616, 41.7014, -5.7847, 42.0388)),
    ("iberia", "Iberian Peninsula", "Extent of the data snapshot", box(-9.6, 35.8, 3.5, 44.0)),
]
fc = {"type": "FeatureCollection", "features": [{"type": "Feature", "id": i, "properties": {"area": a, "name": n, "kind": k}, "geometry": g} for i, (a, n, k, g) in enumerate(feats)]}
json.dump(fc, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(sorted(c for c in comarcas if c), os.path.getsize(OUT))

# Still image for the page before MapLibre loads: the same outlines, Web Mercator, no basemap.
import math
from PIL import Image, ImageDraw
W_, H_ = 1200, 900
x0, x1, y0, y1 = -10.5, 4.5, 35.5, 44.5
my = lambda lat: math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
s_ = min(W_ / (x1 - x0), H_ / (my(y1) - my(y0))) * 0.98
ox = (W_ - (x1 - x0) * s_) / 2; oy = (H_ - (my(y1) - my(y0)) * s_) / 2
P = lambda c: (ox + (c[0] - x0) * s_, oy + (my(y1) - my(c[1])) * s_)
im = Image.new("RGB", (W_, H_), "#EEE9DF"); g_ = ImageDraw.Draw(im)
for f in fc["features"]:
    geom = f["geometry"]; polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    for poly in polys:
        g_.polygon([P(c) for c in poly[0]], fill="#DCE0D8", outline="#1D3938", width=3)
im.save(os.path.join(os.path.dirname(OUT), "..", "img", "overview-poster.tmp.png"))  # QGIS Pillow has no WebP: convert with finish_webp.py
