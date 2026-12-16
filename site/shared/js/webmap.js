/* =========================================================
   WebMap: the shared part of every interactive map.

   Markup (one per map):
     <figure class="webmap" data-webmap="culebra" aria-labelledby="…">
       <div class="webmap__stage">
         <img class="webmap__poster" src="…" alt="…" width height>   still image until the map loads
       </div>
       <div class="webmap__panel"> controls · legend · <p class="webmap__readout"> </div>
       <figcaption> question, sources, date, CRS </figcaption>
     </figure>

   A project's map.js calls
     WebMap.define("culebra", { bounds, maxBounds, label, setup(map, ctx), readout(lngLat, ctx) })
   and WebMap loads MapLibre (vendored, ES module) only when that figure
   comes near the viewport.

   Shared behaviour
   - basemap: OpenFreeMap "positron" (OpenStreetMap data), labels kept above overlays
   - cooperative gestures: the wheel and one finger never hijack the page scroll
     (Ctrl/⌘ + wheel zooms; two fingers pan on touch screens)
   - controls: zoom, scale, full screen (whole figure), reset to the initial view
   - values under the cursor come from data grids, never from image colours;
     tap on touch screens; keyboard users focus the map and read the
     value at the centre crosshair after each move
   ========================================================= */

(function () {
    "use strict";

    var ROOT = document.body.getAttribute("data-root") || "";
    var VENDOR = ROOT + "shared/vendor/maplibre-gl-6.22.0/";
    var BASEMAP = "https://tiles.openfreemap.org/styles/positron";
    var specs = {};
    var lib = null;

    function loadLibrary() {
        if (lib) return lib;
        var css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = VENDOR + "maplibre-gl.css";
        document.head.appendChild(css);
        lib = import(new URL(VENDOR + "maplibre-gl.mjs", document.baseURI).href);
        return lib;
    }

    /* ---------- Web Mercator ---------- */
    var R = 6378137;
    function mercX(lng) { return R * lng * Math.PI / 180; }
    function mercY(lat) { return R * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }

    /* ---------- value grids ----------
       8-bit grayscale PNG + JSON: value = (pixel - offset) * scale; pixel == nodata → null.
       Decoded without colour management so the bytes are the data. */
    /* bytes of an 8-bit grayscale PNG: {width, height, at(col, row)} */
    function decodePng(url) {
        return fetch(url).then(function (r) { return r.blob(); })
            .then(function (b) { return createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }); })
            .then(function (bmp) {
                var c = document.createElement("canvas");
                c.width = bmp.width; c.height = bmp.height;
                var g = c.getContext("2d", { willReadFrequently: true });
                g.drawImage(bmp, 0, 0);
                var px = g.getImageData(0, 0, bmp.width, bmp.height).data;
                return { width: bmp.width, height: bmp.height, at: function (col, row) { return px[(row * bmp.width + col) * 4]; } };
            });
    }

    function loadGrid(jsonUrl) {
        return fetch(jsonUrl).then(function (r) { return r.json(); }).then(function (meta) {
            var url = new URL(meta.file, new URL(jsonUrl, document.baseURI)).href;
            return fetch(url).then(function (r) { return r.blob(); })
                .then(function (b) { return createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }); })
                .then(function (bmp) {
                    var c = document.createElement("canvas");
                    c.width = bmp.width; c.height = bmp.height;
                    var g = c.getContext("2d", { willReadFrequently: true });
                    g.drawImage(bmp, 0, 0);
                    var px = g.getImageData(0, 0, bmp.width, bmp.height).data;
                    var b3 = meta.bbox3857;
                    meta.sample = function (lng, lat) {
                        var x = mercX(lng), y = mercY(lat);
                        var col = Math.floor((x - b3[0]) / (b3[2] - b3[0]) * meta.width);
                        var row = Math.floor((b3[3] - y) / (b3[3] - b3[1]) * meta.height);
                        if (col < 0 || row < 0 || col >= meta.width || row >= meta.height) return null;
                        var v = px[(row * meta.width + col) * 4];
                        return v === meta.nodata ? null : (v - meta.offset) * meta.scale;
                    };
                    meta.bytes = function (i) { return px[i * 4]; };
                    return meta;
                });
        });
    }

    /* ---------- one map ---------- */
    function mount(fig, spec, maplibregl) {
        var stage = fig.querySelector(".webmap__stage");
        var readout = fig.querySelector(".webmap__readout");
        var poster = stage.querySelector(".webmap__poster");
        var holder = document.createElement("div");
        holder.className = "webmap__map";
        stage.appendChild(holder);

        var map = new maplibregl.Map({
            container: holder,
            style: BASEMAP,
            bounds: spec.bounds,
            fitBoundsOptions: { padding: 12 },
            maxBounds: spec.maxBounds,
            minZoom: spec.minZoom != null ? spec.minZoom : 0,
            maxZoom: spec.maxZoom || 14,
            cooperativeGestures: true,
            attributionControl: { compact: true, customAttribution: spec.attribution || "" },
            dragRotate: false,
            pitchWithRotate: false,
            touchPitch: false,
            renderWorldCopies: !!spec.worldCopies,
        });
        map.touchZoomRotate.disableRotation();
        map.keyboard.disableRotation();

        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
        map.addControl(new maplibregl.FullscreenControl({ container: fig }), "top-right");
        map.addControl(resetControl(map, spec.bounds), "top-right");
        map.addControl(new maplibregl.ScaleControl({ unit: "metric", maxWidth: 120 }), "bottom-left");

        var canvas = map.getCanvas();
        canvas.setAttribute("aria-label", spec.label + ". Arrow keys move the map, plus and minus zoom; the value at the centre is read out below.");

        var ctx = {
            map: map, fig: fig, root: ROOT, loadGrid: loadGrid,
            /* first symbol (label) layer of the basemap: overlays go below it */
            beforeLabels: null,
            setReadout: function (html) { if (readout) readout.innerHTML = html; },
            refresh: function () { if (last) show(last); },
        };
        var last = null;

        function show(lngLat) {
            last = lngLat;
            if (!spec.readout) return;
            var html = spec.readout(lngLat, ctx);
            ctx.setReadout(html == null ? (spec.readoutEmpty || "No data here.") : html);
        }

        map.on("load", function () {
            /* compact attribution starts closed on small screens; the (i) button opens it */
            var att = fig.querySelector(".maplibregl-ctrl-attrib");
            if (att && fig.clientWidth < 640) { att.classList.remove("maplibregl-compact-show"); att.removeAttribute("open"); }
            var layers = map.getStyle().layers;
            for (var i = 0; i < layers.length; i++) if (layers[i].type === "symbol") { ctx.beforeLabels = layers[i].id; break; }
            Promise.resolve(spec.setup(map, ctx)).then(function () {
                fig.classList.add("is-live");
                if (poster) poster.setAttribute("aria-hidden", "true");
            });
        });

        /* pointer, tap and keyboard all go through show() */
        map.on("mousemove", function (e) { show(e.lngLat); });
        map.on("click", function (e) { show(e.lngLat); });
        map.on("moveend", function () {
            if (document.activeElement === canvas) show(map.getCenter());
        });
        canvas.addEventListener("focus", function () { fig.classList.add("is-keyboard"); show(map.getCenter()); });
        canvas.addEventListener("blur", function () { fig.classList.remove("is-keyboard"); });
        return ctx;
    }

    function resetControl(map, bounds) {
        return {
            onAdd: function () {
                var box = document.createElement("div");
                box.className = "maplibregl-ctrl maplibregl-ctrl-group";
                var b = document.createElement("button");
                b.type = "button";
                b.className = "webmap__reset";
                b.title = "Back to the initial view";
                b.setAttribute("aria-label", "Back to the initial view");
                b.innerHTML = '<span aria-hidden="true">⤺</span>';
                b.addEventListener("click", function () { map.fitBounds(bounds, { padding: 12 }); });
                box.appendChild(b);
                return box;
            },
            onRemove: function () {},
        };
    }

    /* ---------- start each map when it comes near the viewport ---------- */
    function start(fig) {
        var spec = specs[fig.getAttribute("data-webmap")];
        if (!spec || fig.__started) return;
        fig.__started = true;
        fig.classList.add("is-loading");
        loadLibrary().then(function (m) {
            var maplibregl = m.default || m;
            spec.ctx = mount(fig, spec, maplibregl);
            fig.classList.remove("is-loading");
        }).catch(function (err) {
            fig.classList.remove("is-loading");
            fig.classList.add("is-failed");
            var r = fig.querySelector(".webmap__readout");
            if (r) r.textContent = "The interactive map could not load here; the still image shows the same data.";
            if (window.console) console.error(err);
        });
    }

    function observe() {
        var figs = Array.prototype.slice.call(document.querySelectorAll("[data-webmap]"));
        if (!("IntersectionObserver" in window)) { figs.forEach(start); return; }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } });
        }, { rootMargin: "300px 0px" });
        figs.forEach(function (f) {
            var spec = specs[f.getAttribute("data-webmap")];
            /* startOn "interaction": wait for a pointer, touch or focus on the figure (or its list),
               so a map at the top of a page does not cost the first load */
            if (spec && spec.startOn === "interaction") {
                var go = function () { start(f); };
                ["pointerenter", "touchstart", "focusin"].forEach(function (ev) {
                    f.addEventListener(ev, go, { once: true, passive: true });
                    if (spec.alsoFrom) { var o = document.querySelector(spec.alsoFrom); if (o) o.addEventListener(ev, go, { once: true, passive: true }); }
                });
                var stage = f.querySelector(".webmap__stage");
                if (stage && !stage.querySelector(".webmap__start")) {
                    var b = document.createElement("button");
                    b.type = "button"; b.className = "webmap__start btn btn--small"; b.textContent = "Open the interactive map";
                    b.addEventListener("click", go);
                    stage.appendChild(b);
                }
                return;
            }
            io.observe(f);
        });
    }

    window.WebMap = {
        define: function (id, spec) { specs[id] = spec; },
        loadGrid: loadGrid,
        decodePng: decodePng,
        mercX: mercX,
        mercY: mercY,
        fmt: function (v, d) { return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d == null ? 2 : d); },
        start: observe,
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", observe);
    else setTimeout(observe, 0);
})();
