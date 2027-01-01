# AGENTS.md

Portfolio with a one-page home, snippet pages and a links page: Svelte 5 + Carbon Components Svelte, bundled by Rollup into `public/build/`. Client-only (code reads `window` at module level); no SSR, no tests. Crawlers without JavaScript get a generated static copy of each page (see "SEO").

## Content

- Content lives in Directus (`https://directus.kdomaratius.de`). `scripts/fetch-content.js` runs before every build/dev and writes the gitignored `src/content.json`; the app imports it at build time, so the browser never calls Directus (and the CSP stays untouched).
- Content changes need a rebuild: the deploy workflow listens for the `content-changed` repository dispatch.
- Only `published` experiences and projects are shown; the public role can also read drafts, so the filter lives in the script.
- Snippets (`/snippets`, `/snippets/<slug>`) are the `published` items of the Directus `post` collection, moved here from tequilian.de. `scripts/render-markdown.js` turns their Markdown into highlighted HTML at build time. Images belong in the Directus `Website` folder. `scripts/download-images.js` downloads every `/assets/<id>` image a post links to into the gitignored `public/assets/` as WebP, so the browser never loads from Directus. Files are not public: the build reads them with `DIRECTUS_TOKEN` (API-only user `Website build`). Without the token a local build keeps the last `src/content.json`.
- The pictures in the hero come from the file fields of the Directus singleton `me`: `image_file` on small screens, `image_file_portrait` on larger ones and in the JSON-LD. They take the same way through `scripts/download-images.js`. The URL fields `image` and `image_portrait` are not used here.
- Projects come from the collection `project`: sorted by `sort`, then newest `year`. Without a translated name the name is derived from the URL (repository or domain); projects without a URL are left out.
- Links (`/links`), moved here from tequilian.de, are the `published` items of the Directus `bookmarks` collection (`note` is a short text shown on the card; `favorite` ones also appear on the home page; `category` is not shown yet). `scripts/fetch-links.js` reads each site's Open Graph tags at build time into the gitignored `src/link-previews.json`; a site that cannot be read shows its host name. Visitors must not load anything from the linked sites: the script re-encodes each preview image to WebP with `sharp` (the source is untrusted, so never publish its original bytes, least of all SVG) into the gitignored `public/link-previews/`.
- Snippet and project tags that are highlighted skills in Directus (`isHightlighted`) are shown in bold.
- Directus caches API responses for 5 minutes per user and query, and ignores no-cache headers. `items()` in `scripts/directus.js` gets around that with a `limit` that is new in every build; use it for every request, and pass no `limit` yourself.
- Localized fields are `{ de, en }` objects (the script maps `de-DE`/`en-GB`, falling back to any present locale), read via `$localString`.
- The imprint and privacy policy come from the Directus singleton `global` (rich text) and open as dialogs in the footer (`components/legalText.svelte`).
- `src/config.js` holds what Directus lacks: short name, email, default language.
- UI strings live in `public/lang/{en,de}.json`, fetched at runtime by `src/services/i18n.js`. Add a key to both files.
- The address decides the language: German (`defaultLanguage`) has no prefix, English lives under `/en` (`src/services/paths.js`). Write internal links with `localHref("/snippets")`. Links load a new page, so the language never changes at runtime. Snippet posts are English in both versions.
- `about` is HTML from a rich-text field, rendered with `{@html}`.

## Svelte

- Our components use runes: `$props`, `$state`, `$derived`, snippets, `onclick`, `class={{ … }}`. The build stays free of warnings from `src/`; keep it that way.
- Carbon and `carbon-icons-svelte` still ship legacy-mode components. Talk to them through props:
  - DOM events: pass `onclick` (Carbon spreads it onto the element).
  - Dispatched events (e.g. `RadioButtonGroup` change): use a function binding, `bind:selected={() => value, setValue}`.
  - Named slots: pass a snippet of the same name (`{#snippet skipToContent()}`).
- Icons: `import Printer from "carbon-icons-svelte/lib/Printer.svelte"`; size via the `size` prop.

- `svelte-routing` passes route params through a legacy slot: `{#snippet children({ params })}`.
- Pages describe themselves with `<Meta page={…} />`, using the page functions in `services/head.js`. Asset URLs start with `/`, because pages are nested.

## SEO

- `scripts/build-pages.js` runs after the content scripts and writes one HTML file per page and language (`public/index.html`, `snippets.html`, `snippets/<slug>.html`, `links.html`, the same as `en.html` and `en/…`, and one `404.html`), `sitemap.xml` and `feed.xml`. All are gitignored; the template is `src/index.html`.
- `src/services/head.js` is the single source for titles, descriptions, Open Graph tags and JSON-LD, used by both that script and the app. It must stay free of browser APIs. `<Meta>` renders them in `<svelte:head>`.
- The static copy (`#static-page` and `<head>` elements marked `data-static`) is hidden while JavaScript is available and removed when the app starts. A new page needs a page function in `head.js`, an entry in `build-pages.js` (both languages link to each other with `hreflang`) and a route in `App.svelte`.
- `scripts/describe.js` derives a post's description from its prose; a paragraph `by [name](url)` counts as the credit for a source and ends up in `isBasedOn`.
- The server behind the proxy already serves `/snippets/x` from `snippets/x.html`; no proxy rule is needed. Unknown addresses get the home page with status 200.
- Browsers and the proxy cache scripts and styles for hours, so `build-pages.js` adds a version per build to their addresses in the template (written with single quotes).

## Styling

- Carbon is v11-era: classes are `bx--*`, tokens are `--cds-*` v11 names (`--cds-text-secondary`, `--cds-interactive`, `--cds-layer-01`, `--cds-body-compact-01-font-size`). Confirm a token exists with `grep -- '--cds-name:' node_modules/carbon-components-svelte/css/all.css` before using it.
- Theme is `theme="system"` on `<html>` (follows the OS). The lighter tile variant is the `tile--light` class in `public/global.css`.
- `public/print.css` styles the printable CV; `hide-on-print` / `show-on-print` toggle elements.

## Build

- `npm run build` / `npm run dev` (Node >= 22.22, required by Rollup 5).
- `rollup.config.js` has its own small `css` plugin: it concatenates imported stylesheets (Carbon first, then component CSS) into `bundle.css`, and strips Carbon's CDN `@font-face` rules because IBM Plex is self-hosted in `public/fonts/`.
- `npm start` (sirv, production mode) caches file sizes at startup: restart it after every rebuild, or the browser gets `ERR_CONTENT_LENGTH_MISMATCH` and an unstyled page.

## Content-Security-Policy

The CSP meta tag in `src/index.html` is deliberate; leave it unchanged unless the user asks.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and rsyncs `public/` to the server. Merging is a production release.
