#!/usr/bin/env node
/* =========================================================
   Build: site/ -> _site/ (what GitHub Pages publishes)
   Run with:  npm run build
   No dependencies.

   - copies site/ as it is, except the page editor and the
     project template (they only work locally)
   - removes the editor <script> tag from every page
   - writes a small redirect page for every old URL, so links
     that were already sent keep working (see REDIRECTS)
   ========================================================= */

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { REDIRECTS } from "./redirects.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "site");
const out = join(root, "_site");


const SKIP = [/^projects\/_template(\/|$)/, /^shared\/js\/editor\.js$/];
const rel = (p) => relative(src, p).split("\\").join("/");

rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true, filter: (p) => !SKIP.some((re) => re.test(rel(p))) });

function walk(dir) {
    return readdirSync(dir).flatMap((n) => {
        const p = join(dir, n);
        return statSync(p).isDirectory() ? walk(p) : [p];
    });
}

let pages = 0;
for (const file of walk(out).filter((f) => f.endsWith(".html"))) {
    const html = readFileSync(file, "utf8");
    const clean = html.replace(/[ \t]*<script src="[^"]*editor\.js[^"]*"><\/script>\r?\n?/g, "");
    if (clean !== html) writeFileSync(file, clean);
    pages += 1;
}

const redirect = (to, depth) => {
    const target = "../".repeat(depth) + to;
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="https://alexisrzsci.github.io/portfolio/${to}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
</head>
<body><p>This page has moved to <a href="${target}">${to}</a>.</p></body>
</html>
`;
};

for (const [from, to] of Object.entries(REDIRECTS)) {
    const file = join(out, from);
    if (existsSync(file)) throw new Error(`redirect would overwrite a real page: ${from}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, redirect(to, from.split("/").length - 1));
}

writeFileSync(join(out, ".nojekyll"), "");
console.log(`Built _site/: ${pages} pages, ${Object.keys(REDIRECTS).length} redirects.`);
