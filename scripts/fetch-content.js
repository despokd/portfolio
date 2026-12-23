// Fetches the site content from Directus and writes it to src/content.json,
// which the app imports at build time. Runs before `npm run build` / `dev`.
//
// Env: DIRECTUS_URL (default https://directus.kdomaratius.de),
//      DIRECTUS_TOKEN (user who can read files; the public role can read the
//      content but not the images that posts link to).
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { describePost, describeText, sources } from "./describe.js";
import { createImageDownloader } from "./download-images.js";
import { renderMarkdown } from "./render-markdown.js";

const BASE_URL = (
  process.env.DIRECTUS_URL ?? "https://directus.kdomaratius.de"
).replace(/\/$/, "");
const TOKEN = process.env.DIRECTUS_TOKEN;
const OUTPUT = new URL("../src/content.json", import.meta.url);
const IMAGES = new URL("../public/assets/", import.meta.url);
const LOCALES = ["de", "en"];
// all older posts were imported on this day, so it says nothing about changes
const IMPORT_DATE = "2023-11-12";
const HEADERS = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {};

/** GET a Directus items endpoint and return its `data`. */
async function items(collection, query) {
  const url = `${BASE_URL}/items/${collection}?${new URLSearchParams(query)}`;
  const response = await fetch(url, {
    headers: HEADERS,
  });
  if (!response.ok) {
    throw new Error(`${url} → ${response.status} ${await response.text()}`);
  }
  return (await response.json()).data;
}

/** "de-DE" → "de" */
const locale = (code) => code.split("-")[0];

/**
 * Turn Directus translation rows into `{ de, en }` for one field.
 * Missing locales fall back to any other locale, then to `fallback`.
 */
function localized(translations, field, fallback = "") {
  const values = {};
  for (const row of translations ?? []) {
    if (row[field] != null && row[field] !== "") values[locale(row.languages_code)] = row[field];
  }
  const any = Object.values(values)[0] ?? fallback;
  return Object.fromEntries(LOCALES.map((l) => [l, values[l] ?? any]));
}

/**
 * Turn a per-locale JSON list field (e.g. `attributes: [{ name }]`) into one
 * list of localized entries, matched by position.
 */
function localizedList(translations, field, map) {
  const byLocale = Object.fromEntries(
    (translations ?? []).map((row) => [locale(row.languages_code), row[field] ?? []])
  );
  const length = Math.max(0, ...Object.values(byLocale).map((list) => list.length));
  return Array.from({ length }, (_, i) =>
    map((key) => {
      const values = Object.fromEntries(
        Object.entries(byLocale)
          .filter(([, list]) => list[i]?.[key] != null)
          .map(([l, list]) => [l, list[i][key]])
      );
      const any = Object.values(values)[0] ?? "";
      return Object.fromEntries(LOCALES.map((l) => [l, values[l] ?? any]));
    })
  );
}

/** Turn the skills linked to a post or project into tags. */
const skillTags = (rows) =>
  rows
    .map((row) => row.skill_key)
    .filter(Boolean)
    .map((skill) => ({
      name: localized(skill.translations, "name", skill.key),
      highlighted: skill.isHightlighted === true,
    }));

/** "https://github.com/user/repo" → "repo", "https://www.site.de/x" → "site.de" */
function nameFromUrl(url) {
  const { hostname, pathname } = new URL(url);
  const repository = hostname === "github.com" && pathname.split("/")[2];
  return repository || hostname.replace(/^www\./, "");
}

/** Manual order first, then the newest; projects without a year come last. */
const byOrder = (a, b) =>
  (a.sort ?? Infinity) - (b.sort ?? Infinity) || (b.year ?? 0) - (a.year ?? 0);

