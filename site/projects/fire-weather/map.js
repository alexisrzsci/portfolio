/* Extreme fire weather, ERA5 1979–2024: trend map and one-season map.
   Grids made by analysis/fire-weather/prepare_fwi.py (2.5° cells, north to south).
   The grid is drawn on a canvas row by row in Web Mercator, so cells keep their latitude. */
(function () {
    "use strict";
    var W = window.WebMap;
    var N = 85, S = -60, PXW = 4, PXH = 640;
    var TREND = [[-4, "#2166ac"], [-2, "#67a9cf"], [-0.5, "#d1e5f0"], [0.5, "#f7f7f7"], [2, "#fddbc7"], [4, "#ef8a62"], [Infinity, "#b2182b"]];
    var DAYS = [[5, "#ffffcc"], [10, "#ffeda0"], [18, "#fed976"], [30, "#feb24c"], [50, "#fd8d3c"], [80, "#f03b20"], [Infinity, "#bd0026"]];
    var meta, days, trend, signif, mode = "trend", season = 2024;

    function pick(ramp, v) { for (var i = 0; i < ramp.length; i++) if (v < ramp[i][0]) return ramp[i][1]; return ramp[ramp.length - 1][1]; }
    function cellOf(lng, lat) {
        var col = Math.round((lng - meta.lon0) / meta.dlon), row = Math.round((lat - meta.lat0) / meta.dlat);
        col = ((col % meta.width) + meta.width) % meta.width;
        return (row < 0 || row >= meta.height) ? null : [col, row];
    }
    function trendAt(c) { var p = trend.at(c[0], c[1]); return p === 0 ? null : (p - 128) * 0.1; }
    function daysAt(c, y) { var p = days.at(c[0], c[1] + (y - meta.seasons[0]) * meta.height); return p === 0 ? null : p - 1; }

    function draw(canvas) {
        var g = canvas.getContext("2d"), w = meta.width * PXW;
        g.clearRect(0, 0, w, PXH);
        var yN = W.mercY(N), yS = W.mercY(S), lastRow = -1, rowY0 = 0;
        function fill(row, y0, y1) {
            for (var col = 0; col < meta.width; col++) {
                var c = [col, row], v = mode === "trend" ? trendAt(c) : daysAt(c, season);
                if (v == null) continue;
                g.fillStyle = mode === "trend" ? pick(TREND, v) : pick(DAYS, v);
                /* column centred on its longitude: cell 0 is centred on 180° W */
                var x = ((col * PXW - PXW / 2) + w) % w;
                g.fillRect(x, y0, PXW, y1 - y0);
                if (x + PXW > w) g.fillRect(x - w, y0, PXW, y1 - y0);
                if (mode === "trend" && signif.at(col, row) === 1) {
                    g.fillStyle = "rgba(38,49,46,.75)";
                    g.fillRect(x + PXW / 2 - 0.75, (y0 + y1) / 2 - 0.75, 1.5, 1.5);
                }
            }
        }
        for (var py = 0; py <= PXH; py++) {
            var my = yN - (py + 0.5) / PXH * (yN - yS);
            var lat = (2 * Math.atan(Math.exp(my / 6378137)) - Math.PI / 2) * 180 / Math.PI;
            var row = Math.round((lat - meta.lat0) / meta.dlat);
            if (row !== lastRow || py === PXH) {
                if (lastRow >= 0) fill(lastRow, rowY0, py);
                lastRow = row; rowY0 = py;
            }
        }
    }

    W.define("fwi", {
        label: "World map of the trend in days of extreme fire weather per season, 1979 to 2024, or of the days in one season",
        bounds: [[-179, -58], [179, 80]],
        maxBounds: [[-180, -75], [180, 85]],
        minZoom: 0, maxZoom: 5,
        worldCopies: false,
        globe: true,
        attribution: "Contains modified Copernicus Climate Change Service information (ERA5)",
        setup: function (map, ctx) {
            var fig = ctx.fig, slider = fig.querySelector("#fwi-season"), out = fig.querySelector('output[for="fwi-season"]');
            var legends = { trend: fig.querySelector("[data-legend=trend]"), days: fig.querySelector("[data-legend=days]") };
            return fetch("data/fwi.json").then(function (r) { return r.json(); }).then(function (m) {
                meta = m;
                return Promise.all([W.decodePng("data/" + m.days.file), W.decodePng("data/" + m.trend.file), W.decodePng("data/" + m.signif.file)]);
            }).then(function (g) {
                days = g[0]; trend = g[1]; signif = g[2];
                var canvas = document.createElement("canvas");
                canvas.width = meta.width * PXW; canvas.height = PXH;
                draw(canvas);
                map.addSource("fwi", { type: "image", url: canvas.toDataURL(), coordinates: [[-180, N], [180, N], [180, S], [-180, S]] });
                map.addLayer({ id: "fwi", type: "raster", source: "fwi", paint: { "raster-resampling": "nearest", "raster-opacity": 0.9, "raster-fade-duration": 0 } }, ctx.beforeLabels);
                function redraw() {
                    draw(canvas);
                    map.getSource("fwi").updateImage({ url: canvas.toDataURL() });
                    legends.trend.hidden = mode !== "trend"; legends.days.hidden = mode !== "days";
                    slider.disabled = mode !== "days";
                    ctx.refresh();
                }
                Array.prototype.forEach.call(fig.querySelectorAll('input[name="fwi-mode"]'), function (r) {
                    r.addEventListener("change", function () { if (r.checked) { mode = r.value; redraw(); } });
                });
                slider.addEventListener("input", function () {
                    season = +slider.value; out.textContent = season + "–" + String(season + 1).slice(2);
                    if (mode !== "days") { mode = "days"; fig.querySelector('input[name="fwi-mode"][value="days"]').checked = true; }
                    redraw();
                });
                /* Play runs the seasons one by one, 1979–80 to 2024–25 */
                ctx.addPlay(slider, { interval: 1000 });
                redraw();
            });
        },
        readout: function (ll) {
            if (!meta || !days) return "Loading values…";
            if (ll.lat < S || ll.lat > N) return null;
            var c = cellOf(ll.lng, ll.lat);
            if (!c) return null;
            var where = '<span class="mono">' + Math.abs(ll.lat).toFixed(1) + (ll.lat >= 0 ? "° N, " : "° S, ") + Math.abs(ll.lng).toFixed(1) + (ll.lng < 0 ? "° W" : "° E") + "</span>: ";
            var t = trendAt(c), d = daysAt(c, season);
            if (t == null && d == null) return where + "Ocean or no data.";
            var s = where;
            if (mode === "days") s += "<b>" + d + "</b> " + (d === 1 ? "day" : "days") + " above the local 95th percentile in " + season + "–" + String(season + 1).slice(2);
            else s += t == null ? "Too few valid seasons for a trend" : "Trend <b>" + W.fmt(t, 1) + "</b> days per decade" + (signif.at(c[0], c[1]) === 1 ? ", significant" : ", not significant");
            return s;
        },
        readoutEmpty: "Outside the mapped latitudes (60° S to 85° N).",
    });
})();
