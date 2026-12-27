// Writes a static HTML file per page, the sitemap and the feed into public/,
// so crawlers and link previews that run no JavaScript see the content.
// The app replaces the static copy as soon as it starts (src/App.svelte).
//
// Runs after scripts/fetch-content.js and scripts/fetch-links.js, before `npm run build` / `dev`.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import config from "../src/config.js";
import {
  headElements,
  homePage,
  linksPage,
  notFoundPage,
  snippetPage,
  snippetsPage,
} from "../src/services/head.js";
import { LOCALES, localizedPath } from "../src/services/paths.js";

const PUBLIC = new URL("../public/", import.meta.url);
const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

// Browsers and the server's proxy cache scripts and styles for hours. A new
// address per build keeps them from combining new pages with old files.
const version = Date.now().toString(36);
const template = (await read("../src/index.html")).replace(
  /(?<=(?:href|src)=')\/[^'?]+\.(?:css|js)(?=')/g,
  (path) => `${path}?v=${version}`
);
const content = JSON.parse(await read("../src/content.json"));
const links = JSON.parse(await read("../src/link-previews.json"));
const texts = Object.fromEntries(
  await Promise.all(
    LOCALES.map(async (l) => [l, JSON.parse(await read(`../public/lang/${l}.json`))])
  )
);

const absolute = (path) => new URL(path, config.url).href;
const pageUrl = (path, locale) => absolute(localizedPath(path, locale));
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
  const { locale } = page;
  const languages = LOCALES.filter((l) => page.path && l !== locale).map(
    (l) => `<a href="${localizedPath(page.path, l)}" hreflang="${l}">${l.toUpperCase()}</a>`
  );
  return template
    .replace(/<html lang="[^"]*"/, () => `<html lang="${locale}"`)
    .replace("</head>", () => `\n${renderHead(page)}\n</head>`)
    .replace(
      /<body>\s*<\/body>/,
      () => `<body>
<div id="static-page">
<header><nav>${[
        link(localizedPath("/", locale), content.name),
        link(localizedPath("/snippets", locale), texts[locale].snippets.title),
        link(localizedPath("/links", locale), texts[locale].links.title),
        ...languages,
      ].join(" ")}</nav></header>
<main>
${body}
</main>
</div>
</body>`
    );
}

const snippetList = (snippets, locale) =>
  list(
    snippets.map(
      (snippet) =>
        `${link(localizedPath(`/snippets/${snippet.slug}`, locale), snippet.title)} ${time(snippet.date)}`
    )
  );

function homeBody(locale) {
  const text = texts[locale];
  const favorites = links.filter((link) => link.favorite);
  const month = (date) => date.slice(0, 7);
  const jobs = [...content.cv]
    .sort((a, b) => b.from.localeCompare(a.from))
    .map((job) => {
      const period = `${month(job.from)} – ${job.to ? month(job.to) : text.app.now}`;
      return `${escape(job.title[locale])}, ${escape(job.institution[locale])} (${period})`;
    });

  const projects = content.projects.map(({ name, description, url, year }) =>
    [link(url, name[locale]), year, escape(description[locale])].filter(Boolean).join(" ")
  );

  return `<h1>${escape(content.name)}</h1>
<p>${escape(content.slogan[locale])}</p>
${content.about[locale]}
<h2>${escape(text.cv.title)}</h2>
${list(jobs)}
<h2>${escape(text.skills.title)}</h2>
${list(content.skills.map((skill) => escape(skill.name[locale])))}
<h2>${escape(text.projects.title)}</h2>
${list(projects)}
<h2>${escape(text.snippets.title)}</h2>
${snippetList(content.snippets.slice(0, 4), locale)}
<p>${link(localizedPath("/snippets", locale), text.snippets.all)}</p>
${favorites.length > 0 ? `<h2>${escape(text.links.favorites)}</h2>\n${linkList(favorites)}` : ""}
<p>${link(localizedPath("/links", locale), text.links.all)}</p>
<h2>Links</h2>
${list(content.socials.map(({ name, url }) => link(url, name)))}`;
}

