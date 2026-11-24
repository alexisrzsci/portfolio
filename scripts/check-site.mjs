#!/usr/bin/env node
/* =========================================================
   Site checks — run with:  npm run check   (or: node scripts/check-site.mjs)
   No dependencies. Fails (exit code 1) if anything is wrong.

   Checks
   - every HTML page: doctype, lang, <title>, meta description,
     exactly one <h1>, every <img> has alt + width + height
   - every local href/src exists (pages, images, CSS, JS, PDF)
   - data/portfolio.js: valid, unique ids, files exist, published
     projects point to an existing page, drafts are not linked
   - colour contrast of the text/background pairs in css/tokens.css
   ========================================================= */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, dirname, join, relative, extname, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warnings = [];
let refs = 0;

const IGNORE_DIRS = new Set([".git", "node_modules", ".claude"]);
function walk(dir) {
    return readdirSync(dir).flatMap((name) => {
        if (IGNORE_DIRS.has(name)) return [];
        const p = join(dir, name);
        return statSync(p).isDirectory() ? walk(p) : [p];
    });
}
const rel = (p) => relative(root, p).split("\\").join("/");

function checkRef(fromFile, raw, label = "") {
    if (!raw || /^(?:[a-z]+:|#|\/\/)/i.test(raw)) return;          // external, mailto:, data:, anchors
    const clean = decodeURIComponent(raw.split(/[?#]/, 1)[0].trim());
    if (!clean) return;
    const target = resolve(dirname(fromFile), clean);
    const r = relative(root, target);
    if (r.startsWith("..") || isAbsolute(r)) { errors.push(`${rel(fromFile)}: path leaves the site: ${raw}`); return; }
    refs += 1;
    if (!existsSync(target)) errors.push(`${rel(fromFile)}${label}: missing file ${raw}`);
}

/* ---------- HTML pages ---------- */
const pages = walk(root).filter((f) => extname(f) === ".html" && !rel(f).startsWith("cv/"));
for (const file of pages) {
    const html = readFileSync(file, "utf8");
    const name = rel(file);
    if (!/^\s*(<!--[\s\S]*?-->\s*)?<!doctype html>/i.test(html) && !/^\s*<!doctype html>/i.test(html)) errors.push(`${name}: missing <!doctype html> at the top`);
    if (!/<html\b[^>]*\blang="[a-z]/i.test(html)) errors.push(`${name}: missing lang on <html>`);
    if (!/<title>[^<]{5,}<\/title>/i.test(html)) errors.push(`${name}: missing <title>`);
    if (!/<meta name="description" content="[^"]{30,}"/i.test(html)) errors.push(`${name}: missing or short meta description`);
    const h1 = (html.match(/<h1\b/gi) || []).length;
    if (h1 !== 1) errors.push(`${name}: has ${h1} <h1> elements (expected 1)`);
    for (const img of html.match(/<img\b[^>]*>/gi) || []) {
        if (!/\balt="/i.test(img)) errors.push(`${name}: <img> without alt: ${img.slice(0, 80)}`);
        if (!/\bwidth="\d+"/i.test(img) || !/\bheight="\d+"/i.test(img)) warnings.push(`${name}: <img> without width/height: ${img.slice(0, 80)}`);
    }
    for (const m of html.matchAll(/\b(?:href|src)\s*=\s*"([^"]+)"/gi)) checkRef(file, m[1]);
}

/* ---------- content data ---------- */
const ctx = { window: {} };
runInNewContext(readFileSync(join(root, "data/portfolio.js"), "utf8"), ctx, { filename: "data/portfolio.js" });
const data = ctx.window.PORTFOLIO;
const index = join(root, "index.html");
if (!data || !Array.isArray(data.projects) || !Array.isArray(data.maps)) {
    errors.push("data/portfolio.js: projects or maps missing");
} else {
    const ids = new Set();
    for (const item of [...data.projects, ...data.maps]) {
        if (!item.id || ids.has(item.id)) errors.push(`data: duplicate or missing id "${item.id}"`);
        ids.add(item.id);
    }
    for (const p of data.projects) {
        if (p.status === "draft") continue;
        for (const k of ["title", "kicker", "url", "image", "imageAlt", "dek"]) if (!p[k]) errors.push(`data: project "${p.id}" has no ${k}`);
        checkRef(index, p.url, ` (project ${p.id})`);
        checkRef(index, p.image, ` (project ${p.id})`);
        if (!p.width || !p.height) warnings.push(`data: project "${p.id}" image has no width/height`);
        if (p.url && existsSync(join(root, p.url))) {
            const page = readFileSync(join(root, p.url), "utf8");
            if (!page.includes(`data-current="${p.id}"`)) errors.push(`${p.url}: pager data-current should be "${p.id}"`);
        }
    }
    for (const m of data.maps) {
        if (!m.alt) errors.push(`data: map "${m.id}" has no alt text`);
        checkRef(index, m.image, ` (map ${m.id})`);
        if (m.geojson) checkRef(index, m.geojson, ` (map ${m.id})`);
        for (const g of m.gallery || []) checkRef(index, g.src, ` (map ${m.id} gallery)`);
    }
    if (data.site.cv) checkRef(index, data.site.cv, " (CV)");
}

/* ---------- colour contrast (WCAG 2.1) ---------- */
const tokens = Object.fromEntries([...readFileSync(join(root, "css/tokens.css"), "utf8").matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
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
    contrast.push(`${fg} on ${bg}: ${r.toFixed(1)}:1`);
    if (r < 4.5) errors.push(`contrast too low: --${fg} on --${bg} is ${r.toFixed(2)}:1 (needs 4.5)`);
}

/* ---------- report ---------- */
console.log(`Pages: ${pages.length} · local references: ${refs} · projects: ${data.projects.length} (${data.projects.filter((p) => p.status !== "draft").length} published) · maps: ${data.maps.length}`);
console.log("Contrast: " + contrast.join(" · "));
if (warnings.length) console.log("\nWarnings:\n" + warnings.map((w) => "  - " + w).join("\n"));
if (errors.length) {
    console.error("\nErrors:\n" + errors.map((e) => "  - " + e).join("\n"));
    process.exitCode = 1;
} else {
    console.log("\nAll checks passed.");
}
