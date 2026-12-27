// Reads the title, description and image address of a web page from its
// Open Graph / meta tags.

const NAMED_ENTITIES = { quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", amp: "&" };

/** Decode in one pass, so "&amp;lt;" becomes "&lt;" and not "<". */
const decode = (text) =>
  text.replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (entity, decimal, hex, name) => {
    if (name) return NAMED_ENTITIES[name.toLowerCase()] ?? entity;
    const code = decimal ? Number(decimal) : parseInt(hex, 16);
    return code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  return match ? decode(match[1] ?? match[2]).trim() : undefined;
}

function readMeta(html) {
  const meta = {};
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const key = (attribute(tag, "property") || attribute(tag, "name"))?.toLowerCase();
    const content = attribute(tag, "content");
    if (key && content) meta[key] ??= content;
  }
  return meta;
}

function readTitle(html) {
  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return match ? decode(match[1]).trim() : undefined;
}

/**
 * @param {string} url
 * @returns {Promise<{ title?: string, description?: string, image?: string }>}
 * @throws if the page cannot be read
 */
export async function fetchLinkMetadata(url) {
  const response = await fetch(url, {
    headers: {
      accept: "text/html",
      "user-agent": "Mozilla/5.0 (compatible; link-preview)",
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("html")) {
    await response.body?.cancel();
    throw new Error(`no web page (status ${response.status})`);
  }

  const html = (await response.text()).slice(0, 500_000);
  const meta = readMeta(html);
  const image = meta["og:image"] || meta["twitter:image"];
  return {
    title: meta["og:title"] || meta["twitter:title"] || readTitle(html),
    description:
      meta["og:description"] || meta["twitter:description"] || meta.description,
    // a malformed address must not discard the rest
    image: image && URL.parse(image, response.url)?.href,
  };
}
