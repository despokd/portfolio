// Title, social tags and structured data of every page. Used in the browser
// (components/meta.svelte) and by scripts/build-pages.js, so the static HTML
// and the running app describe a page the same way.
import config from "../config.js";
import { LOCALES, localizedPath } from "./paths.js";

const OG_LOCALES = { de: "de_DE", en: "en_GB" };
const IMAGE = { path: "/img/social.jpg", width: 1041, height: 833 };

const absolute = (path) => new URL(path, config.url).href;
/** Absolute URL of a page in a language. */
const pageUrl = (path, locale) => absolute(localizedPath(path, locale));
const personId = absolute("/#person");
const websiteId = absolute("/#website");

const person = (content) => ({
  "@type": "Person",
  "@id": personId,
  name: content.name,
  url: absolute("/"),
});

/**
 * @typedef {{
 *   title: string, description: string, author: string, locale: string,
 *   path?: string, type?: string, noindex?: boolean,
 *   published?: string, modified?: string, tags?: string[], jsonLd?: object[],
 * }} Page `path` is the address without the language prefix
 */

/** @returns {Page} */
export function homePage(content, locale) {
  return {
    title: `${content.name} – ${content.slogan[locale]}`,
    description: content.description[locale],
    author: content.name,
    locale,
    path: "/",
    type: "profile",
    jsonLd: [
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: content.name,
        url: absolute("/"),
        inLanguage: LOCALES,
        publisher: { "@id": personId },
      },
      {
        ...person(content),
        jobTitle: content.slogan[locale],
        description: content.description[locale],
        image: content.portrait ? absolute(content.portrait) : undefined,
        sameAs: content.socials
          .map(({ url }) => url)
          .filter((url) => new URL(url).origin !== new URL(config.url).origin),
        knowsAbout: content.skills
          .filter((skill) => skill.highlighted)
          .map((skill) => skill.name[locale]),
      },
    ],
  };
}

/**
 * @param {{ title: string, description: string }} texts translated texts
 * @returns {Page}
 */
export function snippetsPage(content, locale, { title, description }) {
  return {
    title: `${title} – ${content.name}`,
    description,
    author: content.name,
    locale,
    path: "/snippets",
    jsonLd: [
      {
        "@type": "ItemList",
        name: title,
        numberOfItems: content.snippets.length,
        itemListElement: content.snippets.map((snippet, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: snippet.title,
          url: pageUrl(`/snippets/${snippet.slug}`, locale),
        })),
      },
    ],
  };
}

/**
 * @param {{ title: string, url: string }[]} links from src/link-previews.json
 * @param {{ title: string, description: string }} texts translated texts
 * @returns {Page}
 */
export function linksPage(content, links, locale, { title, description }) {
  return {
    title: `${title} – ${content.name}`,
    description,
    author: content.name,
    locale,
    path: "/links",
    jsonLd: [
      {
        "@type": "ItemList",
        name: title,
        numberOfItems: links.length,
        itemListElement: links.map((link, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: link.title,
          url: link.url,
        })),
      },
    ],
  };
}

/**
 * The posts are written in English; the locale is that of the page around them.
 * @returns {Page}
 */
export function snippetPage(content, snippet, locale) {
  const path = `/snippets/${snippet.slug}`;
  const tags = snippet.tags.map((tag) => tag.name.en);
  const crumbs = [
    [content.name, "/"],
    ["Snippets", "/snippets"],
    [snippet.title, path],
  ];

  return {
    title: `${snippet.title} – ${content.name}`,
    description: snippet.description,
    author: content.name,
    locale,
    path,
    type: "article",
    published: snippet.date,
    modified: snippet.modified,
    tags,
    jsonLd: [
      {
        "@type": "BlogPosting",
        "@id": absolute(`${path}#article`),
        headline: snippet.title,
        description: snippet.description,
        url: pageUrl(path, locale),
        mainEntityOfPage: pageUrl(path, locale),
        inLanguage: "en",
        datePublished: snippet.date,
        dateModified: snippet.modified,
        keywords: tags,
        image: absolute(IMAGE.path),
        author: person(content),
        publisher: { "@id": personId },
        isBasedOn: snippet.sources.length > 0 ? snippet.sources : undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map(([name, item], index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item: pageUrl(item, locale),
        })),
      },
    ],
  };
}

/** @returns {Page} */
export function notFoundPage(content, locale, description) {
  return {
    title: `404 – ${content.name}`,
    description,
    author: content.name,
    locale,
    noindex: true,
  };
}

/**
 * The <head> elements of a page besides its <title>, each with unique attributes.
 * @param {Page} page
 * @returns {{ tag: string, attributes: Record<string, string>, text?: string }[]}
 */
export function headElements(page) {
  const meta = (name, content) => ({ tag: "meta", attributes: { name, content } });
  const property = (name, content) => ({
    tag: "meta",
    attributes: { property: name, content },
  });
  const url = page.path && pageUrl(page.path, page.locale);
  const alternate = (hreflang, locale) =>
    page.path && {
      tag: "link",
      attributes: { rel: "alternate", hreflang, href: pageUrl(page.path, locale) },
    };

  return [
    meta("description", page.description),
    meta("author", page.author),
    page.noindex && meta("robots", "noindex"),
    url && { tag: "link", attributes: { rel: "canonical", href: url } },
    ...LOCALES.map((locale) => alternate(locale, locale)),
    alternate("x-default", config.defaultLanguage),

    property("og:site_name", page.author),
    property("og:title", page.title),
    property("og:description", page.description),
    property("og:type", page.type ?? "website"),
    property("og:locale", OG_LOCALES[page.locale]),
    url && property("og:url", url),
    property("og:image", absolute(IMAGE.path)),
    property("og:image:width", String(IMAGE.width)),
    property("og:image:height", String(IMAGE.height)),
    property("og:image:alt", page.author),
    page.published && property("article:published_time", page.published),
    page.modified && property("article:modified_time", page.modified),
    page.published && property("article:author", absolute("/")),
    ...(page.tags ?? []).map((tag) => property("article:tag", tag)),
    // Twitter/X takes title, description and image from the og: tags
    meta("twitter:card", "summary_large_image"),

    page.jsonLd && {
      tag: "script",
      attributes: { type: "application/ld+json" },
      text: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": page.jsonLd,
      }).replaceAll("<", "\\u003c"),
    },
  ].filter(Boolean);
}
