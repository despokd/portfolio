// Writes a static HTML file per page, the sitemap and the feed into public/,
// so crawlers and link previews that run no JavaScript see the content.
// The app replaces the static copy as soon as it starts (src/App.svelte).
//
// Runs after scripts/fetch-content.js, before `npm run build` / `dev`.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import config from "../src/config.js";
import {
  headElements,
  homePage,
  notFoundPage,
  snippetPage,
  snippetsPage,
} from "../src/services/head.js";

const PUBLIC = new URL("../public/", import.meta.url);
const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

const locale = config.defaultLanguage;
const template = await read("../src/index.html");
const content = JSON.parse(await read("../src/content.json"));
const texts = JSON.parse(await read(`../public/lang/${locale}.json`));

const absolute = (path) => new URL(path, config.url).href;
const escape = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
const link = (href, text) => `<a href="${escape(href)}">${escape(text)}</a>`;
const time = (date) => `<time datetime="${date}">${date}</time>`;

function renderHead(page) {
  return [{ tag: "title", attributes: {}, text: page.title }, ...headElements(page)]
    .map(({ tag, attributes, text }) => {
      const attrs = Object.entries(attributes)
        .map(([name, value]) => ` ${name}="${escape(value)}"`)
        .join("");
      const start = `\t<${tag}${attrs} data-static>`;
      if (text === undefined) return start;
      // the content of a script is not HTML, so it must not be escaped
      return `${start}${tag === "script" ? text : escape(text)}</${tag}>`;
    })
    .join("\n");
}

/** Insert head and body into the template; functions keep `$` literal. */
function renderPage(page, body) {
  return template
    .replace(/<html lang="[^"]*"/, () => `<html lang="${page.locale}"`)
    .replace("</head>", () => `\n${renderHead(page)}\n</head>`)
    .replace(
      /<body>\s*<\/body>/,
      () => `<body>
<div id="static-page">
<header><nav>${link("/", content.name)} ${link("/snippets", texts.snippets.title)}</nav></header>
<main>
${body}
</main>
</div>
</body>`
    );
}

const snippetList = (snippets) =>
  list(
    snippets.map(
      (snippet) =>
        `${link(`/snippets/${snippet.slug}`, snippet.title)} ${time(snippet.date)}`
    )
  );

function homeBody() {
  const month = (date) => date.slice(0, 7);
  const jobs = [...content.cv]
    .sort((a, b) => b.from.localeCompare(a.from))
    .map((job) => {
      const period = `${month(job.from)} – ${job.to ? month(job.to) : texts.app.now}`;
      return `${escape(job.title[locale])}, ${escape(job.institution[locale])} (${period})`;
    });

  return `<h1>${escape(content.name)}</h1>
<p>${escape(content.slogan[locale])}</p>
${content.about[locale]}
<h2>${escape(texts.cv.title)}</h2>
${list(jobs)}
<h2>${escape(texts.skills.title)}</h2>
${list(content.skills.map((skill) => escape(skill.name[locale])))}
<h2>${escape(texts.snippets.title)}</h2>
${snippetList(content.snippets.slice(0, 4))}
<p>${link("/snippets", texts.snippets.all)}</p>
<h2>Links</h2>
${list(content.socials.map(({ name, url }) => link(url, name)))}`;
}

const snippetBody = (snippet) => `<article>
<h1>${escape(snippet.title)}</h1>
<p>${time(snippet.date)}, ${link("/", content.name)}</p>
${list(snippet.tags.map((tag) => escape(tag.name.en)))}
${snippet.html}
</article>`;

function sitemap() {
  const changed = (snippet) => snippet.modified ?? snippet.date;
  const latest = content.snippets.map(changed).sort().at(-1);
  const urls = [
    { path: "/" },
    { path: "/snippets", date: latest },
    ...content.snippets.map((snippet) => ({
      path: `/snippets/${snippet.slug}`,
      date: changed(snippet),
    })),
  ].map(
    ({ path, date }) =>
      `<url><loc>${escape(absolute(path))}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}

function feed() {
  const timestamp = (date) => `${date}T00:00:00Z`;
  const updated = (snippet) => timestamp(snippet.modified ?? snippet.date);
  const entries = content.snippets.map((snippet) => {
    const url = escape(absolute(`/snippets/${snippet.slug}`));
    const html = snippet.html.replace(/(src|href)="\/(?!\/)/g, `$1="${absolute("/")}`);
    return `<entry>
<title>${escape(snippet.title)}</title>
<id>${url}</id>
<link href="${url}"/>
<published>${timestamp(snippet.date)}</published>
<updated>${updated(snippet)}</updated>
<summary>${escape(snippet.description)}</summary>
${snippet.tags.map((tag) => `<category term="${escape(tag.name.en)}"/>`).join("")}
<content type="html">${escape(html)}</content>
</entry>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
<title>${escape(`${texts.snippets.title} – ${content.name}`)}</title>
<id>${absolute("/snippets")}</id>
<link href="${absolute("/snippets")}"/>
<link rel="self" type="application/atom+xml" href="${absolute("/feed.xml")}"/>
<updated>${content.snippets.map(updated).sort().at(-1)}</updated>
<author><name>${escape(content.name)}</name><uri>${absolute("/")}</uri></author>
${entries.join("\n")}
</feed>
`;
}

const files = {
  "index.html": renderPage(homePage(content, locale), homeBody()),
  "snippets.html": renderPage(
    snippetsPage(content, locale, texts.snippets),
    `<h1>${escape(texts.snippets.title)}</h1>\n${snippetList(content.snippets)}`
  ),
  "404.html": renderPage(
    notFoundPage(content, locale, texts.not_found.text),
    `<h1>404</h1>\n<p>${escape(texts.not_found.text)}</p>`
  ),
  "sitemap.xml": sitemap(),
  "feed.xml": feed(),
};
for (const snippet of content.snippets) {
  files[`snippets/${snippet.slug}.html`] = renderPage(
    snippetPage(content, snippet),
    snippetBody(snippet)
  );
}

// start empty, so pages of removed snippets disappear
const snippetDirectory = new URL("snippets/", PUBLIC);
await rm(snippetDirectory, { recursive: true, force: true });
await mkdir(snippetDirectory, { recursive: true });
await Promise.all(
  Object.entries(files).map(([path, text]) => writeFile(new URL(path, PUBLIC), text))
);
console.log(`Wrote ${Object.keys(files).length} static files → public/`);
