// Access to the Directus API for the content scripts.
//
// Env: DIRECTUS_URL (default https://directus.kdomaratius.de),
//      DIRECTUS_TOKEN (user who can read files; the public role can read the
//      content but not the images that posts link to).
export const BASE_URL = (
  process.env.DIRECTUS_URL ?? "https://directus.kdomaratius.de"
).replace(/\/$/, "");

const TOKEN = process.env.DIRECTUS_TOKEN;
export const HEADERS = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {};

// Directus caches responses for 5 minutes and ignores `Cache-Control: no-store`,
// so a deploy right after an edit would get the old content. It caches per
// query, and drops unknown parameters from it. A limit that is new in every
// build and far above any item count therefore returns all items, uncached.
const LIMIT = String(Math.floor(Date.now() / 1000));

/** GET all items of a Directus collection (or a singleton), never from its cache. */
export async function items(collection, query) {
  const url = `${BASE_URL}/items/${collection}?${new URLSearchParams({ ...query, limit: LIMIT })}`;
  const response = await fetch(url, {
    headers: HEADERS,
  });
  if (!response.ok) {
    throw new Error(`${url} → ${response.status} ${await response.text()}`);
  }
  return (await response.json()).data;
}
