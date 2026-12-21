/* Maps page: overview map of study areas, the map strip and the detail view.
   Content comes from content/portfolio.js (maps[]); outlines from data/areas.geojson. */
(function () {
    "use strict";
    var D = window.PORTFOLIO || {};
    var MAPS = D.maps || [];
    var ROOT = document.body.getAttribute("data-root") || "";
    function u(p) { return !p || /^(https?:|mailto:|data:|#|\/)/.test(p) ? p : ROOT + p; }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- detail view (dialog) ---------- */
    var dlg = document.querySelector("[data-map-dialog]"), opener = null;
    function openMap(id, from) {
        var m = MAPS.filter(function (x) { return x.id === id; })[0];
        if (!m || !dlg) return;
        opener = from || document.activeElement;
        var rows = [["Question", m.summary], ["Data and method", (m.text || []).join(" ")], ["Analysis", m.analysis], ["Tool", m.tool], ["Area", m.area], ["Context", m.context]];
        dlg.querySelector("[data-body]").innerHTML =
            '<img src="' + esc(u(m.image)) + '" width="' + m.width + '" height="' + m.height + '" alt="' + esc(m.alt) + '">' +
            '<div class="map-dialog__text"><h2 id="map-dialog-title">' + esc(m.title) + "</h2>" +
            '<dl>' + rows.filter(function (r) { return r[1]; }).map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl>" +
            (m.url ? '<p><a class="btn" href="' + esc(u(m.url)) + '">' + (m.interactive ? "Open the interactive map and the full work" : "Open the full work") + "</a></p>" : "") +
            "</div>";
        if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    }
    if (dlg) {
        dlg.addEventListener("close", function () { if (opener && opener.focus) opener.focus(); });
        dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
    }

    /* ---------- strip ---------- */
    function initStrip() {
        var box = document.querySelector("[data-strip]");
        if (!box) return;
        var track = box.querySelector(".strip__track"), pauseBtn = document.querySelector("[data-strip-pause]");
        var items = MAPS.map(function (m) {
            return '<li class="strip__item"><button type="button" data-open="' + esc(m.id) + '" aria-label="' + esc(m.title) + ', enlarge">' +
                '<img src="' + esc(u(m.image.replace(/\.(webp|png|jpe?g)$/, ".strip.webp"))) + '" width="' + m.width + '" height="' + m.height + '" alt="' + esc(m.alt) + '" loading="lazy" decoding="async" draggable="false" style="--w:' + m.width + ";--h:" + m.height + '">' +
                '<span class="strip__title">' + esc(m.title) + "</span></button></li>";
        }).join("");
        /* the copy that closes the loop is hidden from screen readers and keyboard */
        track.innerHTML = '<ul class="strip__set">' + items + '</ul><ul class="strip__set" aria-hidden="true" inert>' + items + "</ul>";
        var set = track.firstChild, x = 0, v = 0, last = 0, paused = false, hover = false, focus = false, drag = null, moved = 0;
        var SPEED = 28; // px per second
        function width() { return set.getBoundingClientRect().width; }
        function wrap() { var w = width(); if (w > 0) { x = x % w; if (x > 0) x -= w; } }
        function apply() { track.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)"; }
        function frame(t) {
            var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
            if (!drag) {
                if (Math.abs(v) > 5) { x += v * dt; v *= Math.pow(0.04, dt); }           // inertia after a drag
                else if (!paused && !hover && !focus && !reduced && !document.hidden) x -= SPEED * dt;
                wrap(); apply();
            }
            requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
        function setPaused(p) {
            paused = p;
            pauseBtn.setAttribute("aria-pressed", String(p));
            pauseBtn.textContent = p ? "Play" : "Pause";
        }
        if (reduced) { setPaused(true); }
        pauseBtn.addEventListener("click", function () { setPaused(!paused); });
        box.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
        box.addEventListener("pointerleave", function () { hover = false; });
        box.addEventListener("focusin", function (e) {
            focus = true;
            var li = e.target.closest(".strip__item");
            if (!li) return;
            var r = li.getBoundingClientRect(), b = box.getBoundingClientRect();
            if (r.left < b.left) x += b.left - r.left + 16; else if (r.right > b.right) x -= r.right - b.right + 16;
            wrap(); apply();
        });
        box.addEventListener("focusout", function (e) { if (!box.contains(e.relatedTarget)) focus = false; });

        /* drag with inertia; a drag never opens a map */
        var view = box.querySelector(".strip__view");
        view.addEventListener("pointerdown", function (e) {
            if (e.button !== 0) return;
            drag = { x0: e.clientX, x: x, t: performance.now(), lx: e.clientX }; moved = 0; v = 0;
        });
        window.addEventListener("pointermove", function (e) {
            if (!drag) return;
            var dx = e.clientX - drag.x0;
            moved = Math.max(moved, Math.abs(dx));
            if (moved > 6 && !view.hasPointerCapture(e.pointerId)) { try { view.setPointerCapture(e.pointerId); } catch (err) {} view.classList.add("is-dragging"); }
            var now = performance.now(), dt = (now - drag.t) / 1000;
            if (dt > 0) v = 0.8 * ((e.clientX - drag.lx) / dt) + 0.2 * v;
            drag.t = now; drag.lx = e.clientX;
            x = drag.x + dx; wrap(); apply();
        });
        function end() { if (!drag) return; drag = null; view.classList.remove("is-dragging"); if (performance.now() - last > 120) v = 0; }
        window.addEventListener("pointerup", end);
        window.addEventListener("pointercancel", end);
        view.addEventListener("click", function (e) {
            var b = e.target.closest("[data-open]");
            if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; return; }
            if (b) openMap(b.getAttribute("data-open"), b);
        }, true);
    }

    /* ---------- overview map ---------- */
    function initOverview() {
        var list = document.querySelector("[data-area-list]");
        if (!list || !window.WebMap) return;
        var groups = {}, order = [];
        MAPS.forEach(function (m) {
            var k = m.outline || "_none";
            if (!groups[k]) { groups[k] = []; order.push(k); }
            groups[k].push(m);
        });
        var names = { "region-murcia": "Region of Murcia", alcantarilla: "Alcantarilla", marmenor: "Mar Menor", culebra: "Sierra de la Culebra", iberia: "Iberian Peninsula", _none: "Global, no outline" };
        order.sort(function (a, b) { return a === "_none" ? 1 : b === "_none" ? -1 : 0; });
        list.innerHTML = order.map(function (k) {
            return '<li data-area="' + k + '"><span class="area-list__place">' + esc(names[k] || k) + "</span><ul>" + groups[k].map(function (m) {
                return '<li><button type="button" class="linklike" data-open="' + esc(m.id) + '">' + esc(m.title) + "</button>" +
                    (m.interactive ? ' <span class="tag">interactive</span>' : "") + "</li>";
            }).join("") + "</ul></li>";
        }).join("");
        list.addEventListener("click", function (e) { var b = e.target.closest("[data-open]"); if (b) openMap(b.getAttribute("data-open"), b); });

        var api = { hl: function () {}, fly: function () {} };
        function highlight(k) {
            Array.prototype.forEach.call(list.querySelectorAll("[data-area]"), function (li) { li.classList.toggle("is-hot", li.getAttribute("data-area") === k); });
            api.hl(k);
        }
        Array.prototype.forEach.call(list.querySelectorAll("[data-area]"), function (li) {
            var k = li.getAttribute("data-area");
            li.addEventListener("mouseenter", function () { highlight(k); });
            li.addEventListener("focusin", function () { highlight(k); api.fly(k, true); });
            li.addEventListener("mouseleave", function () { highlight(null); });
        });

        var START = [[-10.5, 35.5], [4.5, 44.5]], byArea = {};
        /* name, kind and maps of one area, for the readout */
        function describe(k) {
            var f = byArea[k], ms = groups[k] || [];
            return "<b>" + esc(f.properties.name) + "</b> (" + esc(f.properties.kind.toLowerCase()) + "): " + ms.map(function (m) { return esc(m.title); }).join("; ");
        }
        window.WebMap.define("overview", {
            label: "Map of the study areas of the maps on this page; global work is listed without an outline",
            startOn: "interaction",
            alsoFrom: "[data-area-list]",
            bounds: START,
            maxBounds: [[-30, 25], [25, 55]],
            minZoom: 3, maxZoom: 12,
            readoutEmpty: "Point at an outline to see its maps.",
            setup: function (map, ctx) {
                return fetch("data/areas.geojson").then(function (r) { return r.json(); }).then(function (fc) {
                    fc.features.forEach(function (f) { byArea[f.properties.area] = f; });
                    map.addSource("areas", { type: "geojson", data: fc });
                    map.addLayer({ id: "areas-fill", type: "fill", source: "areas", paint: {
                        "fill-color": "#1D3938", "fill-opacity": ["case", ["boolean", ["feature-state", "hot"], false], 0.28, 0.06] } }, ctx.beforeLabels);
                    map.addLayer({ id: "areas-line", type: "line", source: "areas", paint: {
                        "line-color": "#1D3938", "line-width": ["case", ["boolean", ["feature-state", "hot"], false], 3, 1.5] } });
                    var hot = null;
                    api.hl = function (k) {
                        if (hot != null) map.setFeatureState({ source: "areas", id: hot }, { hot: false });
                        hot = k && byArea[k] ? byArea[k].id : null;
                        if (hot != null) map.setFeatureState({ source: "areas", id: hot }, { hot: true });
                    };
                    function boundsOf(k) {
                        var c = byArea[k].geometry.coordinates.flat(Infinity), w = 180, s = 90, e = -180, n = -90;
                        for (var i = 0; i < c.length; i += 2) { w = Math.min(w, c[i]); e = Math.max(e, c[i]); s = Math.min(s, c[i + 1]); n = Math.max(n, c[i + 1]); }
                        return [[w, s], [e, n]];
                    }
                    api.fly = function (k) {
                        if (!byArea[k]) return;
                        map.fitBounds(boundsOf(k), { padding: 40, duration: reduced ? 0 : 900, maxZoom: 10 });
                    };
                    /* tour: every outlined area, in the order of the list beside the map */
                    ctx.addTour(order.filter(function (k) { return byArea[k]; }).map(function (k) {
                        return { label: byArea[k].properties.name, bounds: boundsOf(k), enter: function () { highlight(k); ctx.setReadout(describe(k)); } };
                    }), { title: "Tour of the study areas" });
                    /* smaller areas first so a click inside the region picks the inner outline */
                    function areaAt(pt) {
                        var fs = map.queryRenderedFeatures(pt, { layers: ["areas-fill"] });
                        fs.sort(function (a, b) { return size(a) - size(b); });
                        return fs[0] ? fs[0].properties.area : null;
                    }
                    function size(f) { var g = byArea[f.properties.area].geometry.coordinates.flat(Infinity), w = 1e9, e = -1e9, s = 1e9, n = -1e9; for (var i = 0; i < g.length; i += 2) { w = Math.min(w, g[i]); e = Math.max(e, g[i]); s = Math.min(s, g[i + 1]); n = Math.max(n, g[i + 1]); } return (e - w) * (n - s); }
                    ctx.areaAt = areaAt; ctx.byArea = byArea; ctx.describe = describe;
                    map.on("mousemove", function (e) { var k = areaAt(e.point); highlight(k); map.getCanvas().style.cursor = k ? "pointer" : ""; });
                    map.on("mouseout", function () { highlight(null); });
                    map.on("click", function (e) {
                        var k = areaAt(e.point); if (!k) return;
                        highlight(k); api.fly(k);
                        var ms = groups[k] || [];
                        if (ms.length === 1) openMap(ms[0].id);
                        else { var li = list.querySelector('[data-area="' + k + '"] button'); if (li) li.focus({ preventScroll: false }); }
                    });
                    ctx.refresh();
                });
            },
            readout: function (ll, ctx) {
                if (!ctx.areaAt) return "Loading outlines…";
                var k = ctx.areaAt(ctx.map.project(ll));
                if (!k) return null;
                return ctx.describe(k);
            },
        });
    }

    initStrip();
    initOverview();
    document.addEventListener("click", function (e) {
        var b = e.target.closest("[data-open]");
        if (b && !b.closest("[data-strip]") && !b.closest("[data-area-list]")) openMap(b.getAttribute("data-open"), b);
    });
})();
