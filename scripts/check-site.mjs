#!/usr/bin/env node
/* =========================================================
   Site checks. Run with:  npm run check   (builds first)
   No dependencies. Exit code 1 if anything is wrong.

   On the built site (_site/):
   - pages: doctype, lang, <title>, meta description, one <h1>,
     every <img> has alt, width and height, and the declared
     size matches the real file; no editor in the published site
   - every local href/src/poster/data-* path exists
   - redirects: every old URL exists and points to a real page
   - content/portfolio.js: unique ids, files exist, pages exist,
     pager data-current matches
   - interactive maps: poster, script and data files exist, JSON
     parses, GeoJSON has features, file-size budgets
   - home page weight before any map is opened (< 1.5 MB)
   - colour contrast of the token pairs in shared/css/tokens.css
   ========================================================= */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { REDIRECTS } from "./redirects.mjs";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const root = join(repo, "_site");
if (!existsSync(root)) { console.error("_site/ not found: run npm run build"); process.exit(1); }

const errors = [];
const warnings = [];
let refs = 0;
const KB = 1024, MB = 1024 * 1024;
const BUDGET = { dataFile: 2 * MB, image: 1.2 * MB, home: 1.5 * MB };

const walk = (dir) => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
});
const rel = (p) => relative(root, p).split("\\").join("/");
const files = walk(root);

/* ---------- image size from the file header (PNG, JPEG, WebP) ---------- */
function imageSize(file) {
    const b = readFileSync(file);
    if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
    if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
        const kind = b.toString("ascii", 12, 16);
        if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
        if (kind === "VP8L") { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
        if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
        let i = 2;
        while (i < b.length) {
            if (b[i] !== 0xff) { i++; continue; }
            const m = b[i + 1], len = b.readUInt16BE(i + 2);
            if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
            i += 2 + len;
        }
    }
    return null;
}

