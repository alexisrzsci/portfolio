/* =========================================================
   SHARED BEHAVIOUR — loaded by every page (after data/portfolio.js)
   ---------------------------------------------------------
   Placeholders in the HTML are filled from window.PORTFOLIO:

     <div data-render="header">       site header + mobile menu
     <div data-render="footer">       contact block + footer
     <div data-render="facts">        home: evidence strip
     <div data-render="work">         home: case studies
     <div data-render="gis-feature">  home: featured map
     <div data-render="map-index">    home: list of coursework maps
     <ol  data-render="timeline">     home: experience & education
     <div data-render="side">         home: skills, volunteering, training
     <div data-render="atlas">        maps.html: map plates
     <nav data-render="contents">     case pages: in-page contents
     <div data-render="pager">        case pages: previous / next

   Components that work anywhere: [data-zoom] lightbox,
   .gallery, [data-tabs], [data-cv], .webmap[data-geojson].
   ========================================================= */

(function () {
    "use strict";

    var DRAFT_KEY = "portfolio-draft-v2";
    var BASE = window.PORTFOLIO;

    /* ---------- data (+ local editor draft, only on this computer) ---------- */

    var DATA = (function () {
        try {
            var draft = localStorage.getItem(DRAFT_KEY);
            if (draft) return { value: JSON.parse(draft), draft: true };
        } catch (e) { /* storage blocked */ }
        return { value: JSON.parse(JSON.stringify(BASE)), draft: false };
    })();
    var D = DATA.value;

    /* ---------- helpers ---------- */

    function esc(s) {
        return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
            .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function $(sel, root) { return (root || document).querySelector(sel); }
    function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
    function slots(name) { return $all('[data-render="' + name + '"]'); }
    function attrSize(o) { return o && o.width ? ' width="' + o.width + '" height="' + o.height + '"' : ""; }

    var PAGE = document.body.getAttribute("data-page") || "case";
    /* every page declares how far it is from the site root; data paths are root-relative */
    var ROOT = document.body.getAttribute("data-root") || "";
    /* light versions made by scripts/make_thumbs.py; the full image stays for case pages and the lightbox */
    var THUMBS = ["projects/alcantarilla/img/return-periods.webp", "projects/alcantarilla/img/preferential-flow.webp",
        "projects/earth-observation/img/culebra-severity.webp", "projects/beetles/img/specimen-trays.webp",
        "projects/hackabloom/img/route-1-map.webp", "projects/ecuador/img/andes-landscape.png"];
    function thumb(p) { return THUMBS.indexOf(p) >= 0 ? p.replace(/\.(webp|png|jpe?g)$/, ".thumb.webp") : p; }
    function mini(p) { return p ? p.replace(/(\.thumb)?\.(webp|png|jpe?g)$/, ".mini.webp") : p; }
    function u(p) { return !p || /^(https?:|mailto:|data:|#|\/)/.test(p) ? p : ROOT + p; }
    var HOME = PAGE === "home" ? "" : (ROOT || "./");

    /* the editor needs the untouched placeholders to save clean pages */
    var ORIGINALS = $all("[data-render]").map(function (el) { return el.innerHTML; });

    function published(list) { return (list || []).filter(function (p) { return p.status !== "draft"; }); }

    /* ---------- header ---------- */

    function navLinks() {
        return [
            { label: "Work", href: HOME + "#work", current: PAGE === "case" },
            { label: "Maps", href: ROOT + "maps/", current: PAGE === "maps" },
            { label: "Experience", href: HOME + "#experience", current: false },
            { label: "Contact", href: "#contact", current: false }
        ];
    }

    function renderHeader() {
        slots("header").forEach(function (slot) {
            var links = navLinks();
            var cv = D.site.cv ? '<a href="' + esc(u(D.site.cv)) + '">CV <span class="visually-hidden">(PDF)</span></a>' : "";
            slot.innerHTML =
                '<a class="skip-link" href="#main">Skip to content</a>' +
                '<header class="site-header"><div class="container site-header__bar">' +
                '<a class="brand" href="' + (HOME || "#top") + '"><span class="brand__name">' + esc(D.site.shortName) + '</span>' +
                '<span class="brand__role">' + esc(D.site.role) + "</span></a>" +
                '<nav class="nav" aria-label="Main">' +
                links.map(function (l) {
                    return '<a href="' + l.href + '"' + (l.current ? ' aria-current="page"' : "") + ">" + l.label + "</a>";
                }).join("") + cv + "</nav>" +
                '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu-panel">' +
                '<span class="menu-toggle__bars" aria-hidden="true"></span>Menu</button>' +
                "</div></header>" +
                '<div class="menu-panel" id="menu-panel" hidden>' +
                links.map(function (l) { return '<a href="' + l.href + '">' + l.label + "</a>"; }).join("") +
                (D.site.cv ? '<a href="' + esc(u(D.site.cv)) + '">CV (PDF)</a>' : "") +
                "</div>";

            var btn = $(".menu-toggle", slot), panel = $(".menu-panel", slot);
            function setOpen(open) {
                panel.hidden = !open;
                btn.setAttribute("aria-expanded", String(open));
                if (open) { var first = $("a", panel); if (first) first.focus(); }
            }
            btn.addEventListener("click", function () { setOpen(panel.hidden); });
            panel.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
            document.addEventListener("keydown", function (e) {
                if (e.key === "Escape" && !panel.hidden) { setOpen(false); btn.focus(); }
            });
            window.addEventListener("resize", function () { if (window.innerWidth > 900 && !panel.hidden) setOpen(false); });
        });
    }

    /* ---------- footer / contact ---------- */

    function renderFooter() {
        var s = D.site;
        slots("footer").forEach(function (slot) {
            var rows = [
                ["Email", "mailto:" + s.email, s.email],
                ["LinkedIn", s.linkedin, s.linkedin && s.linkedin.replace(/^https?:\/\/(www\.)?/, "")],
                ["GitHub", s.github, s.github && s.github.replace(/^https?:\/\//, "")],
                ["CV", s.cv, "Download PDF"]
            ].filter(function (r) { return r[1] && r[2]; });
            slot.innerHTML =
                '<footer class="site-footer" id="contact"><div class="container">' +
                '<div class="grid footer-grid">' +
                '<div><span class="kicker">Contact</span><h2>Open to research contracts, internships and GIS collaborations.</h2></div>' +
                '<div class="footer-links">' + rows.map(function (r) {
                    var ext = /^https?:/.test(r[1]) ? ' target="_blank" rel="noopener noreferrer"' : "";
                    return '<a href="' + esc(u(r[1])) + '"' + ext + "><span>" + r[0] + "</span><strong>" + esc(r[2]) + "</strong></a>";
                }).join("") + "</div></div>" +
                '<div class="footer-base"><span>' + esc(s.name) + ", " + esc(s.location) + "</span>" +
                "<span>Updated " + esc(s.updated) + "</span></div>" +
                "</div></footer>";
        });
    }

    /* ---------- home: evidence strip ---------- */

    function renderFacts() {
        slots("facts").forEach(function (slot) {
            slot.innerHTML = '<div class="facts"><dl>' + (D.facts || []).map(function (f) {
                return "<div><dt>" + esc(f.label) + "</dt><dd><strong>" + esc(f.title) + "</strong>" + esc(f.text) + "</dd></div>";
            }).join("") + "</dl></div>";
        });
    }

    /* ---------- home: case studies with different visual weights ---------- */

    function caseHTML(p, headingLevel) {
        var h = "h" + (headingLevel || 3);
        var lazy = p.weight === "lead" ? "" : ' loading="lazy"';
        return (
            '<article class="case case--' + esc(p.weight || "standard") + '" data-kind="projects" data-id="' + esc(p.id) + '">' +
            '<a class="case__media" href="' + esc(u(p.url)) + '" tabindex="-1" aria-hidden="true">' +
            '<img src="' + esc(u(thumb(p.image))) + '" alt=""' + attrSize(p) + lazy + ' decoding="async"></a>' +
            '<div class="case__body">' +
            '<span class="kicker case__kicker">' + esc(p.kicker) + "</span>" +
            "<" + h + '><a href="' + esc(u(p.url)) + '">' + esc(p.title) + "</a></" + h + ">" +
            '<p class="case__dek">' + (p.dek || "") + "</p>" +
            (p.facts && p.facts.length ? '<dl class="case__facts">' + p.facts.map(function (f) {
                return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>";
            }).join("") + "</dl>" : "") +
            '<a class="more" href="' + esc(u(p.url)) + '">Read the case study<span class="visually-hidden">: ' + esc(p.title) + '</span> <span aria-hidden="true">→</span></a>' +
            "</div></article>"
        );
    }

    function renderWork() {
        slots("work").forEach(function (slot) {
            slot.innerHTML = '<div class="work">' + published(D.projects).map(function (p) { return caseHTML(p); }).join("") + "</div>";
        });
    }

    /* ---------- home: featured map + index of coursework maps ---------- */

    /* the map marked "featured" (or the first non-coursework one) is shown large */
    function featuredMap() {
        var maps = D.maps || [];
        return maps.filter(function (x) { return x.featured; })[0] || maps.filter(function (x) { return !x.coursework; })[0] || maps[0];
    }

    function renderGisFeature() {
        var m = featuredMap();
        slots("gis-feature").forEach(function (slot) {
            if (!m) { slot.innerHTML = ""; return; }
            var link = m.url
                ? '<a class="more" href="' + esc(u(m.url)) + '">Read the case study <span aria-hidden="true">→</span></a>'
                : '<a class="more" href="' + ROOT + 'maps/#' + esc(m.id) + '">Open in the map atlas <span aria-hidden="true">→</span></a>';
            slot.innerHTML =
                '<div class="grid plate-feature" data-kind="maps" data-id="' + esc(m.id) + '">' +
                '<figure><div class="map-mat"><img src="' + esc(u(thumb(m.image))) + '" data-full="' + esc(u(m.image)) + '" alt="' + esc(m.alt) + '"' + attrSize(m) + ' loading="lazy" decoding="async" data-zoom></div>' +
                '<figcaption class="caption">' + esc(m.summary) + "</figcaption></figure>" +
                '<div class="plate-feature__text"><span class="kicker">' + esc(m.context) + "</span>" +
                '<h3 style="margin-top:var(--s-3)">' + esc(m.title) + "</h3>" +
                (m.text || []).map(function (t) { return '<p class="small" style="margin-top:var(--s-3)">' + esc(t) + "</p>"; }).join("") +
                factList([["Tool", m.tool], ["Analysis", m.analysis], ["Area", m.area]]) +
                '<p style="margin-top:var(--s-5)">' + link + "</p>" +
                "</div></div>";
        });
    }

    function renderMapIndex() {
        var f = featuredMap();
        var rest = (D.maps || []).filter(function (x) { return x !== f; });
        slots("map-index").forEach(function (slot) {
            if (!rest.length) { slot.innerHTML = ""; return; }
            slot.innerHTML =
                '<div class="map-index"><div class="map-index__head"><span class="kicker">More maps</span>' +
                '<a class="more" href="' + ROOT + 'maps/">Map atlas <span aria-hidden="true">→</span></a></div><ol>' +
                rest.map(function (m) {
                    return '<li data-kind="maps" data-id="' + esc(m.id) + '"><a href="' + ROOT + 'maps/#' + esc(m.id) + '">' +
                        '<img src="' + esc(u(mini(m.image))) + '" alt="" loading="lazy" decoding="async" width="88" height="68">' +
                        "<div><h3>" + esc(m.title) + "</h3><p>" + esc(m.summary) + "</p></div>" +
                        '<span class="meta">' + esc(m.label || m.context) + "</span></a></li>";
                }).join("") + "</ol></div>";
        });
    }

    function factList(rows) {
        rows = rows.filter(function (r) { return r[1]; });
        if (!rows.length) return "";
        return '<dl class="fact-list" style="margin-top:var(--s-5)">' + rows.map(function (r) {
            return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
        }).join("") + "</dl>";
    }

    /* ---------- home: experience ---------- */

    function renderTimeline() {
        slots("timeline").forEach(function (slot) {
            slot.innerHTML = (D.experience || []).map(function (e) {
                return "<li><time>" + esc(e.when) + "</time><div>" +
                    '<span class="mono group">' + esc(e.group) + "</span>" +
                    "<h3>" + esc(e.title) + "</h3>" +
                    '<p class="org">' + esc(e.org) + "</p>" +
                    (e.detail ? '<p class="detail">' + esc(e.detail) +
                        (e.link ? ' <a href="' + esc(u(e.link.href)) + '">' + esc(e.link.label) + ' <span aria-hidden="true">→</span></a>' : "") + "</p>" : "") +
                    "</div></li>";
            }).join("");
        });
    }

    function renderSide() {
        slots("side").forEach(function (slot) {
            slot.innerHTML = (D.side || []).map(function (b) {
                return '<section class="side-block"><h3>' + esc(b.title) + "</h3><ul>" + b.items.map(function (i) {
                    return "<li><strong>" + esc(i.name) + "</strong>" + (i.meta ? '<span class="meta">' + esc(i.meta) + "</span>" : "") +
                        '<span class="muted">' + esc(i.text) + "</span></li>";
                }).join("") + "</ul></section>";
            }).join("");
        });
    }

    /* ---------- maps.html: atlas plates ---------- */

    function plateFigure(m) {
        if (m.embed) return '<div class="embed"><iframe src="' + esc(u(m.embed)) + '" title="' + esc(m.title) + '" loading="lazy" allowfullscreen></iframe></div>';
        if (m.gallery && m.gallery.length > 1) {
            return '<div class="gallery" aria-roledescription="gallery" aria-label="' + esc(m.title) + '">' +
                m.gallery.map(function (g, i) {
                    return "<figure" + (i ? " hidden" : "") + '><div class="map-mat"><img src="' + esc(u(thumb(g.src))) + '" data-full="' + esc(u(g.src)) + '" alt="' + esc(g.caption) + '"' + attrSize(g) + ' loading="lazy" decoding="async" data-zoom></div>' +
                        '<figcaption class="caption">' + esc(g.caption) + "</figcaption></figure>";
                }).join("") +
                '<div class="gallery__controls"><button type="button" data-step="-1">← Previous</button>' +
                '<span class="gallery__count" aria-live="polite">1 / ' + m.gallery.length + "</span>" +
                '<button type="button" data-step="1">Next →</button></div></div>';
        }
        return '<div class="map-mat"><img src="' + esc(u(thumb(m.image))) + '" data-full="' + esc(u(m.image)) + '" alt="' + esc(m.alt) + '"' + attrSize(m) + ' loading="lazy" decoding="async" data-zoom></div>';
    }

    function renderAtlas() {
        slots("atlas").forEach(function (slot) {
            slot.innerHTML = (D.maps || []).map(function (m) {
                return '<article class="plate" id="' + esc(m.id) + '" data-kind="maps" data-id="' + esc(m.id) + '">' +
                    '<div class="grid plate__head"><span class="meta">' + (m.coursework ? "Coursework" : "") + "</span><div><h2>" + esc(m.title) + "</h2>" +
                    '<span class="meta">' + esc(m.context) + "</span></div></div>" +
                    '<div class="grid plate__body"><div class="plate__figure">' + plateFigure(m) + "</div>" +
                    '<div class="plate__text"><p><strong>' + esc(m.summary) + "</strong></p>" +
                    (m.text || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") +
                    factList([["Tool", m.tool], ["Analysis", m.analysis], ["Area", m.area]]) +
                    (m.url ? '<p style="margin-top:var(--s-5)"><a class="more" href="' + esc(u(m.url)) + '">' + (m.interactive ? "Interactive map and case study" : "Read the case study") + ' <span aria-hidden="true">→</span></a></p>' : "") +
                    "</div></div></article>";
            }).join("");
        });
    }

    /* ---------- case pages: in-page contents (with scroll position) ---------- */

    function renderContents() {
        slots("contents").forEach(function (slot) {
            var heads = $all(".case-article section[id] > h2");
            if (heads.length < 2) { slot.innerHTML = ""; return; }
            slot.innerHTML = '<span class="kicker">On this page</span>' + heads.map(function (h) {
                return '<a href="#' + h.parentNode.id + '">' + esc(h.textContent) + "</a>";
            }).join("");
            var links = $all("a", slot);
            function update() {
                var current = 0;
                heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < window.innerHeight * 0.3) current = i; });
                links.forEach(function (a, i) { a.classList.toggle("is-active", i === current); });
            }
            window.addEventListener("scroll", update, { passive: true });
            update();
        });
    }

    function renderPager() {
        slots("pager").forEach(function (slot) {
            var list = published(D.projects);
            var i = list.findIndex(function (p) { return p.id === slot.getAttribute("data-current"); });
            if (i < 0 || list.length < 2) { slot.innerHTML = ""; return; }
            var prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
            slot.innerHTML = '<nav class="pager" aria-label="More case studies">' +
                '<a href="' + esc(u(prev.url)) + '"><span class="meta">← Previous</span><strong>' + esc(prev.title) + "</strong></a>" +
                '<a href="' + esc(u(next.url)) + '"><span class="meta">Next →</span><strong>' + esc(next.title) + "</strong></a></nav>";
        });
    }

    /* ---------- components ---------- */

    function initGalleries() {
        $all(".gallery").forEach(function (g) {
            if (g.__ready) return; g.__ready = true;
            var figs = $all("figure", g), count = $(".gallery__count", g), cur = 0;
            $all("[data-step]", g).forEach(function (b) {
                b.addEventListener("click", function () {
                    figs[cur].hidden = true;
                    cur = (cur + Number(b.getAttribute("data-step")) + figs.length) % figs.length;
                    figs[cur].hidden = false;
                    count.textContent = (cur + 1) + " / " + figs.length;
                });
            });
        });
    }

    function initTabs() {
        $all("[data-tabs]").forEach(function (box, n) {
            var tabs = $all(".tabs__list button", box), panels = $all(".tabs__panel", box);
            $(".tabs__list", box).setAttribute("role", "tablist");
            tabs.forEach(function (t, i) {
                var id = "tab-" + n + "-" + i;
                t.id = id; t.type = "button"; t.setAttribute("role", "tab"); t.setAttribute("aria-controls", id + "-panel");
                panels[i].id = id + "-panel"; panels[i].setAttribute("role", "tabpanel"); panels[i].setAttribute("aria-labelledby", id);
                t.addEventListener("click", function () { show(i); });
                t.addEventListener("keydown", function (e) {
                    var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                    if (k) { e.preventDefault(); var j = (i + k + tabs.length) % tabs.length; show(j); tabs[j].focus(); }
                });
            });
            function show(i) {
                tabs.forEach(function (t, k) { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
                panels.forEach(function (p, k) { p.hidden = k !== i; });
            }
            show(0);
        });
    }

    function initLightbox() {
        var box = document.createElement("div");
        box.className = "lightbox"; box.hidden = true; box.setAttribute("data-ui", "");
        box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Enlarged image");
        box.innerHTML = '<button class="lightbox__close" type="button">Close ✕</button>' +
            '<button class="lightbox__size" type="button" aria-pressed="false" hidden>Actual size</button><figure><img alt=""><figcaption></figcaption></figure>';
        document.body.appendChild(box);
        var img = $("img", box), cap = $("figcaption", box), closeBtn = $(".lightbox__close", box), sizeBtn = $(".lightbox__size", box), opener = null;

        /* "Actual size": the image at its own pixels, scrolled with the mouse, the fingers or the arrow keys;
           only offered when the image is clearly larger than the screen. Selecting the image does the same. */
        function actual(on, at) {
            var fx = 0.5, fy = 0.5;
            if (at) { var r = img.getBoundingClientRect(); fx = (at.clientX - r.left) / r.width; fy = (at.clientY - r.top) / r.height; }
            box.classList.toggle("is-actual", on);
            sizeBtn.setAttribute("aria-pressed", String(on));
            sizeBtn.textContent = on ? "Fit to screen" : "Actual size";
            if (on) { box.scrollLeft = img.offsetWidth * fx - box.clientWidth / 2; box.scrollTop = img.offsetHeight * fy - box.clientHeight / 2; }
        }
        sizeBtn.addEventListener("click", function () { actual(!box.classList.contains("is-actual")); });
        img.addEventListener("click", function (e) { if (!sizeBtn.hidden) actual(!box.classList.contains("is-actual"), e); });
        img.addEventListener("load", function () { sizeBtn.hidden = !(img.naturalWidth > img.clientWidth * 1.3); });

        function open(t) {
            opener = t;
            actual(false); sizeBtn.hidden = true;
            img.src = t.getAttribute("data-full") || t.currentSrc || t.src; img.alt = t.alt;
            var fig = t.closest("figure"), fc = fig && $("figcaption", fig);
            cap.textContent = fc ? fc.textContent.replace(/\s+/g, " ").trim() : t.alt;
            box.hidden = false; closeBtn.focus();
        }
        function close() { box.hidden = true; actual(false); img.removeAttribute("src"); if (opener) opener.focus(); }

        box.addEventListener("click", function (e) { if (e.target === box || e.target === closeBtn) close(); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) close(); });

        function wire(root) {
            $all("img[data-zoom]", root).forEach(function (t) {
                if (t.__zoom) return; t.__zoom = true;
                t.tabIndex = 0; t.setAttribute("role", "button");
                t.setAttribute("aria-label", "Enlarge image" + (t.alt ? ": " + t.alt : ""));
                t.addEventListener("click", function () { if (!document.body.classList.contains("is-editing")) open(t); });
                t.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(t); } });
            });
        }
        wire(document);
        return wire;
    }

    /* before/after slider: <div class="compare" data-compare> two images + <input type="range"> */
    function initCompare() {
        $all("[data-compare]").forEach(function (box) {
            if (box.__ready) return; box.__ready = true;
            var range = $(".compare__range", box);
            function set() { box.style.setProperty("--pos", range.value + "%"); }
            range.addEventListener("input", set);
            set();
        });
    }

    function renderCv() {
        $all("[data-cv]").forEach(function (a) {
            if (D.site.cv) { a.setAttribute("href", u(D.site.cv)); a.hidden = false; } else a.hidden = true;
        });
    }


    /* ---------- render ---------- */

    function renderData() {
        renderFacts(); renderWork(); renderGisFeature(); renderMapIndex();
        renderTimeline(); renderSide(); renderAtlas(); renderPager();
        initGalleries();
        if (wireZoom) wireZoom(document);
    }

    var wireZoom = null;
    renderHeader();
    renderFooter();
    renderData();
    renderContents();
    renderCv();
    initTabs();
    initCompare();
    wireZoom = initLightbox();

    /* Arriving with #anchor: jump after generated content exists and again once images load */
    if (location.hash) {
        if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        var jump = function () {
            var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (t) t.scrollIntoView({ block: "start", behavior: "instant" });
        };
        jump();
        window.addEventListener("load", jump);
    }

    /* API for js/editor.js */
    window.Portfolio = {
        DRAFT_KEY: DRAFT_KEY,
        data: function () { return D; },
        setData: function (d) { D = d; renderData(); renderFooter(); renderHeader(); renderCv(); },
        isDraft: DATA.draft,
        originals: ORIGINALS,
        esc: esc
    };
})();