const snippetBody = (snippet, locale) => `<article lang="en">
<h1>${escape(snippet.title)}</h1>
<p>${time(snippet.date)}, ${link(localizedPath("/", locale), content.name)}</p>
${list(snippet.tags.map((tag) => escape(tag.name.en)))}
${snippet.html}
</article>`;

const linkList = (links) =>
  list(
    links.map(({ url, note, title, description }) =>
      [note && `${escape(note)}:`, link(url, title), escape(description)].filter(Boolean).join(" ")
    )
  );

function sitemap() {
  const changed = (snippet) => snippet.modified ?? snippet.date;
  const latest = content.snippets.map(changed).sort().at(-1);
  const urls = [
    { path: "/" },
    { path: "/snippets", date: latest },
    { path: "/links" },
    ...content.snippets.map((snippet) => ({
      path: `/snippets/${snippet.slug}`,
      date: changed(snippet),
    })),
  ].flatMap(({ path, date }) =>
    LOCALES.map(
      (locale) =>
        `<url><loc>${escape(pageUrl(path, locale))}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`
    )
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}

/** The posts are in English, so the feed links to the English pages. */
function feed() {
  const locale = "en";
  const timestamp = (date) => `${date}T00:00:00Z`;
  const updated = (snippet) => timestamp(snippet.modified ?? snippet.date);
  const entries = content.snippets.map((snippet) => {
    const url = escape(pageUrl(`/snippets/${snippet.slug}`, locale));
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
<title>${escape(`${texts[locale].snippets.title} – ${content.name}`)}</title>
<id>${pageUrl("/snippets", locale)}</id>
<link href="${pageUrl("/snippets", locale)}"/>
<link rel="self" type="application/atom+xml" href="${absolute("/feed.xml")}"/>
<updated>${content.snippets.map(updated).sort().at(-1)}</updated>
<author><name>${escape(content.name)}</name><uri>${pageUrl("/", locale)}</uri></author>
${entries.join("\n")}
</feed>
`;
}

/** "/" → "index.html", "/en/snippets" → "en/snippets.html" */
const fileName = (path) => `${path.slice(1) || "index"}.html`;

const files = { "sitemap.xml": sitemap(), "feed.xml": feed() };
const add = (page, body) => {
  files[fileName(localizedPath(page.path, page.locale))] = renderPage(page, body);
};

for (const locale of LOCALES) {
  const text = texts[locale];
  add(homePage(content, locale), homeBody(locale));
  add(
    snippetsPage(content, locale, text.snippets),
    `<h1>${escape(text.snippets.title)}</h1>\n${snippetList(content.snippets, locale)}`
  );
  add(
    linksPage(content, links, locale, text.links),
    `<h1>${escape(text.links.title)}</h1>\n${linkList(links)}`
  );
  for (const snippet of content.snippets) {
    add(snippetPage(content, snippet, locale), snippetBody(snippet, locale));
  }
}

// the server has one error page; the app shows it in the language of the address
const notFound = texts[config.defaultLanguage].not_found.text;
files["404.html"] = renderPage(
  notFoundPage(content, config.defaultLanguage, notFound),
  `<h1>404</h1>\n<p>${escape(notFound)}</p>`
);

// start empty, so pages of removed snippets disappear
for (const directory of ["snippets/", "en/"]) {
  await rm(new URL(directory, PUBLIC), { recursive: true, force: true });
}
await Promise.all(
  Object.entries(files).map(async ([path, text]) => {
    const file = new URL(path, PUBLIC);
    await mkdir(new URL(".", file), { recursive: true });
    await writeFile(file, text);
  })
);
console.log(`Wrote ${Object.keys(files).length} static files → public/`);