function target(fromFile, raw) {
    if (!raw || /^(?:[a-z]+:|#|\/\/)/i.test(raw)) return null;
    const clean = decodeURIComponent(raw.split(/[?#]/, 1)[0].trim());
    if (!clean) return null;
    let t = resolve(dirname(fromFile), clean);
    if (clean.endsWith("/")) t = join(t, "index.html");
    return t;
}
function checkRef(fromFile, raw, label = "") {
    const t = target(fromFile, raw);
    if (!t) return null;
    const r = relative(root, t);
    if (r.startsWith("..") || isAbsolute(r)) { errors.push(`${rel(fromFile)}: path leaves the site: ${raw}`); return null; }
    refs += 1;
    if (!existsSync(t)) { errors.push(`${rel(fromFile)}${label}: missing file ${raw}`); return null; }
    return t;
}
function checkSize(file, w, h, where) {
    const s = imageSize(file);
    if (!s) return;
    if (+w !== s[0] || +h !== s[1]) errors.push(`${where}: ${rel(file)} declared ${w}×${h}, real ${s[0]}×${s[1]}`);
}

/* ---------- pages ---------- */
const redirectFiles = new Set(Object.keys(REDIRECTS).map((f) => join(root, f)));
const pages = files.filter((f) => extname(f) === ".html" && !redirectFiles.has(f));
for (const file of pages) {
    const html = readFileSync(file, "utf8");
    const name = rel(file);
    if (!/^\s*<!doctype html>/i.test(html)) errors.push(`${name}: missing <!doctype html>`);
    if (!/<html\b[^>]*\blang="[a-z]/i.test(html)) errors.push(`${name}: missing lang on <html>`);
    if (!/<title>[^<]{5,}<\/title>/i.test(html)) errors.push(`${name}: missing <title>`);
    if (!/<meta name="description" content="[^"]{30,}"/i.test(html)) errors.push(`${name}: missing or short meta description`);
    const h1 = (html.match(/<h1\b/gi) || []).length;
    if (h1 !== 1) errors.push(`${name}: has ${h1} <h1> elements (expected 1)`);
    if (/editor\.js/.test(html)) errors.push(`${name}: the page editor reaches the published site`);
    if (!/<body[^>]*data-root="/.test(html)) errors.push(`${name}: <body> has no data-root`);
    for (const img of html.match(/<img\b[^>]*>/gi) || []) {
        if (!/\balt="/i.test(img)) errors.push(`${name}: <img> without alt: ${img.slice(0, 80)}`);
        const w = img.match(/\bwidth="(\d+)"/i), h = img.match(/\bheight="(\d+)"/i), s = img.match(/\bsrc="([^"]+)"/i);
        if (!w || !h) { warnings.push(`${name}: <img> without width/height: ${img.slice(0, 80)}`); continue; }
        const t = s && target(file, s[1]);
        if (t && existsSync(t)) checkSize(t, w[1], h[1], name);
    }
    for (const m of html.matchAll(/\b(?:href|src|poster|data-src|data-poster|data-script)\s*=\s*"([^"]+)"/gi)) checkRef(file, m[1]);
}

/* ---------- redirects ---------- */
for (const [from, to] of Object.entries(REDIRECTS)) {
    const f = join(root, from);
    if (!existsSync(f)) { errors.push(`redirect missing: ${from}`); continue; }
    const html = readFileSync(f, "utf8");
    const m = html.match(/url=([^"]+)"/);
    if (!m) { errors.push(`redirect ${from}: no target`); continue; }
    checkRef(f, m[1], " (redirect)");
    if (!m[1].endsWith(to)) errors.push(`redirect ${from}: points to ${m[1]}, expected ${to}`);
}
if (!existsSync(join(root, "assets/CV-Alexis-Rodriguez.pdf"))) errors.push("assets/CV-Alexis-Rodriguez.pdf must keep its URL");

/* ---------- content ---------- */
const ctx = { window: {} };
runInNewContext(readFileSync(join(root, "content/portfolio.js"), "utf8"), ctx, { filename: "content/portfolio.js" });
const data = ctx.window.PORTFOLIO;
const index = join(root, "index.html");
if (!data || !Array.isArray(data.projects) || !Array.isArray(data.maps)) {
    errors.push("content/portfolio.js: projects or maps missing");
} else {
    const ids = new Set();
    for (const item of [...data.projects, ...data.maps]) {
        if (!item.id || ids.has(item.id)) errors.push(`content: duplicate or missing id "${item.id}"`);
        ids.add(item.id);
    }
    for (const p of data.projects) {
        if (p.status === "draft") continue;
        for (const k of ["title", "url", "image", "imageAlt", "dek"]) if (!p[k]) errors.push(`content: project "${p.id}" has no ${k}`);
        const page = checkRef(index, p.url, ` (project ${p.id})`);
        const img = checkRef(index, p.image, ` (project ${p.id})`);
        if (img && p.width) checkSize(img, p.width, p.height, `content project ${p.id}`);
        if (page && !readFileSync(page, "utf8").includes(`data-current="${p.id}"`)) errors.push(`${p.url}: pager data-current should be "${p.id}"`);
    }
    for (const m of data.maps) {
        if (!m.alt) errors.push(`content: map "${m.id}" has no alt text`);
        const img = checkRef(index, m.image, ` (map ${m.id})`);
        if (img && m.width) checkSize(img, m.width, m.height, `content map ${m.id}`);
        if (m.url) checkRef(index, m.url, ` (map ${m.id})`);
        for (const g of m.gallery || []) {
            const t = checkRef(index, g.src, ` (map ${m.id} gallery)`);
            if (t && g.width) checkSize(t, g.width, g.height, `content map ${m.id} gallery`);
        }
    }
    for (const z of data.areas || []) {
        if (z.outline) checkRef(index, z.outline, ` (area ${z.id})`);
    }
    if (data.site.cv) checkRef(index, data.site.cv, " (CV)");
}

/* ---------- map data and file sizes ---------- */
let dataFiles = 0;
for (const f of files) {
    const r = rel(f), size = statSync(f).size;
    if (/\/data\/[^/]+\.(geo)?json$/.test(r)) {
        dataFiles += 1;
        try {
            const j = JSON.parse(readFileSync(f, "utf8"));
            if (j.type === "FeatureCollection" && !(j.features || []).length) errors.push(`${r}: GeoJSON without features`);
        } catch (e) { errors.push(`${r}: invalid JSON (${e.message})`); }
    }
    if (/\/data\//.test(r) && size > BUDGET.dataFile) errors.push(`${r}: ${(size / MB).toFixed(1)} MB, over the ${BUDGET.dataFile / MB} MB budget for map data`);
    if (/\.(webp|png|jpe?g)$/i.test(r) && size > BUDGET.image) warnings.push(`${r}: image of ${(size / MB).toFixed(1)} MB`);
}

/* ---------- home weight before any map is opened ---------- */
{
    const html = readFileSync(index, "utf8");
    const used = new Set([index]);
    for (const m of html.matchAll(/<(?:link|script)\b[^>]*(?:href|src)="([^"]+)"/gi)) { const t = target(index, m[1]); if (t && existsSync(t)) used.add(t); }
    /* what site.js puts on the home page: a .thumb.webp next to an image replaces it; maps in the list use .mini.webp */
    const light = (p, kind) => {
        const alt = p && p.replace(/(\.thumb)?\.(webp|png|jpe?g)$/i, kind);
        const t = alt && target(index, alt);
        return t && existsSync(t) ? alt : p;
    };
    const featured = (data.maps || []).find((m) => m.featured) || (data.maps || [])[0];
    const imgs = [data.site && data.site.portrait,
        ...data.projects.filter((p) => p.status !== "draft").map((p) => light(p.image, ".thumb.webp")),
        featured && light(featured.image, ".thumb.webp"),
        ...(data.maps || []).filter((m) => m !== featured).map((m) => light(m.image, ".mini.webp"))];
    for (const p of imgs) if (p && p.endsWith(".mini.webp") && !existsSync(target(index, p))) errors.push(`home: missing ${p} (run scripts/make_thumbs.py)`);
    for (const m of html.matchAll(/<img\b[^>]*src="([^"]+)"/gi)) imgs.push(m[1]);
    for (const p of imgs) { const t = target(index, p); if (t && existsSync(t)) used.add(t); }
    const total = [...used].reduce((s, f) => s + statSync(f).size, 0);
    console.log(`Home page weight (HTML, CSS, JS, preloaded fonts, images; no maps): ${(total / KB).toFixed(0)} KB`);
    if (total > BUDGET.home) errors.push(`home page is ${(total / MB).toFixed(2)} MB, over the 1.5 MB budget`);
}

/* ---------- colour contrast (WCAG 2.1) ---------- */
const tokens = Object.fromEntries([...readFileSync(join(root, "shared/css/tokens.css"), "utf8").matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [["text", "bg"], ["text", "surface"], ["muted", "bg"], ["muted", "surface"], ["primary", "bg"], ["accent", "bg"], ["accent", "surface"], ["primary-ink", "primary"]];
const contrast = [];
for (const [fg, bg] of pairs) {
    if (!tokens[fg] || !tokens[bg]) { errors.push(`tokens.css: missing --${fg} or --${bg}`); continue; }
    const r = ratio(tokens[fg], tokens[bg]);
    contrast.push(`${fg}/${bg} ${r.toFixed(1)}`);
    if (r < 4.5) errors.push(`contrast too low: --${fg} on --${bg} is ${r.toFixed(2)}:1 (needs 4.5)`);
}

/* ---------- report ---------- */
console.log(`Pages: ${pages.length} · redirects: ${Object.keys(REDIRECTS).length} · local references: ${refs} · map data files: ${dataFiles} · projects: ${data.projects.length} · maps: ${data.maps.length}`);
console.log("Contrast: " + contrast.join(" · "));
if (warnings.length) console.log("\nWarnings:\n" + warnings.map((w) => "  - " + w).join("\n"));
if (errors.length) {
    console.error("\nErrors:\n" + errors.map((e) => "  - " + e).join("\n"));
    process.exitCode = 1;
} else {
    console.log("\nAll checks passed.");
}
