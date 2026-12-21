/* =========================================================
   WebMap: the shared part of every interactive map.

   Markup (one per map):
     <figure class="webmap" data-webmap="culebra" aria-labelledby="…">
       <div class="webmap__stage">
         <img class="webmap__poster" src="…" alt="…" width height>   still image until the map loads
       </div>
       <div class="webmap__panel"> controls, legend, <p class="webmap__readout"> </div>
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
   - fallbacks: without WebGL the still image stays, with a note; on a slow
     connection or a low-memory phone the map waits for "Open the interactive map"
   - prefers-reduced-motion: no camera animation (fly-to becomes a jump, no autoplay)

   Options of WebMap.define (all optional except bounds and setup)
     bounds, maxBounds, minZoom, maxZoom   initial view and limits
     label         accessible name of the map canvas
     attribution   data credit added to the basemap credit
     startOn       "interaction": load only after a pointer, touch or focus on the figure
     alsoFrom      CSS selector of another element that also starts it (with startOn)
     worldCopies   true to repeat the world east and west
     setup(map, ctx)       add sources, layers and control handlers; may return a promise
     readout(lngLat, ctx)  HTML for the value under the cursor, or null for "no data"
     readoutEmpty  text shown when readout returns null
     explore3d     { pitch, bearing, note, toggle(on, map, ctx) }: adds an "Explore in 3D" button that
                   tilts the map and lets the reader turn and tilt it; toggle switches the project's layers
     globe         true: adds a "View as a globe" button (MapLibre globe projection)

   ctx (given to setup and readout)
     map, fig, root, loadGrid, beforeLabels (overlays go under this layer id)
     setReadout(html), refresh()   write the readout / redo it at the last point
     reducedMotion                 true if the reader asked for less motion
     point, is3d                   screen point of the last readout; whether 3D is on (explore3d)
     addCompare(options)           before/after curtain, see addCompare below
     addPlay(slider, options)      Play/Pause for a year or season slider, see addPlay below
     addTour(stops, options)       Previous/Next guided tour of places, see addTour below
   ========================================================= */

