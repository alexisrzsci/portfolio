/* Ctrl + Fire: harmonised hotspots per 0.25° cell and year, 2002–2025.
   Data: a dated snapshot of the team's /api/map (analysis/space-apps/fetch_snapshot.mjs).
   2D: one coloured cell per square. 3D ("Explore in 3D"): the same cells as columns whose
   height is proportional to the square root of the hotspots, so a few very large cells do not
   flatten all the rest. Values under the cursor come from the data, never from the colours. */
(function () {
    "use strict";
    var W = window.WebMap;
    var BOX = [[-9.6, 35.8], [3.5, 44.0]];
    var STEPS = [[1, "#ffffcc"], [8, "#fed976"], [24, "#feb24c"], [65, "#fd8d3c"], [120, "#f03b20"], [350, "#bd0026"]];
    var METRES_PER_SQRT = 4000;   // column height = 4 km × √hotspots (2,133 hotspots → 185 km)
    var data = null, year = 2025;

    function geojson(d) {
        var h = d.resolution / 2, feats = [];
        d.cells.forEach(function (c, i) {
            var p = {};
            d.years.forEach(function (y, k) { p["y" + y] = c[2][k]; });
            feats.push({ type: "Feature", id: i, properties: p, geometry: { type: "Polygon", coordinates: [[
                [c[1] - h, c[0] - h], [c[1] + h, c[0] - h], [c[1] + h, c[0] + h], [c[1] - h, c[0] + h], [c[1] - h, c[0] - h]]] } });
        });
        return { type: "FeatureCollection", features: feats };
    }
    function colour(y) {
        var e = ["step", ["get", "y" + y], "rgba(0,0,0,0)"];
        STEPS.forEach(function (s) { e.push(s[0], s[1]); });
        return e;
    }
    function nf(n) { return Math.round(n).toLocaleString("en-GB"); }
    function hovered(normal, hot) { return ["case", ["boolean", ["feature-state", "hover"], false], hot, normal]; }

    W.define("ctrlfire", {
        label: "Map of fire hotspots per cell in the Iberian Peninsula, one year at a time from 2002 to 2025",
        bounds: BOX,
        maxBounds: [[-16, 32], [10, 48]],
        minZoom: 4, maxZoom: 9,
        attribution: "Fire data: NASA FIRMS",
        explore3d: {
            pitch: 52, bearing: -18,
            note: "Column height is proportional to the square root of the hotspots, so the largest cells do not hide the rest.",
            toggle: function (on, map) {
                map.setLayoutProperty("cells-3d", "visibility", on ? "visible" : "none");
                map.setPaintProperty("cells", "fill-opacity", on ? 0 : 0.85);
                map.setLayoutProperty("cells-hover", "visibility", on ? "none" : "visible");
            },
        },
        setup: function (map, ctx) {
            var fig = ctx.fig, slider = fig.querySelector("#cf-year"), out = fig.querySelector('output[for="cf-year"]');
            var total = fig.querySelector("[data-cf-total]"), play = fig.querySelector("[data-cf-play]"), timer = null;
            return fetch("data/iberia-hotspots-yearly.json").then(function (r) { return r.json(); }).then(function (d) {
                data = d;
                map.addSource("cells", { type: "geojson", data: geojson(d) });
                map.addLayer({ id: "cells", type: "fill", source: "cells", paint: { "fill-color": colour(year), "fill-opacity": 0.85 } }, ctx.beforeLabels);
                map.addLayer({ id: "cells-hover", type: "line", source: "cells", paint: { "line-color": "#26312E", "line-width": ["case", ["boolean", ["feature-state", "hover"], false], 1.5, 0] } });
                /* the columns, hidden until "Explore in 3D"; place names stay above them */
                map.addLayer({
                    id: "cells-3d", type: "fill-extrusion", source: "cells",
                    layout: { visibility: "none" },
                    paint: {
                        "fill-extrusion-color": hovered(colour(year), "#26312E"),
                        "fill-extrusion-height": ["*", METRES_PER_SQRT, ["sqrt", ["get", "y" + year]]],
                        "fill-extrusion-height-transition": { duration: ctx.reducedMotion ? 0 : 600, delay: 0 },
                        "fill-extrusion-opacity": 0.92,
                        "fill-extrusion-vertical-gradient": true,
                    },
                    filter: [">", ["get", "y" + year], 0],
                }, ctx.beforeLabels);
                function set(y) {
                    year = +y; slider.value = y; out.textContent = y;
                    total.textContent = nf(d.totals[d.years.indexOf(year)]);
                    map.setPaintProperty("cells", "fill-color", colour(year));
                    map.setPaintProperty("cells-3d", "fill-extrusion-color", hovered(colour(year), "#26312E"));
                    map.setPaintProperty("cells-3d", "fill-extrusion-height", ["*", METRES_PER_SQRT, ["sqrt", ["get", "y" + year]]]);
                    map.setFilter("cells-3d", [">", ["get", "y" + year], 0]);
                    ctx.refresh();
                }
                slider.addEventListener("input", function () { set(slider.value); });
                function stop() { clearInterval(timer); timer = null; play.textContent = "Play"; play.setAttribute("aria-pressed", "false"); }
                play.addEventListener("click", function () {
                    if (timer) return stop();
                    if (year >= d.years[d.years.length - 1]) set(d.years[0]);
                    play.textContent = "Pause"; play.setAttribute("aria-pressed", "true");
                    timer = setInterval(function () {
                        if (year >= d.years[d.years.length - 1]) return stop();
                        set(year + 1);
                    }, 900);
                });
                slider.addEventListener("pointerdown", function () { if (timer) stop(); });
                set(year);
            });
        },
        readout: function (ll, ctx) {
            if (!data) return "Loading values…";
            var map = ctx.map, h = data.resolution / 2, best = null;
            /* in 3D the cursor may be on the side of a column: take the column it hits */
            if (ctx.is3d && ctx.point) {
                var hit = map.queryRenderedFeatures(ctx.point, { layers: ["cells-3d"] });
                if (hit.length) best = hit[0].id;
            }
            if (best == null) {
                for (var i = 0; i < data.cells.length; i++) {
                    var c0 = data.cells[i];
                    if (Math.abs(c0[0] - ll.lat) <= h && Math.abs(c0[1] - ll.lng) <= h) { best = i; break; }
                }
            }
            if (ctx.hover != null) map.setFeatureState({ source: "cells", id: ctx.hover }, { hover: false });
            ctx.hover = best;
            if (best == null) {
                if (ll.lng < BOX[0][0] || ll.lng > BOX[1][0] || ll.lat < BOX[0][1] || ll.lat > BOX[1][1]) return null;
                var here = '<span class="mono">' + ll.lat.toFixed(2) + "° N, " + Math.abs(ll.lng).toFixed(2) + (ll.lng < 0 ? "° W" : "° E") + "</span>: ";
                return here + "No hotspots in " + year + " in this cell.";
            }
            map.setFeatureState({ source: "cells", id: best }, { hover: true });
            var c = data.cells[best], v = c[2][data.years.indexOf(year)];
            /* the readout names the cell centre, so it matches the column that is highlighted */
            var where = '<span class="mono">' + c[0].toFixed(2) + "° N, " + Math.abs(c[1]).toFixed(2) + (c[1] < 0 ? "° W" : "° E") + "</span>: ";
            var peak = 0, py = data.years[0];
            c[2].forEach(function (x, k) { if (x > peak) { peak = x; py = data.years[k]; } });
            return where + "<b>" + nf(v) + "</b> hotspots in " + year + "; highest year for this cell: " + py + " (<b>" + nf(peak) + "</b>)";
        },
        readoutEmpty: "Outside the area of the snapshot.",
    });
})();
