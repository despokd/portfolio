// Derives the texts that search engines and link previews need from the HTML
// of a post or rich-text field.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

/** Visible text of an HTML fragment, with every block ending like a sentence. */
const plainText = (html) =>
  html
    .replace(/([.:;!?])?\s*(?:<\/(?:p|li)>\s*)+/g, (_, end = ".") => `${end} `)
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#39|[a-z]+);/g, (entity, name) => ENTITIES[name] ?? entity)
    .replace(/\s+/g, " ")
    .replace(/ ([.,:;!?)])/g, "$1")
    .replace(/([.:;!?])\.(?= |$)/g, "$1")
    .trim();

/** Shorten at a word boundary. */
function shorten(text, length = 160) {
  if (text.length <= length) return text;
  return text.slice(0, length).replace(/[\s,;:.–-]*\s\S*$/, "") + "…";
}

/** Paragraphs that only credit a source: "by <a href>name</a>" */
const CREDIT = /<p>\s*by\s+<a[^>]*>[\s\S]*?<\/p>/g;

/** URLs of the sources a post credits. */
export const sources = (html) =>
  (html.match(CREDIT) ?? []).flatMap((credit) =>
    [...credit.matchAll(/href="([^"]+)"/g)].map(([, url]) => url.replaceAll("&amp;", "&"))
  );

/** Description of a rich-text field. */
export const describeText = (html) => shorten(plainText(html));

/**
 * Description of a post: its prose, or its title and topics if it is
 * (almost) only code.
 */
export function describePost({ title, tags, html }) {
  const prose = plainText(
    html
      .replace(CREDIT, "")
      .replace(/<pre[\s\S]*?<\/pre>|<h\d[\s\S]*?<\/h\d>/g, "")
  );
  if (prose.length >= 50) return shorten(prose.replace(/:$/, "."));

  const topics = new Intl.ListFormat("en-GB", { type: "conjunction" }).format(tags);
  return shorten(`${title}: code snippet${topics && ` for ${topics}`}.`);
}
