# AGENTS.md

One-page portfolio: Svelte 5 + Carbon Components Svelte, bundled by Rollup into `public/build/`. Client-only (code reads `window` at module level); no SSR, no tests.

## Content

- Site content lives in `src/data.json`. Localized fields are objects keyed by locale (`{ "en": …, "de": … }`), read via `$localString`.
- UI strings live in `public/lang/{en,de}.json`, fetched at runtime by `src/services/i18n.js`. Add a key to both files.

## Svelte

- Our components use runes: `$props`, `$state`, `$derived`, snippets, `onclick`, `class={{ … }}`. The build stays free of warnings from `src/`; keep it that way.
- Carbon and `carbon-icons-svelte` still ship legacy-mode components. Talk to them through props:
  - DOM events: pass `onclick` (Carbon spreads it onto the element).
  - Dispatched events (e.g. `RadioButtonGroup` change): use a function binding, `bind:selected={() => value, setValue}`.
  - Named slots: pass a snippet of the same name (`{#snippet skipToContent()}`).
- Icons: `import Printer from "carbon-icons-svelte/lib/Printer.svelte"`; size via the `size` prop.

## Styling

- Carbon is v11-era: classes are `bx--*`, tokens are `--cds-*` v11 names (`--cds-text-secondary`, `--cds-interactive`, `--cds-layer-01`, `--cds-body-compact-01-font-size`). Confirm a token exists with `grep -- '--cds-name:' node_modules/carbon-components-svelte/css/all.css` before using it.
- Theme is `theme="system"` on `<html>` (follows the OS). The lighter tile variant is the `tile--light` class in `public/global.css`.
- `public/print.css` styles the printable CV; `hide-on-print` / `show-on-print` toggle elements.

## Build

- `npm run build` / `npm run dev` (Node >= 22.22, required by Rollup 5).
- `rollup.config.js` has its own small `css` plugin: it concatenates imported stylesheets (Carbon first, then component CSS) into `bundle.css`, and strips Carbon's CDN `@font-face` rules because IBM Plex is self-hosted in `public/fonts/`.
- `npm start` (sirv, production mode) caches file sizes at startup: restart it after every rebuild, or the browser gets `ERR_CONTENT_LENGTH_MISMATCH` and an unstyled page.

## Content-Security-Policy

The CSP meta tag in `public/index.html` is deliberate; leave it unchanged unless the user asks. It blocks the projects RSS feed (`data.projectsFeed`), so "Error loading projects" is expected.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and rsyncs `public/` to the server. Merging is a production release.