/** Turn a Directus post into a snippet of the site. */
async function snippet(post, resolveImage) {
  const title = post.title.trim();
  const tags = skillTags(post.tags);
  const date = post.date_created.slice(0, 10);
  const updated = post.date_updated?.slice(0, 10);
  const html = await renderMarkdown(post.content, resolveImage);

  return {
    slug: post.slug,
    title,
    date,
    // left out of the JSON if unknown
    modified: updated > date && updated !== IMPORT_DATE ? updated : undefined,
    description: describePost({ title, tags: tags.map((tag) => tag.name.en), html }),
    sources: sources(html),
    tags,
    html,
  };
}

async function fetchContent(resolveImage) {
  const [me, experiences, links, skills, projects, posts, global] = await Promise.all([
    items("me", { fields: "name,translations.*" }),
    items("experience", {
      fields: "type,start,end,place_url,translations.*",
      "filter[status][_eq]": "published",
      limit: "-1",
    }),
    items("Links", { fields: "name,url", sort: "sort", limit: "-1" }),
    items("skill", {
      fields: "key,isHightlighted,translations.languages_code,translations.name",
      limit: "-1",
    }),
    items("project", {
      fields:
        "url,year,sort,translations.languages_code,translations.name,translations.description,skills.skill_key.key,skills.skill_key.isHightlighted,skills.skill_key.translations.languages_code,skills.skill_key.translations.name",
      "filter[status][_eq]": "published",
      "filter[url][_nnull]": "true",
      limit: "-1",
    }),
    items("post", {
      fields:
        "slug,title,date_created,date_updated,content,tags.skill_key.key,tags.skill_key.isHightlighted,tags.skill_key.translations.languages_code,tags.skill_key.translations.name",
      "filter[status][_eq]": "published",
      sort: "-date_created",
      limit: "-1",
    }),
    items("global", {
      fields: "translations.languages_code,translations.imprint,translations.privacy_policy",
    }),
  ]);

  const about = localized(me.translations, "description");

  return {
    name: me.name,
    slogan: localized(me.translations, "slogan"),
    about,
    description: Object.fromEntries(
      Object.entries(about).map(([l, html]) => [l, describeText(html)])
    ),
    aboutMe: {
      languages: localizedList(me.translations, "languages", (get) => ({
        name: get("name"),
        level: Object.values(get("level"))[0],
      })),
      attributes: localizedList(me.translations, "attributes", (get) => get("name")),
      interests: localizedList(me.translations, "interests", (get) => get("name")),
    },
    socials: links.map(({ name, url }) => ({ name, url })),
    cv: experiences.map((experience) => ({
      type: experience.type,
      institution: localized(experience.translations, "place"),
      title: localized(experience.translations, "name"),
      description: localized(experience.translations, "description"),
      url: experience.place_url,
      from: experience.start,
      to: experience.end,
    })),
    skills: skills.map((skill) => ({
      key: skill.key,
      name: localized(skill.translations, "name", skill.key),
      highlighted: skill.isHightlighted === true,
    })),
    projects: projects.sort(byOrder).map((project) => ({
      name: localized(project.translations, "name", nameFromUrl(project.url)),
      description: localized(project.translations, "description"),
      url: project.url,
      year: project.year,
      tags: skillTags(project.skills),
    })),
    snippets: await Promise.all(posts.map((post) => snippet(post, resolveImage))),
    imprint: localized(global.translations, "imprint"),
    privacyPolicy: localized(global.translations, "privacy_policy"),
  };
}

try {
  const images = createImageDownloader({ baseUrl: BASE_URL, headers: HEADERS });
  const content = await fetchContent(images.resolve);
  await images.save(IMAGES);
  await writeFile(OUTPUT, JSON.stringify(content, null, 2) + "\n");
  console.log(`Fetched content from ${BASE_URL} → src/content.json`);
} catch (error) {
  // Offline local work can keep using the last fetched content; CI cannot.
  if (existsSync(OUTPUT) && !process.env.CI) {
    console.warn(`Could not fetch content (${error.message}); using existing src/content.json`);
  } else {
    console.error(`Could not fetch content from ${BASE_URL}: ${error.message}`);
    process.exit(1);
  }
}
