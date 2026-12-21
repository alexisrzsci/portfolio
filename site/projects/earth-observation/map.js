/* Interactive maps of projects/earth-observation.
   Layers and value grids are made by analysis/earth-observation/prepare_web_layers.py
   from the Google Earth Engine exports. Values under the cursor come from the grids. */
(function () {
    "use strict";
    var W = window.WebMap;

    function json(url) { return fetch(url).then(function (r) { return r.json(); }); }
    function boundsOf(c) { return [[c[0][0], c[2][1]], [c[1][0], c[0][1]]]; }   // [[W,S],[E,N]]
    function pad(b, f) {
        var dx = (b[1][0] - b[0][0]) * f, dy = (b[1][1] - b[0][1]) * f;
        return [[b[0][0] - dx, b[0][1] - dy], [b[1][0] + dx, b[1][1] + dy]];
    }
    function addImage(map, ctx, id, url, coords, paint) {
        map.addSource(id, { type: "image", url: url, coordinates: coords });
        map.addLayer({ id: id, type: "raster", source: id, paint: Object.assign({ "raster-fade-duration": 0 }, paint || {}) }, ctx.beforeLabels);
    }
    function radios(fig, name, fn) {
        Array.prototype.forEach.call(fig.querySelectorAll('input[name="' + name + '"]'), function (r) {
            r.addEventListener("change", function () { if (r.checked) fn(r.value); });
        });
    }
    function range(fig, id, fn) {
        var r = fig.querySelector("#" + id), out = fig.querySelector('output[for="' + id + '"]');
        function go() { if (out) out.textContent = r.value + "%"; fn(r.value / 100); }
        r.addEventListener("input", go); go();
    }

    /* ---------- Sierra de la Culebra: before/after and burn severity ---------- */
    var C = "data/culebra-dnbr.json";
    var CULEBRA_COORDS = [[-6.561591, 42.038849], [-5.7847, 42.038849], [-5.7847, 41.701441], [-6.561591, 41.701441]];
    var CB = boundsOf(CULEBRA_COORDS);
    var SEV = [
        [0.66, "High", "#662506"],
        [0.44, "Moderate-high", "#cc4c02"],
        [0.27, "Moderate-low", "#fe9929"],
        [0.10, "Low", "#fee391"],
    ];
    var dnbr = null;

    W.define("culebra", {
        label: "Map of the Sierra de la Culebra, Zamora, with the burn severity of the June 2022 fire over a Sentinel-2 image",
        bounds: CB,
        maxBounds: pad(CB, 0.6),
        minZoom: 8, maxZoom: 14,
        attribution: "Contains modified Copernicus Sentinel data 2022",
        setup: function (map, ctx) {
            addImage(map, ctx, "after", "data/culebra-after.webp", CULEBRA_COORDS);
            addImage(map, ctx, "severity", "data/culebra-severity.png", CULEBRA_COORDS, { "raster-resampling": "nearest", "raster-opacity": 0.85 });
            /* the image before the fire is drawn left of the curtain, under the severity layer */
            var curtain = ctx.addCompare({
                url: "data/culebra-before.webp", coords: CULEBRA_COORDS, beforeId: "severity",
                labels: ["Before, May–June 2022", "After, July 2022"],
            });
            radios(ctx.fig, "culebra-image", curtain.setMode);
            range(ctx.fig, "culebra-opacity", function (o) { map.setPaintProperty("severity", "raster-opacity", o); });
            return W.loadGrid(C).then(function (g) { dnbr = g; ctx.refresh(); });
        },
        readout: function (ll) {
            if (!dnbr) return "Loading values…";
            var c = CULEBRA_COORDS;
            if (ll.lng < c[0][0] || ll.lng > c[1][0] || ll.lat < c[2][1] || ll.lat > c[0][1]) return null;
            var v = dnbr.sample(ll.lng, ll.lat);
            var where = '<span class="mono">' + ll.lat.toFixed(4) + "° N, " + Math.abs(ll.lng).toFixed(4) + "° W</span>: ";
            if (v == null) return where + "Unburned, or outside the fire perimeter (no severity class; dNBR below 0.10 inside it).";
            for (var i = 0; i < SEV.length; i++) if (v >= SEV[i][0] - 1e-9) return where + "severity <b>" + SEV[i][1] + "</b>, dNBR <b>" + v.toFixed(2) + "</b>";
            return where + "dNBR <b>" + v.toFixed(2) + "</b>";
        },
        readoutEmpty: "Outside the analysed area.",
    });

    /* ---------- Mar Menor: summer 2006 / 2026 and NDVI change ---------- */
    var MM_COORDS = [[-1.208377, 37.890614], [-0.609128, 37.890614], [-0.609128, 37.539461], [-1.208377, 37.539461]];
    var MB = boundsOf(MM_COORDS);
    var change = null, n2006 = null, n2026 = null, wantNdvi = null;

    function loadNdvi(ctx) {
        if (wantNdvi) return;
        wantNdvi = Promise.all([W.loadGrid("data/marmenor-ndvi-2006.json"), W.loadGrid("data/marmenor-ndvi-2026.json")])
            .then(function (g) { n2006 = g[0]; n2026 = g[1]; ctx.refresh(); });
    }

    W.define("marmenor", {
        label: "Map of the Mar Menor and the Campo de Cartagena with summer Landsat images of 2006 and 2026 and the change in NDVI",
        bounds: MB,
        maxBounds: pad(MB, 0.6),
        minZoom: 8, maxZoom: 14,
        attribution: "Landsat 5–9: USGS/NASA",
        setup: function (map, ctx) {
            addImage(map, ctx, "y2026", "data/marmenor-2026.webp", MM_COORDS);
            addImage(map, ctx, "change", "data/marmenor-ndvi-change.png", MM_COORDS, { "raster-resampling": "nearest", "raster-opacity": 0.8 });
            /* summer 2006 left of the curtain, summer 2026 right of it, the change layer over both */
            var curtain = ctx.addCompare({
                url: "data/marmenor-2006.webp", coords: MM_COORDS, beforeId: "change",
                labels: ["Summer 2006", "Summer 2026"],
            });
            radios(ctx.fig, "marmenor-year", function (v) { curtain.setMode(v === "2006" ? "before" : v === "2026" ? "after" : "compare"); });
            range(ctx.fig, "marmenor-opacity", function (o) { map.setPaintProperty("change", "raster-opacity", o); });
            map.once("mousemove", function () { loadNdvi(ctx); });
            map.getCanvas().addEventListener("focus", function () { loadNdvi(ctx); });
            map.once("click", function () { loadNdvi(ctx); });
            return W.loadGrid("data/marmenor-ndvi-change.json").then(function (g) { change = g; ctx.refresh(); });
        },
        readout: function (ll) {
            if (!change) return "Loading values…";
            var v = change.sample(ll.lng, ll.lat);
            if (v == null) return null;
            var where = '<span class="mono">' + ll.lat.toFixed(4) + "° N, " + Math.abs(ll.lng).toFixed(4) + "° W</span>: ";
            var cls = v > 0.05 ? "gained vegetation" : v < -0.05 ? "lost vegetation" : "no detectable change (within ±0.05)";
            var s = where + "NDVI change <b>" + W.fmt(v) + "</b>, " + cls;
            if (n2006 && n2026) {
                var a = n2006.sample(ll.lng, ll.lat), b = n2026.sample(ll.lng, ll.lat);
                if (a != null && b != null) s += "<br>Summer NDVI: <b>" + a.toFixed(2) + "</b> in 2006, <b>" + b.toFixed(2) + "</b> in 2026";
            }
            return s;
        },
        readoutEmpty: "Water, or outside the analysed area: no NDVI value.",
    });
})();