(function () {
    "use strict";

    var ROOT = document.body.getAttribute("data-root") || "";
    var VENDOR = ROOT + "shared/vendor/maplibre-gl-6.22.0/";
    var BASEMAP = "https://tiles.openfreemap.org/styles/positron";
    var specs = {};
    var lib = null;
    var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    /* ---------- can this device draw the map? ---------- */
    function hasWebGL() {
        try {
            var c = document.createElement("canvas");
            return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
        } catch (e) { return false; }
    }
    /* data saver, 2G, or a phone with under 2 GB of memory: wait for a click instead of loading on scroll */
    function slowDevice() {
        var n = navigator.connection;
        if (n && (n.saveData || /2g$/.test(n.effectiveType || ""))) return true;
        return navigator.deviceMemory != null && navigator.deviceMemory < 2;
    }
    function fail(fig, text) {
        fig.classList.remove("is-loading");
        fig.classList.add("is-failed");
        var r = fig.querySelector(".webmap__readout");
        if (r) r.textContent = text;
    }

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

    /* ---------- before/after curtain ----------
       ctx.addCompare({ url, coords, labels: [left, right], beforeId, start })
         url, coords   the "before" image and its four corners (as an image source: NW, NE, SE, SW)
         labels        tags beside the curtain line, e.g. ["Before, June 2022", "After, July 2022"]
         beforeId      layer to draw under (default: the basemap labels)
         start         curtain position, 0–1 from the left (default 0.5)
       The "after" view is whatever the map already shows. The before image is drawn by a
       WebGL custom layer cut at the curtain with gl.scissor, so it stays one map: one
       canvas, one set of tiles, and the readout keeps working on both sides.
       Returns { setMode("compare" | "before" | "after") }. Drag the handle, or focus it and
       use the arrow keys (Shift for bigger steps), Home and End. */
    function toMerc(ll) {
        return [(ll[0] + 180) / 360, (180 - 180 / Math.PI * Math.log(Math.tan(Math.PI / 4 + ll[1] * Math.PI / 360))) / 360];
    }

    function addCompare(map, ctx, o) {
        var split = o.start == null ? 0.5 : o.start, mode = "compare";
        var gl = null, prog = null, buf = null, tex = null, img = new Image();
        img.crossOrigin = "anonymous";

        function shader(type, src) {
            var s = gl.createShader(type);
            gl.shaderSource(s, src); gl.compileShader(s);
            return s;
        }
        function upload() {
            if (!gl || !img.complete || !img.naturalWidth || tex) return;
            tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
            [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); });
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            map.triggerRepaint();
        }

        var layer = {
            id: "compare-before",
            type: "custom",
            renderingMode: "2d",
            onAdd: function (m, g) {
                gl = g;
                prog = gl.createProgram();
                gl.attachShader(prog, shader(gl.VERTEX_SHADER,
                    "attribute vec2 a_pos; attribute vec2 a_uv; uniform mat4 u_matrix; varying vec2 v_uv;" +
                    "void main() { v_uv = a_uv; gl_Position = u_matrix * vec4(a_pos, 0.0, 1.0); }"));
                gl.attachShader(prog, shader(gl.FRAGMENT_SHADER,
                    "precision mediump float; uniform sampler2D u_tex; varying vec2 v_uv;" +
                    "void main() { gl_FragColor = texture2D(u_tex, v_uv); }"));
                gl.linkProgram(prog);
                var c = o.coords.map(toMerc);   // NW, NE, SE, SW → strip NW, NE, SW, SE
                buf = gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER, buf);
                gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
                    c[0][0], c[0][1], 0, 0,  c[1][0], c[1][1], 1, 0,
                    c[3][0], c[3][1], 0, 1,  c[2][0], c[2][1], 1, 1,
                ]), gl.STATIC_DRAW);
                upload();
            },
            render: function (g, args) {
                if (!tex || split <= 0) return;
                var matrix = args && args.defaultProjectionData ? args.defaultProjectionData.mainMatrix : args;
                var w = g.drawingBufferWidth, h = g.drawingBufferHeight;
                g.useProgram(prog);
                g.bindBuffer(g.ARRAY_BUFFER, buf);
                var aPos = g.getAttribLocation(prog, "a_pos"), aUv = g.getAttribLocation(prog, "a_uv");
                g.enableVertexAttribArray(aPos); g.vertexAttribPointer(aPos, 2, g.FLOAT, false, 16, 0);
                g.enableVertexAttribArray(aUv); g.vertexAttribPointer(aUv, 2, g.FLOAT, false, 16, 8);
                g.uniformMatrix4fv(g.getUniformLocation(prog, "u_matrix"), false, matrix);
                g.activeTexture(g.TEXTURE0);
                g.bindTexture(g.TEXTURE_2D, tex);
                g.uniform1i(g.getUniformLocation(prog, "u_tex"), 0);
                g.disable(g.DEPTH_TEST);
                g.disable(g.STENCIL_TEST);
                g.enable(g.BLEND);
                g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
                g.enable(g.SCISSOR_TEST);
                g.scissor(0, 0, Math.round(split * w), h);
                g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
                g.disable(g.SCISSOR_TEST);
                g.disableVertexAttribArray(aUv);
            },
        };
        img.onload = upload;
        img.src = new URL(o.url, document.baseURI).href;
        map.addLayer(layer, o.beforeId || ctx.beforeLabels || undefined);

        /* the handle: a vertical line with a grip, keyboard-operable as a slider */
        var stage = ctx.fig.querySelector(".webmap__stage");
        var bar = document.createElement("div");
        bar.className = "webmap__curtain";
        bar.innerHTML =
            '<span class="webmap__curtain-tag is-left"></span><span class="webmap__curtain-tag is-right"></span>' +
            '<span class="webmap__curtain-grip" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100"></span>';
        var tags = bar.querySelectorAll(".webmap__curtain-tag"), grip = bar.querySelector(".webmap__curtain-grip");
        var labels = o.labels || ["Before", "After"];
        tags[0].textContent = labels[0]; tags[1].textContent = labels[1];
        grip.setAttribute("aria-label", "Curtain: " + labels[0] + " on the left, " + labels[1] + " on the right");
        stage.appendChild(bar);

        function place(v) {
            split = Math.max(0, Math.min(1, v));
            bar.style.left = (split * 100) + "%";
            grip.setAttribute("aria-valuenow", Math.round(split * 100));
            grip.setAttribute("aria-valuetext", Math.round(split * 100) + "% " + labels[0]);
            /* a tag only shows when it fits on its side of the line */
            var w = stage.clientWidth;
            tags[0].style.visibility = split * w > tags[0].offsetWidth + 16 ? "" : "hidden";
            tags[1].style.visibility = (1 - split) * w > tags[1].offsetWidth + 16 ? "" : "hidden";
            map.triggerRepaint();
        }
        function fromPointer(e) {
            var r = stage.getBoundingClientRect();
            place((e.clientX - r.left) / r.width);
        }
        grip.addEventListener("pointerdown", function (e) {
            e.preventDefault();
            grip.setPointerCapture(e.pointerId);
            bar.classList.add("is-dragging");
        });
        grip.addEventListener("pointermove", function (e) { if (grip.hasPointerCapture(e.pointerId)) fromPointer(e); });
        grip.addEventListener("pointerup", function () { bar.classList.remove("is-dragging"); });
        grip.addEventListener("keydown", function (e) {
            var step = e.shiftKey ? 0.1 : 0.02, k = e.key;
            if (k === "ArrowLeft" || k === "ArrowDown") place(split - step);
            else if (k === "ArrowRight" || k === "ArrowUp") place(split + step);
            else if (k === "PageDown") place(split - 0.1);
            else if (k === "PageUp") place(split + 0.1);
            else if (k === "Home") place(0);
            else if (k === "End") place(1);
            else return;
            e.preventDefault();
        });
        var kept = split;
        place(split);
        map.on("resize", function () { place(split); });   // full screen, rotation of the phone

        return {
            setMode: function (m) {
                if (mode === "compare") kept = split;
                mode = m;
                bar.hidden = m !== "compare";
                place(m === "compare" ? kept : m === "before" ? 1 : 0);
            },
        };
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
            pitchWithRotate: !!spec.explore3d,
            touchPitch: false,
            renderWorldCopies: !!spec.worldCopies,
            fadeDuration: REDUCED ? 0 : 300,
        });
        map.touchZoomRotate.disableRotation();
        map.keyboard.disableRotation();

        /* the compass only shows in 3D (CSS), where it puts north up and the map flat again */
        map.addControl(new maplibregl.NavigationControl({ showCompass: !!spec.explore3d, visualizePitch: true }), "top-right");
        map.addControl(new maplibregl.FullscreenControl({ container: fig }), "top-right");
        map.addControl(resetControl(map, spec.bounds), "top-right");
        map.addControl(new maplibregl.ScaleControl({ unit: "metric", maxWidth: 120 }), "bottom-left");

        var canvas = map.getCanvas();
        canvas.setAttribute("aria-label", spec.label + ". Arrow keys move the map, plus and minus zoom; the value at the centre is read out below.");

        var ctx = {
            map: map, fig: fig, root: ROOT, loadGrid: loadGrid, reducedMotion: REDUCED, bounds: spec.bounds,
            addCompare: function (o) { return addCompare(map, ctx, o); },
            addPlay: function (slider, o) { return addPlay(slider, o); },
            addTour: function (stops, o) { return addTour(map, ctx, stops, o); },
            /* first symbol (label) layer of the basemap: overlays go below it */
            beforeLabels: null,
            setReadout: function (html) { if (readout) readout.innerHTML = html; },
            refresh: function () { if (last) show(last); },
        };
        var last = null;

        function show(lngLat, point) {
            last = lngLat;
            ctx.point = point || map.project(lngLat);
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
                if (spec.explore3d) add3d(map, ctx, spec.explore3d);
                if (spec.globe) addGlobe(map, ctx);
                fig.classList.add("is-live");
                if (poster) poster.setAttribute("aria-hidden", "true");
            });
        });

        /* pointer, tap and keyboard all go through show() */
        map.on("mousemove", function (e) { show(e.lngLat, e.point); });
        map.on("click", function (e) { show(e.lngLat, e.point); });
        map.on("moveend", function () {
            if (document.activeElement === canvas) show(map.getCenter());
        });
        canvas.addEventListener("focus", function () { fig.classList.add("is-keyboard"); show(map.getCenter()); });
        canvas.addEventListener("blur", function () { fig.classList.remove("is-keyboard"); });
        return ctx;
    }

    /* ---------- "Explore in 3D" ----------
       2D by default. The button tilts the map and turns on rotation and pitch (right-drag or
       Ctrl + drag, two fingers, Shift + arrow keys); "Back to 2D" puts it flat and north up. */
    function add3d(map, ctx, o) {
        var fig = ctx.fig, on = false;
        var box = fig.querySelector(".webmap__controls") || fig.querySelector(".webmap__panel");
        var row = document.createElement("p");
        row.className = "webmap__row";
        var b = document.createElement("button");
        b.type = "button";
        b.className = "btn btn--small";
        b.setAttribute("aria-pressed", "false");
        b.textContent = "Explore in 3D";
        row.appendChild(b);
        var hint = document.createElement("p");
        hint.className = "webmap__hint";
        hint.hidden = true;
        hint.textContent = (o.note ? o.note + " " : "") +
            "To turn and tilt the map: right-drag or Ctrl + drag with a mouse, two fingers on a touch screen, Shift + arrow keys on a keyboard.";
        box.appendChild(row);
        box.appendChild(hint);

        function set(v) {
            on = v; ctx.is3d = v;
            fig.classList.toggle("is-3d", v);
            b.setAttribute("aria-pressed", String(v));
            b.textContent = v ? "Back to 2D" : "Explore in 3D";
            hint.hidden = !v;
            if (v) { map.dragRotate.enable(); map.touchPitch.enable(); map.touchZoomRotate.enableRotation(); map.keyboard.enableRotation(); }
            else { map.dragRotate.disable(); map.touchPitch.disable(); map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation(); }
            if (o.toggle) o.toggle(v, map, ctx);
            var cam = { pitch: v ? (o.pitch || 50) : 0, bearing: v ? (o.bearing || 0) : 0 };
            if (REDUCED) map.jumpTo(cam); else map.easeTo(Object.assign(cam, { duration: 900 }));
            ctx.refresh();
        }
        b.addEventListener("click", function () { set(!on); });
    }

    /* ---------- Play / Pause ----------
       ctx.addPlay(slider, { button, interval })
         slider    an <input type="range">; each step sets its value and fires "input",
                   so the map updates through the project's own handler
         button    an existing button to use (default: one is added after the slider)
         interval  ms per step (default 900)
       Starts from the first value when the slider is at the end; stops at the end, and as soon
       as the reader moves the slider. Never starts by itself. Returns { stop }. */
    function addPlay(slider, o) {
        o = o || {};
        var timer = null, b = o.button;
        if (!b) {
            b = document.createElement("button");
            b.type = "button";
            b.className = "btn btn--small";
            var row = document.createElement("p");
            row.className = "webmap__row";
            row.appendChild(b);
            var after = slider.closest(".webmap__range") || slider;
            after.parentNode.insertBefore(row, after.nextSibling);
        }
        b.textContent = "Play";
        b.setAttribute("aria-pressed", "false");
        if (slider.id) b.setAttribute("aria-controls", slider.id);
        function go(v) { slider.value = v; slider.dispatchEvent(new Event("input", { bubbles: true })); }
        function stop() {
            clearInterval(timer); timer = null;
            b.textContent = "Play"; b.setAttribute("aria-pressed", "false");
        }
        b.addEventListener("click", function () {
            if (timer) return stop();
            var min = +slider.min, max = +slider.max, step = +slider.step || 1;
            if (+slider.value >= max) go(min);
            b.textContent = "Pause"; b.setAttribute("aria-pressed", "true");
            timer = setInterval(function () {
                if (+slider.value >= max) return stop();
                go(Math.min(max, +slider.value + step));
            }, o.interval || 900);
        });
        ["pointerdown", "keydown"].forEach(function (ev) { slider.addEventListener(ev, function () { if (timer) stop(); }); });
        return { stop: stop };
    }

    /* ---------- guided tour ----------
       ctx.addTour(stops, { title })
         stops   [{ label, bounds: [[W,S],[E,N]], enter() }]: the camera goes to each stop in turn;
                 enter() runs on arrival (highlight, readout text)
       Adds "Tour: Previous / Next" with "2 of 5: label" between them (read out to screen readers).
       The reader moves through it at their own pace; with reduced motion the camera jumps. */
    function addTour(map, ctx, stops, o) {
        o = o || {};
        var box = ctx.fig.querySelector(".webmap__controls") || ctx.fig.querySelector(".webmap__panel");
        var row = document.createElement("p");
        row.className = "webmap__row webmap__tour";
        row.innerHTML = '<span class="webmap__label">' + (o.title || "Tour") + '</span>' +
            '<button type="button" class="btn btn--small" data-step="-1">Previous</button>' +
            '<button type="button" class="btn btn--small" data-step="1">Next</button>' +
            '<span class="webmap__tour-at mono" aria-live="polite"></span>';
        box.insertBefore(row, box.firstChild);
        var at = row.querySelector(".webmap__tour-at"), i = -1;
        function go(k) {
            i = (k + stops.length) % stops.length;
            var s = stops[i];
            at.textContent = (i + 1) + " of " + stops.length + ": " + s.label;
            map.fitBounds(s.bounds, { padding: 40, maxZoom: s.maxZoom || 10, duration: REDUCED ? 0 : 1600, essential: false });
            if (s.enter) s.enter();
        }
        row.addEventListener("click", function (e) {
            var b = e.target.closest("[data-step]");
            if (b) go(i < 0 && +b.getAttribute("data-step") > 0 ? 0 : i + +b.getAttribute("data-step"));
        });
        return { go: go };
    }

    /* ---------- "View as a globe" ----------
       Switches between the flat Web Mercator map and MapLibre's globe projection; useful for
       world maps, where Mercator exaggerates high latitudes. */
    function addGlobe(map, ctx) {
        var box = ctx.fig.querySelector(".webmap__controls") || ctx.fig.querySelector(".webmap__panel");
        var row = box.querySelector(".webmap__row");   // share the row of Play, if there is one
        if (!row) { row = document.createElement("p"); row.className = "webmap__row"; box.appendChild(row); }
        var b = document.createElement("button");
        b.type = "button";
        b.className = "btn btn--small";
        b.setAttribute("aria-pressed", "false");
        b.textContent = "View as a globe";
        row.appendChild(b);
        b.addEventListener("click", function () {
            var on = b.getAttribute("aria-pressed") !== "true";
            map.setProjection({ type: on ? "globe" : "mercator" });
            /* the globe fills about 90% of the map height; back to flat, the initial view */
            if (on) {
                var el = map.getContainer();
                var z = Math.max(map.getMinZoom(), Math.log2(0.9 * Math.min(el.clientWidth, el.clientHeight) * Math.PI / 512));
                if (REDUCED) map.jumpTo({ zoom: z }); else map.easeTo({ zoom: z, duration: 600 });
            } else {
                map.fitBounds(ctx.bounds, { padding: 12, animate: !REDUCED });
            }
            b.setAttribute("aria-pressed", String(on));
            b.textContent = on ? "View as a flat map" : "View as a globe";
            ctx.refresh();
        });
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
                b.addEventListener("click", function () { map.fitBounds(bounds, { padding: 12, bearing: 0, pitch: 0, animate: !REDUCED }); });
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
        if (!hasWebGL()) {
            fail(fig, "This browser cannot draw the interactive map (WebGL is off or not supported); the still image shows the same data.");
            return;
        }
        fig.classList.add("is-loading");
        loadLibrary().then(function (m) {
            var maplibregl = m.default || m;
            spec.ctx = mount(fig, spec, maplibregl);
            fig.classList.remove("is-loading");
        }).catch(function (err) {
            fail(fig, "The interactive map could not load here; the still image shows the same data.");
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
            if (spec && (spec.startOn === "interaction" || slowDevice())) {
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
