# Notes for working on this repository

- Static site; `site/` is what gets published. No framework. Run `npm run check` before committing.
- Website text is in English, plain and factual: no slogans, no "passionate / leveraging / cutting-edge /
  journey", no long dashes. Label coursework as coursework and credit other people's code and team work.
- Never change a published figure without checking its source; if two sources disagree, say so on the page.
- Interactive maps: add them with `WebMap.define()` in the project's `map.js`; hover values must come from
  data, not from image colours. No API keys, no Earth Engine tile URLs.
- Heavy data, originals and credentials stay out of the repository; `analysis/` holds only the scripts.
- Old URLs must keep working: add a line to `scripts/redirects.mjs` when a page moves.
- The CV is one page: edit `cv/CV-Alexis-Rodriguez.html` and re-export the PDF to `site/assets/`.
